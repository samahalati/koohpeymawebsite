"""The numbers on the panel's first page. Money counts on the day it was paid, in the shop's own time zone."""

from collections import Counter
from datetime import datetime, time, timedelta

from django.db.models import Count, F, Min, Sum
from django.db.models.functions import TruncDate
from django.utils import timezone

from apps.catalog.models import Product
from apps.content.models import ContactMessage
from apps.orders.models import Order, OrderItem

PERIODS = (7, 30, 90)
LOW_STOCK = 5
# how many of the oldest unsent orders the first page lists
WAITING = 6
MESSAGES = 2


def _midnight(day):
    return timezone.make_aware(datetime.combine(day, time.min))


def summary(days):
    today = timezone.localdate()
    start, before = today - timedelta(days=days - 1), today - timedelta(days=2 * days - 1)
    sold = Order.objects.filter(paid_at__gte=_midnight(before)).exclude(status=Order.Status.CANCELLED)
    by_day = {
        row["day"]: row
        for row in sold.annotate(day=TruncDate("paid_at"))
        .order_by("day")
        .values("day")
        .annotate(sales=Sum("total"), orders=Count("id"))
    }
    series = [
        {
            "day": day,
            **{key: by_day.get(day, {}).get(key, 0) for key in ("sales", "orders")},
            "before": by_day.get(day - timedelta(days=days), {}).get("sales", 0),
        }
        for day in (start + timedelta(days=n) for n in range(days))
    ]

    def compare(key):
        now = sum(row[key] for day, row in by_day.items() if day >= start)
        return {"value": now, "previous": sum(row[key] for row in by_day.values()) - now}

    sales, orders = compare("sales"), compare("orders")
    basket = {key: round(sales[key] / orders[key]) if orders[key] else 0 for key in sales}
    return {
        "days": days,
        "sales": sales,
        "orders": orders,
        "basket": basket,
        "customers": _new_customers(_midnight(start), _midnight(before)),
        "series": series,
        "top_products": _top_products(_midnight(start)),
        "todo": _todo(),
        "waiting": Order.objects.filter(status=Order.Status.PAID)
        .prefetch_related("items__product__images")
        .order_by("paid_at", "id")[:WAITING],
        "messages": ContactMessage.objects.filter(is_answered=False).order_by("created_at", "id")[:MESSAGES],
        "low_stock": Product.objects.active()
        .filter(stock__lte=LOW_STOCK)
        .with_everything()
        .order_by("stock", "id")[:6],
        "latest_orders": Order.objects.prefetch_related("items__product__images").order_by("-created_at", "-id")[:6],
    }


def _new_customers(start, before):
    """People whose first paid order falls in the period. Guests have no account, so the phone number counts."""
    first = Order.objects.filter(paid_at__isnull=False).order_by().values("phone").annotate(first=Min("paid_at"))
    counted = Counter(row["first"] >= start for row in first.filter(first__gte=before))
    return {"value": counted[True], "previous": counted[False]}


def _top_products(start):
    items = OrderItem.objects.filter(order__paid_at__gte=start).exclude(order__status=Order.Status.CANCELLED)
    top = (
        items.values("product_id")
        .annotate(sales=Sum(F("unit_price") * F("quantity")), pieces=Sum("quantity"))
        .order_by("-sales", "product_id")[:5]
    )
    products = Product.objects.prefetch_related("images").in_bulk([row["product_id"] for row in top])
    return [{**row, "product": products[row["product_id"]]} for row in top]


def _todo():
    return {
        "to_ship": Order.objects.filter(status=Order.Status.PAID).count(),
        "messages": ContactMessage.objects.filter(is_answered=False).count(),
        "low_stock": Product.objects.active().filter(stock__lte=LOW_STOCK).count(),
    }
