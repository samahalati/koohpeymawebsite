from django.apps import AppConfig


class CatalogConfig(AppConfig):
    name = "apps.catalog"
    verbose_name = "کاتالوگ"

    def ready(self):
        from apps.common.caching import forget_when_changed

        from . import models

        forget_when_changed(
            models.Category, models.CategoryStory, models.Product, models.ProductImage, models.SpinFrame,
            models.ProductFact, models.ProductOption, models.Review,
        )  # fmt: skip
