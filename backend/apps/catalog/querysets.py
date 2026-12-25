from django.db.models import Avg, Case, Count, F, IntegerField, Prefetch, Q, QuerySet, Value, When
from django.utils import timezone

from apps.common.text import normalize


class CategoryQuerySet(QuerySet):
    def for_display(self):
        active = Count("products", filter=Q(products__is_active=True))
        # Django drops the model's own ordering once a query groups rows
        return self.annotate(product_count=active).prefetch_related("stories").order_by("position", "id")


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

    def for_cards(self):
        from .models import ProductImage

        images = Prefetch("images", queryset=ProductImage.objects.order_by("position"))
        cards = self.active().with_prices().with_rating().select_related("category").prefetch_related(images)
        # Django drops the model's own ordering once a query groups rows
        return cards.order_by("-created_at", "-id")

    def on_sale(self):
        return self.filter(active_discount__gt=0)

    def in_weekly_offer(self):
        return self.filter(offer_ends_at__gt=timezone.now(), discount_percent__gt=0)

    def search(self, text):
        query = Q()
        for word in normalize(text).split():
            query &= (
                Q(name__icontains=word)
                | Q(kind__icontains=word)
                | Q(description__icontains=word)
                | Q(category__name__icontains=word)
            )
        return self.filter(query)
