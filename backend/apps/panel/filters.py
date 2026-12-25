import django_filters as filters
from django.db.models import Q

from apps.catalog.models import Product
from apps.common.text import normalize
from apps.content.models import ContactMessage
from apps.orders.models import Order

from .dashboard import LOW_STOCK


class OrderFilter(filters.FilterSet):
    status = filters.ChoiceFilter(choices=Order.Status.choices)
    search = filters.CharFilter(method="by_search")

    class Meta:
        model = Order
        fields = []

    def by_search(self, queryset, name, value):
        text = normalize(value)
        return queryset.filter(Q(code__icontains=text) | Q(full_name__icontains=text) | Q(phone__contains=text))


class ProductFilter(filters.FilterSet):
    category = filters.CharFilter(field_name="category__slug")
    search = filters.CharFilter(method="by_search")
    state = filters.ChoiceFilter(
        choices=[(name, name) for name in ("active", "hidden", "low", "on_sale")], method="by_state"
    )

    class Meta:
        model = Product
        fields = []

    def by_search(self, queryset, name, value):
        return queryset.search(value)

    def by_state(self, queryset, name, value):
        if value == "low":
            return queryset.active().filter(stock__lte=LOW_STOCK)
        return queryset.on_sale() if value == "on_sale" else queryset.filter(is_active=value == "active")


class MessageFilter(filters.FilterSet):
    is_answered = filters.BooleanFilter()

    class Meta:
        model = ContactMessage
        fields = []
