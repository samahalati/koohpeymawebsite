"""Made-up orders, so the panel can be tried before the first customer. Each one says that it is a sample."""

from datetime import timedelta
from random import Random

from django.db import transaction
from django.db.models import Sum
from django.db.models.functions import Coalesce
from django.utils import timezone

from apps.catalog.models import Product
from apps.content.models import ContactMessage

from .models import Order, OrderItem
from .services import PricedLine, Quote

CODE, PERSON = "NEMUNE", "مشتری نمونه"
PERSIAN = str.maketrans("0123456789", "۰۱۲۳۴۵۶۷۸۹")
DAYS = 200
CITIES = [("تهران", "تهران"), ("البرز", "کرج"), ("اصفهان", "اصفهان"), ("گیلان", "رشت"), ("فارس", "شیراز")]
MESSAGES = [
    "بوت سنگلاخ برای پای پهن مناسب است؟ شمارهٔ ۴۳ می‌خواهم.",
    "سفارشم را اشتباهی دو بار ثبت کردم. یکی را لغو می‌کنید؟",
    "کیسه‌خواب پناه برای آذر در توچال جواب می‌دهد؟",
    "فاکتور رسمی هم صادر می‌کنید؟",
]


@transaction.atomic
def create(seed=7):
    remove()
    dice, now = Random(seed), timezone.now()
    products = list(Product.objects.active().with_prices().prefetch_related("options").order_by("pk"))
    if not products:
        return 0
    # a few products sell far better than the rest, as in any shop
    popularity = [1 / (place + 1) ** 0.7 for place in range(len(products))]
    dice.shuffle(popularity)
    orders, items, moments = [], [], []
    for age in range(DAYS, -1, -1):
        is_weekend = (timezone.localdate(now) - timedelta(days=age)).weekday() in (3, 4)
        expected = 0.8 + 1.3 * (DAYS - age) / DAYS + (0.9 if is_weekend else 0)
        for _ in range(round(dice.gauss(expected, 0.8)) if age else 2):
            moment = min(now - timedelta(days=age, minutes=dice.randrange(1, 700)), now)
            order, lines = _order(dice, len(orders) + 1, age, moment, products, popularity)
            orders.append(order)
            moments.append(moment)
            items.append(lines)
    Order.objects.bulk_create(orders)
    for order, moment in zip(orders, moments, strict=True):
        order.created_at = moment
    Order.objects.bulk_update(orders, ["created_at"])
    OrderItem.objects.bulk_create(
        OrderItem(
            order=order,
            product=line.product,
            name=f"{line.product.kind} {line.product.name}",
            unit_price=line.product.final_price,
            quantity=line.quantity,
            color=line.color,
            size=line.size,
        )
        for order, lines in zip(orders, items, strict=True)
        for line in lines
    )
    messages = ContactMessage.objects.bulk_create(
        ContactMessage(name=_name(number), phone=f"0900000{number:04}", message=text, is_answered=number > 2)
        for number, text in enumerate(MESSAGES, start=1)
    )
    for age, message in enumerate(messages):
        message.created_at = now - timedelta(hours=5 + 30 * age)
    ContactMessage.objects.bulk_update(messages, ["created_at"])
    _count_sales()
    return len(orders)


@transaction.atomic
def remove():
    Order.objects.filter(code__startswith=CODE).delete()
    ContactMessage.objects.filter(name__startswith=PERSON).delete()
    _count_sales()


def _name(number):
    return f"{PERSON} {number}".translate(PERSIAN)


def _order(dice, number, age, moment, products, popularity):
    chosen = dict.fromkeys(dice.choices(products, popularity, k=dice.choice([1, 1, 1, 2, 2, 3])))
    quote = Quote(
        [
            PricedLine(
                product, 1 if product.final_price > 4_000_000 else dice.choice([1, 1, 2]), **_choice(number, product)
            )
            for product in chosen
        ]
    )
    person, (province, city) = dice.randrange(1, 260), dice.choice(CITIES)
    status = _status(dice, age)
    order = Order(
        code=f"{CODE}{number:04}",
        status=status,
        full_name=_name(person),
        phone=f"0900000{person:04}",
        province=province,
        city=city,
        address="نشانی نمونه، پلاک ۱",
        postal_code="1000000000",
        subtotal=quote.subtotal,
        shipping_fee=quote.shipping_fee,
        total=quote.total,
        paid_at=moment if status not in (Order.Status.PENDING, Order.Status.CANCELLED) else None,
    )
    return order, quote.lines


def _choice(number, product):
    chosen = {}
    for kind in ("color", "size"):
        labels = [option.label for option in product.options.all() if option.kind == kind and option.in_stock]
        if labels:
            chosen[kind] = labels[number % len(labels)]
    return chosen


def _status(dice, age):
    if dice.random() < 0.08:
        return Order.Status.CANCELLED
    if age == 0:
        return dice.choice([Order.Status.PAID, Order.Status.PAID, Order.Status.PENDING])
    if age <= 2:
        return Order.Status.PAID
    return Order.Status.SHIPPED if age <= 6 else Order.Status.DELIVERED


def _count_sales():
    """`sold_count` is a running total; after adding or removing orders in bulk it is counted afresh."""
    paid = OrderItem.objects.filter(order__paid_at__isnull=False).exclude(order__status=Order.Status.CANCELLED)
    sold = dict(paid.order_by().values_list("product").annotate(total=Coalesce(Sum("quantity"), 0)))
    products = list(Product.objects.all())
    for product in products:
        product.sold_count = sold.get(product.pk, 0)
    Product.objects.bulk_update(products, ["sold_count"])
