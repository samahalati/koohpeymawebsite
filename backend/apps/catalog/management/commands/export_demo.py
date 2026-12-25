import json
import shutil
from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand
from django.utils import timezone

from apps.catalog.models import Category, Product
from apps.catalog.serializers import CategorySerializer, ProductDetailSerializer
from apps.content.models import Article
from apps.content.serializers import ArticleSerializer


class Command(BaseCommand):
    help = "Write the catalogue as static files, so the frontend can be shown without this server."

    def add_arguments(self, parser):
        parser.add_argument("target", type=Path, help="The frontend's public folder")

    def handle(self, *args, target, **options):
        data = {
            "categories": CategorySerializer(Category.objects.for_display(), many=True).data,
            "products": ProductDetailSerializer(Product.objects.for_cards().prefetch_related("facts"), many=True).data,
            "articles": ArticleSerializer(Article.objects.filter(published_at__lte=timezone.now()), many=True).data,
            "shipping": {"fee": settings.SHIPPING_FEE, "free_from": settings.FREE_SHIPPING_FROM},
        }
        (target / "demo").mkdir(parents=True, exist_ok=True)
        (target / "demo" / "data.json").write_text(json.dumps(data, ensure_ascii=False), "utf-8")
        shutil.copytree(settings.MEDIA_ROOT, target / "media", dirs_exist_ok=True)
        self.stdout.write(self.style.SUCCESS(f"Demo data written to {target}"))
