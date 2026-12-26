from django.db import models
from django.utils.crypto import get_random_string

from apps.common.models import TimeStamped


def new_code():
    # no look-alike characters, because people read this out over the phone
    return get_random_string(10, "ABCDEFGHJKMNPQRSTUVWXYZ23456789")


class Order(TimeStamped):
    class Status(models.TextChoices):
        PENDING = "pending", "در انتظار پرداخت"
        PAID = "paid", "پرداخت‌شده"
        SHIPPED = "shipped", "ارسال‌شده"
        DELIVERED = "delivered", "تحویل‌شده"
        CANCELLED = "cancelled", "لغوشده"

    code = models.CharField("کد پیگیری", max_length=10, unique=True, default=new_code, editable=False)
    user = models.ForeignKey(
        "accounts.User", models.SET_NULL, null=True, blank=True, related_name="orders", verbose_name="کاربر"
    )
    status = models.CharField("وضعیت", max_length=12, choices=Status, default=Status.PENDING)
    full_name = models.CharField("گیرنده", max_length=120)
    phone = models.CharField("موبایل", max_length=11)
    province = models.CharField("استان", max_length=40)
    city = models.CharField("شهر", max_length=60)
    address = models.CharField("نشانی", max_length=300)
    postal_code = models.CharField("کد پستی", max_length=10)
    subtotal = models.PositiveBigIntegerField("جمع کالاها")
    shipping_fee = models.PositiveBigIntegerField("هزینهٔ ارسال")
    total = models.PositiveBigIntegerField("مبلغ کل")
    paid_at = models.DateTimeField("زمان پرداخت", null=True, blank=True)
    tracking_code = models.CharField("کد رهگیری پست", max_length=40, blank=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "سفارش"
        verbose_name_plural = "سفارش‌ها"
        indexes = [
            # a customer's latest order, the lists by date and by status, and the sales of a period
            models.Index(fields=["phone", "-created_at", "-id"], name="order_by_customer"),
            models.Index(fields=["-created_at", "-id"], name="order_by_date"),
            models.Index(fields=["status", "-created_at"], name="order_by_status"),
            models.Index(fields=["paid_at"], name="order_by_payment"),
        ]

    def __str__(self):
        return self.code


class OrderItem(models.Model):
    """Name, price and what was chosen are copied, so later catalogue edits never rewrite an old order."""

    order = models.ForeignKey(Order, models.CASCADE, related_name="items")
    product = models.ForeignKey("catalog.Product", models.PROTECT, related_name="+", verbose_name="محصول")
    name = models.CharField("نام", max_length=170)
    unit_price = models.PositiveBigIntegerField("قیمت واحد")
    quantity = models.PositiveSmallIntegerField("تعداد")
    color = models.CharField("رنگ", max_length=20, blank=True)
    size = models.CharField("سایز", max_length=20, blank=True)

    class Meta:
        verbose_name = "قلم"
        verbose_name_plural = "اقلام"

    def __str__(self):
        return f"{self.quantity} × {self.name}"
