import django_filters as filters

from .models import Product


class ProductFilter(filters.FilterSet):
    category = filters.CharFilter(field_name="category__slug")
    search = filters.CharFilter(method="by_search")
    min_price = filters.NumberFilter(field_name="final_price", lookup_expr="gte")
    max_price = filters.NumberFilter(field_name="final_price", lookup_expr="lte")
    on_sale = filters.BooleanFilter(method="by_sale")
    weekly_offer = filters.BooleanFilter(method="by_offer")
    has_model = filters.BooleanFilter(method="by_model")
    slugs = filters.BaseInFilter(field_name="slug")
    ordering = filters.OrderingFilter(fields={"created_at": "newest", "sold_count": "popular", "final_price": "price"})

    class Meta:
        model = Product
        fields = []

    def filter_queryset(self, queryset):
        queryset = super().filter_queryset(queryset)
        order = queryset.query.order_by
        # products that tie must not jump between pages; with equal sales the longest-listed come first
        return queryset.order_by(*order, "id" if "-sold_count" in order else "-id")

    def by_search(self, queryset, name, value):
        return queryset.search(value)

    def by_sale(self, queryset, name, value):
        return queryset.on_sale() if value else queryset

    def by_offer(self, queryset, name, value):
        return queryset.in_weekly_offer() if value else queryset

    def by_model(self, queryset, name, value):
        return queryset.exclude(model_file="") if value else queryset
