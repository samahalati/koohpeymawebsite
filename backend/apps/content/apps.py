from django.apps import AppConfig


class ContentConfig(AppConfig):
    name = "apps.content"
    verbose_name = "محتوا"

    def ready(self):
        from apps.common.caching import forget_when_changed

        from .models import Article

        forget_when_changed(Article)
