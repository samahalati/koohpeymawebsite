from django.db.models import (
    Avg,
    Case,
    Count,
    Exists,
    F,
    IntegerField,
    OuterRef,
    Prefetch,
    Q,
    QuerySet,
    Subquery,
    Value,
    When,
)
from django.utils import timezone

from apps.common.text import normalize, to_persian


class CategoryQuerySet(QuerySet):
    def for_display(self):
        from .models import ProductImage

        active = Count("products", filter=Q(products__is_active=True))
        shown = ProductImage.objects.filter(product__category=OuterRef("pk"), product__is_active=True, position=0)
        # Django drops the model's own ordering once a query groups rows
        return (
            self.annotate(product_count=active, picture=Subquery(shown.order_by("product_id").values("image")[:1]))
            .prefetch_related("stories")
            .order_by("position", "id")
        )


class ProductQuerySet(QuerySet):
    """Every price and rating the shop shows, filters by or charges comes from these annotations."""

    def active(self):
        return self.filter(is_active=True)

    def with_prices(self):
        still_running = Q(offer_ends_at__isnull=True) | Q(offer_ends_at__gt=timezone.now())
        return self.annotate(
            active_discount=Case(
                When(still_running, then=F("discount_percent")), default=Value(0), output_field=IntegerField()
            )
        ).annotate(final_price=F("price") * (100 - F("active_discount")) / 100)

    def with_rating(self):
        return self.annotate(rating=Avg("reviews__rating"), review_count=Count("reviews", distinct=True))

    def with_3d(self):
        """A product can be turned if it has a 3D model or the photos of a full turn."""
        from .models import SpinFrame

        return self.annotate(has_3d=~Q(model_file="") | Exists(SpinFrame.objects.filter(product=OuterRef("pk"))))

    def for_cards(self):
        return self.active().with_everything()

    def with_everything(self):
        from .models import ProductImage

        images = Prefetch("images", queryset=ProductImage.objects.order_by("position"))
        cards = (
            self.with_prices().with_rating().with_3d().select_related("category").prefetch_related(images, "options")
        )
        # Django drops the model's own ordering once a query groups rows
        return cards.order_by("-created_at", "-id")

    def on_sale(self):
        return self.filter(active_discount__gt=0)

    def in_weekly_offer(self):
        return self.filter(offer_ends_at__gt=timezone.now(), discount_percent__gt=0)

    def search(self, text):
        query = Q()
        for word in normalize(text).split():
            found = Q()
            # stored text has Persian digits; what was written before that rule may not
            for form in {word, to_persian(word)}:
                for field in ("name", "kind", "description", "category__name"):
                    found |= Q(**{f"{field}__icontains": form})
            query &= found
        return self.filter(query)
