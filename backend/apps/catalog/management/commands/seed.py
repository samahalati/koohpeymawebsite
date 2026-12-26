import json
import shutil
from datetime import datetime, time, timedelta

from django.conf import settings
from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone

from apps.catalog.models import Category, CategoryStory, Product, ProductFact, ProductImage, ProductOption, SpinFrame
from apps.content.models import Article

SEED = settings.BASE_DIR / "seed"
FRIDAY = 4


def end_of_week():
    """Friday midnight, Tehran time: the Persian weekend closes the weekly offer."""
    today = timezone.localdate()
    friday = today + timedelta(days=(FRIDAY - today.weekday()) % 7)
    return timezone.make_aware(datetime.combine(friday, time(23, 59, 59)))


class Command(BaseCommand):
    help = "Load the sample catalogue and articles into an empty shop. --reset puts the samples back over later edits."

    def add_arguments(self, parser):
        parser.add_argument("--reset", action="store_true")

    @transaction.atomic
    def handle(self, *args, reset, **options):
        if Product.objects.exists() and not reset:
            self.stdout.write("The shop already has products, so nothing was changed.")
            return
        shutil.copytree(SEED / "media", settings.MEDIA_ROOT, dirs_exist_ok=True)
        catalog = json.loads((SEED / "catalog.json").read_text("utf-8"))
        categories = {row["slug"]: self.category(position, row) for position, row in enumerate(catalog["categories"])}
        for row in catalog["products"]:
            self.product(row, categories[row["category"]])
        for age, row in enumerate(json.loads((SEED / "articles.json").read_text("utf-8"))):
            self.article(age, row)
        self.stdout.write(self.style.SUCCESS("Sample data is ready."))

    def category(self, position, row):
        defaults = {"name": row["name"], "position": position, "image": f"categories/{row['slug']}.webp"}
        category, _ = Category.objects.update_or_create(slug=row["slug"], defaults=defaults)
        category.stories.all().delete()
        CategoryStory.objects.bulk_create(
            CategoryStory(
                category=category, image=f"stories/{row['slug']}-{number}.webp", caption=caption, position=number
            )
            for number, caption in enumerate(row["stories"], start=1)
        )
        return category

    def product(self, row, category):
        plain = ("name", "kind", "summary", "description", "price")
        product, _ = Product.objects.update_or_create(
            slug=row["slug"],
            defaults={
                **{name: row[name] for name in plain},
                "category": category,
                "discount_percent": row["discount"],
                "offer_ends_at": end_of_week() if row["weekly"] else None,
                "stock": row.get("stock", 12),
                "model_file": f"models/{row['model']}" if "model" in row else "",
            },
        )
        product.images.all().delete()
        ProductImage.objects.bulk_create(
            ProductImage(product=product, image=f"products/{name}", is_cutout=row["cutout"], position=position)
            for position, name in enumerate(row["images"])
        )
        product.spin.all().delete()
        SpinFrame.objects.bulk_create(
            SpinFrame(product=product, image=f"spins/{row['slug']}-{number:02}.webp", position=number)
            for number in range(row.get("spin", 0))
        )
        product.facts.all().delete()
        ProductFact.objects.bulk_create(
            ProductFact(product=product, label=label, value=value, position=position)
            for position, (label, value) in enumerate(row["facts"])
        )

        product.options.all().delete()
        ProductOption.objects.bulk_create(
            ProductOption(product=product, position=position, **option)
            for position, option in enumerate(row.get("options", []))
        )

    def article(self, age, row):
        defaults = {
            **{name: row[name] for name in ("title", "excerpt", "body")},
            "cover": f"articles/{row['slug']}.webp",
            "published_at": timezone.now() - timedelta(days=6 * age + 1),
        }
        Article.objects.update_or_create(slug=row["slug"], defaults=defaults)
