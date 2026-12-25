from django.db import models
from django.utils import timezone

from apps.common.models import TimeStamped


class Article(TimeStamped):
    title = models.CharField("عنوان", max_length=140)
    slug = models.SlugField("نشانی", unique=True)
    excerpt = models.CharField("خلاصه", max_length=240)
    body = models.TextField("متن", help_text="بین بندها یک خط خالی بگذار. خطی که با ## شروع شود تیتر است.")
    cover = models.ImageField("عکس", upload_to="articles")
    published_at = models.DateTimeField("زمان انتشار", default=timezone.now)

    class Meta:
        ordering = ["-published_at"]
        verbose_name = "نوشته"
        verbose_name_plural = "نوشته‌ها"

    def __str__(self):
        return self.title


class Subscriber(models.Model):
    phone = models.CharField("موبایل", max_length=11, unique=True)
    created_at = models.DateTimeField("زمان", auto_now_add=True)

    class Meta:
        verbose_name = "عضو خبرنامه"
        verbose_name_plural = "اعضای خبرنامه"

    def __str__(self):
        return self.phone


class ContactMessage(models.Model):
    name = models.CharField("نام", max_length=120)
    phone = models.CharField("موبایل", max_length=11)
    message = models.TextField("پیام", max_length=2000)
    is_answered = models.BooleanField("پاسخ داده شد", default=False)
    created_at = models.DateTimeField("زمان", auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "پیام"
        verbose_name_plural = "پیام‌ها"

    def __str__(self):
        return self.name
