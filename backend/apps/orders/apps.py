from django.apps import AppConfig


class OrdersConfig(AppConfig):
    name = "apps.orders"
    verbose_name = "سفارش‌ها"

    def ready(self):
        from . import checks  # noqa: F401
