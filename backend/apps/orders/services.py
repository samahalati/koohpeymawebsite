"""Everything that changes an order or the stock goes through here, inside a transaction."""

from dataclasses import dataclass
from datetime import timedelta

from django.conf import settings
from django.db import transaction
from django.db.models import F
from django.utils import timezone

from apps.catalog.models import Product
from apps.common.errors import DomainError

from .models import Order, OrderItem


@dataclass(frozen=True)
class PricedLine:
    product: Product
    quantity: int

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


def build_quote(lines, products=None):
    """Price the basket from the database. Quantities are cut to what is in stock."""
    wanted = {}
    for line in lines:
        wanted[line["slug"]] = wanted.get(line["slug"], 0) + line["quantity"]
    products = Product.objects.for_cards() if products is None else products
    found = {product.slug: product for product in products.filter(slug__in=wanted)}
    priced = (PricedLine(found[slug], min(wanted[slug], found[slug].stock)) for slug in wanted if slug in found)
    return Quote([line for line in priced if line.quantity > 0])


@transaction.atomic
def place_order(*, lines, customer, user=None):
    locked = Product.objects.active().with_prices().select_for_update().order_by("pk")
    quote = build_quote(lines, locked)
    if not quote.lines:
        raise DomainError("سبد خالی است یا کالاهایش تمام شده‌اند.")
    asked = sum(line["quantity"] for line in lines)
    if sum(line.quantity for line in quote.lines) < asked:
        raise DomainError("موجودی بعضی کالاها کم شده است. سبد را دوباره ببین.")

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


def cancel_stale():
    """Give back the stock held by orders nobody paid for."""
    limit = timezone.now() - timedelta(minutes=settings.UNPAID_ORDER_MINUTES)
    stale = list(Order.objects.filter(status=Order.Status.PENDING, created_at__lt=limit))
    for order in stale:
        cancel(order)
    return len(stale)


def _lock_pending(order):
    order = Order.objects.select_for_update().get(pk=order.pk)
    if order.status != Order.Status.PENDING:
        raise DomainError("این سفارش دیگر در انتظار پرداخت نیست.")
    return order


def _move_stock(product_id, amount):
    Product.objects.filter(pk=product_id).update(stock=F("stock") + amount)
