"""Everything that changes an order or the stock goes through here, inside a transaction."""

from collections import Counter
from contextlib import suppress
from dataclasses import dataclass
from datetime import timedelta

from django.conf import settings
from django.db import transaction
from django.db.models import F
from django.utils import timezone

from apps.catalog.models import Product
from apps.common.caching import forget_catalogue
from apps.common.errors import DomainError

from .models import Order, OrderItem


@dataclass(frozen=True)
class PricedLine:
    product: Product
    quantity: int
    color: str = ""
    size: str = ""

    @property
    def total(self):
        return self.product.final_price * self.quantity


@dataclass(frozen=True)
class Quote:
    lines: list[PricedLine]

    @property
    def subtotal(self):
        return sum(line.total for line in self.lines)

    @property
    def shipping_fee(self):
        return 0 if not self.lines or self.subtotal >= settings.FREE_SHIPPING_FROM else settings.SHIPPING_FEE

    @property
    def total(self):
        return self.subtotal + self.shipping_fee

    @property
    def free_from(self):
        """From this sum of goods on, sending is free."""
        return settings.FREE_SHIPPING_FROM


def build_quote(lines, products=None):
    """Price the basket from the database. Quantities are cut to what is in stock, over all colours and sizes."""
    wanted = Counter()
    for line in lines:
        wanted[line["slug"], line.get("color", ""), line.get("size", "")] += line["quantity"]
    products = Product.objects.for_cards() if products is None else products
    found = {product.slug: product for product in products.filter(slug__in={slug for slug, *_ in wanted})}
    left = {slug: product.stock for slug, product in found.items()}
    priced = []
    for (slug, color, size), asked in wanted.items():
        if slug not in found or not _is_offered(found[slug], color=color, size=size):
            continue
        quantity = min(asked, left[slug])
        left[slug] -= quantity
        if quantity:
            priced.append(PricedLine(found[slug], quantity, color, size))
    return Quote(priced)


def _is_offered(product, **chosen):
    """One colour if the product comes in colours, one size if it comes in sizes, and nothing it does not have."""
    for kind, label in chosen.items():
        options = [option for option in product.options.all() if option.kind == kind]
        if (label or options) and not any(option.label == label and option.in_stock for option in options):
            return False
    return True


@transaction.atomic
def place_order(*, lines, customer, user=None):
    locked = Product.objects.active().with_prices().select_for_update().prefetch_related("options").order_by("pk")
    quote = build_quote(lines, locked)
    if not quote.lines:
        raise DomainError("سبد خالی است یا کالاهایش تمام شده‌اند.")
    asked = sum(line["quantity"] for line in lines)
    if sum(line.quantity for line in quote.lines) < asked:
        raise DomainError("بعضی کالاها، رنگ‌ها یا سایزها دیگر به این تعداد موجود نیستند. سبد را دوباره ببین.")

    order = Order.objects.create(
        user=user, subtotal=quote.subtotal, shipping_fee=quote.shipping_fee, total=quote.total, **customer
    )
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
        for line in quote.lines
    )
    for line in quote.lines:
        _move_stock(line.product.pk, -line.quantity)
    return order


@transaction.atomic
def mark_paid(order):
    order = _lock_pending(order)
    order.status, order.paid_at = Order.Status.PAID, timezone.now()
    order.save(update_fields=["status", "paid_at", "updated_at"])
    for item in order.items.all():
        Product.objects.filter(pk=item.product_id).update(sold_count=F("sold_count") + item.quantity)
    return order


@transaction.atomic
def cancel(order):
    order = _lock_pending(order)
    order.status = Order.Status.CANCELLED
    order.save(update_fields=["status", "updated_at"])
    for item in order.items.all():
        _move_stock(item.product_id, item.quantity)
    return order


@transaction.atomic
def ship(order, tracking_code=""):
    order = _lock(order, Order.Status.PAID, "فقط سفارش پرداخت‌شده را می‌شود فرستاد.")
    order.status, order.tracking_code = Order.Status.SHIPPED, tracking_code
    order.save(update_fields=["status", "tracking_code", "updated_at"])
    return order


@transaction.atomic
def deliver(order):
    order = _lock(order, Order.Status.SHIPPED, "فقط سفارش ارسال‌شده تحویل می‌شود.")
    order.status = Order.Status.DELIVERED
    order.save(update_fields=["status", "updated_at"])
    return order


@transaction.atomic
def call_off(order):
    """Cancel a paid order before it is sent. The goods go back on the shelf; the money is returned by hand."""
    order = _lock(order, Order.Status.PAID, "این سفارش دیگر لغو نمی‌شود.")
    order.status = Order.Status.CANCELLED
    order.save(update_fields=["status", "updated_at"])
    for item in order.items.all():
        _move_stock(item.product_id, item.quantity)
        Product.objects.filter(pk=item.product_id).update(sold_count=F("sold_count") - item.quantity)
    return order


def cancel_stale():
    """Give back the stock held by orders nobody paid for."""
    limit = timezone.now() - timedelta(minutes=settings.UNPAID_ORDER_MINUTES)
    cancelled = 0
    for order in Order.objects.filter(status=Order.Status.PENDING, created_at__lt=limit):
        # one that was paid or cancelled a moment ago must not stop the rest
        with suppress(DomainError):
            cancel(order)
            cancelled += 1
    return cancelled


def _lock(order, status, refusal):
    """Take the row for this transaction, and refuse unless the order still stands where the caller thinks."""
    order = Order.objects.select_for_update().get(pk=order.pk)
    if order.status != status:
        raise DomainError(refusal)
    return order


def _lock_pending(order):
    return _lock(order, Order.Status.PENDING, "این سفارش دیگر در انتظار پرداخت نیست.")


def _move_stock(product_id, amount):
    Product.objects.filter(pk=product_id).update(stock=F("stock") + amount)
    forget_catalogue()
