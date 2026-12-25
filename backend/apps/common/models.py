from django.db import models


class TimeStamped(models.Model):
    created_at = models.DateTimeField("ساخته‌شده در", auto_now_add=True)
    updated_at = models.DateTimeField("آخرین تغییر", auto_now=True)

    class Meta:
        abstract = True
