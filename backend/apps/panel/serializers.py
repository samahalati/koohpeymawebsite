from django.db import transaction
from django.utils import timezone
from rest_framework import serializers

from apps.catalog.models import Category, CategoryStory, Product, ProductFact, ProductImage, ProductOption, Review
from apps.catalog.serializers import (
    FirstImageField,
    ProductFactSerializer,
    ProductOptionSerializer,
    RelativeFileField,
    SpinSerializer,
)
from apps.common.fields import CodeField, PersianModelSerializer, PersianTextField
from apps.content.models import Article, ContactMessage
from apps.orders.models import Order, OrderItem
from apps.orders.serializers import OrderItemSerializer, OrderSerializer

from .dashboard import PERIODS


class ProductRowSerializer(serializers.ModelSerializer):
    category = serializers.CharField(source="category.name")
    image = FirstImageField(source="*")
    has_3d = serializers.BooleanField()
    final_price = serializers.IntegerField()
    discount_percent = serializers.IntegerField(source="active_discount")

    class Meta:
        model = Product
        fields = [
            "id", "slug", "name", "kind", "category", "image", "price", "final_price", "discount_percent", "stock",
            "sold_count", "is_active", "has_3d",
        ]  # fmt: skip


class PanelImageSerializer(serializers.ModelSerializer):
    url = RelativeFileField(source="image")

    class Meta:
        model = ProductImage
        fields = ["id", "url", "is_cutout"]


class ProductFormSerializer(PersianModelSerializer):
    LISTS = {"facts": ProductFact, "options": ProductOption}

    category = serializers.SlugRelatedField(slug_field="slug", queryset=Category.objects.all())
    facts = ProductFactSerializer(many=True, max_length=20)
    options = ProductOptionSerializer(many=True, max_length=40, required=False)
    images = PanelImageSerializer(many=True, read_only=True)
    spin = SpinSerializer(many=True, read_only=True)
    model_url = RelativeFileField(source="model_file", read_only=True)

    class Meta:
        model = Product
        fields = [
            "id", "slug", "name", "kind", "category", "summary", "description", "price", "discount_percent",
            "offer_ends_at", "stock", "is_active", "sold_count", "facts", "options", "images", "spin", "model_url",
        ]  # fmt: skip
        read_only_fields = ["sold_count"]

    def validate(self, values):
        ends = values.get("offer_ends_at")
        if ends and ends <= timezone.now() and ends != getattr(self.instance, "offer_ends_at", None):
            raise serializers.ValidationError({"offer_ends_at": "پایان پیشنهاد باید در آینده باشد."})
        return values

    def validate_options(self, options):
        labels = [(option["kind"], option["label"]) for option in options]
        if len(set(labels)) < len(labels):
            raise serializers.ValidationError("یک رنگ یا سایز دو بار نوشته شده است.")
        return options

    @transaction.atomic
    def create(self, values):
        lists = self._take_lists(values)
        return self._with_lists(super().create(values), lists)

    @transaction.atomic
    def update(self, product, values):
        lists = self._take_lists(values)
        return self._with_lists(super().update(product, values), lists)

    def _take_lists(self, values):
        return {model: values.pop(name) for name, model in self.LISTS.items() if name in values}

    def _with_lists(self, product, lists):
        """A list that was sent replaces the stored one; its order is the order in the shop."""
        for model, rows in lists.items():
            model.objects.filter(product=product).delete()
            model.objects.bulk_create(model(product=product, position=n, **row) for n, row in enumerate(rows))
        # drop what was prefetched before the change
        return Product.objects.get(pk=product.pk)


class LayoutEntrySerializer(serializers.Serializer):
    """One photo in the wanted order: a stored one by id, or an upload by its place among the files."""

    id = serializers.IntegerField(required=False)
    file = serializers.IntegerField(min_value=0, required=False)

    def validate(self, entry):
        if ("id" in entry) == ("file" in entry):
            raise serializers.ValidationError("هر عکس یا id دارد یا file.")
        return entry


class ImageEntrySerializer(LayoutEntrySerializer):
    is_cutout = serializers.BooleanField(default=False)


class StoryEntrySerializer(LayoutEntrySerializer):
    caption = PersianTextField(max_length=80, allow_blank=True, default="")


class PanelStorySerializer(serializers.ModelSerializer):
    url = RelativeFileField(source="image")

    class Meta:
        model = CategoryStory
        fields = ["id", "url", "caption"]


class CategoryFormSerializer(PersianModelSerializer):
    image = RelativeFileField(read_only=True)
    stories = PanelStorySerializer(many=True, read_only=True)
    product_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Category
        fields = ["id", "slug", "name", "icon", "position", "image", "stories", "product_count"]


class PackedItemSerializer(serializers.ModelSerializer):
    """One thing in a parcel: enough to recognise it and pick the right one."""

    image = FirstImageField(source="product")

    class Meta:
        model = OrderItem
        fields = ["name", "quantity", "color", "size", "image"]


class OrderRowSerializer(serializers.ModelSerializer):
    items = PackedItemSerializer(many=True)
    status_label = serializers.CharField(source="get_status_display")

    class Meta:
        model = Order
        fields = ["code", "status", "status_label", "full_name", "phone", "city", "total", "created_at", "items"]


class OrderDetailSerializer(OrderSerializer):
    items = OrderItemSerializer(many=True)

    class Meta(OrderSerializer.Meta):
        fields = [*OrderSerializer.Meta.fields, "phone", "province", "address", "postal_code", "paid_at"]


class MoveSerializer(serializers.Serializer):
    """The steps staff may take. Payment itself is only ever confirmed by the bank."""

    status = serializers.ChoiceField([Order.Status.SHIPPED, Order.Status.DELIVERED, Order.Status.CANCELLED])
    tracking_code = CodeField(max_length=40, required=False, allow_blank=True, default="")


class CustomerSerializer(serializers.Serializer):
    phone = serializers.CharField()
    full_name = serializers.CharField()
    city = serializers.CharField()
    orders = serializers.IntegerField()
    spent = serializers.IntegerField()
    last_order_at = serializers.DateTimeField()


class ArticleFormSerializer(PersianModelSerializer):
    cover = RelativeFileField(read_only=True)

    class Meta:
        model = Article
        fields = ["id", "slug", "title", "excerpt", "body", "cover", "published_at"]


class MessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = ["id", "name", "phone", "message", "is_answered", "created_at"]
        read_only_fields = ["name", "phone", "message", "created_at"]


class PanelReviewSerializer(serializers.ModelSerializer):
    author = serializers.CharField(source="user.full_name")
    product = serializers.CharField(source="product.name")
    slug = serializers.CharField(source="product.slug")

    class Meta:
        model = Review
        fields = ["id", "product", "slug", "author", "rating", "body", "created_at"]


class DashboardQuerySerializer(serializers.Serializer):
    days = serializers.ChoiceField(PERIODS, default=30)


class ComparedSerializer(serializers.Serializer):
    value = serializers.IntegerField()
    previous = serializers.IntegerField()


class DaySerializer(serializers.Serializer):
    day = serializers.DateField()
    sales = serializers.IntegerField()
    orders = serializers.IntegerField()
    before = serializers.IntegerField(help_text="Sales of the same day in the period before")


class TopProductSerializer(serializers.Serializer):
    id = serializers.IntegerField(source="product_id")
    name = serializers.CharField(source="product.name")
    kind = serializers.CharField(source="product.kind")
    image = FirstImageField(source="product")
    quantity = serializers.IntegerField(source="pieces")
    sales = serializers.IntegerField()


class WaitingOrderSerializer(serializers.ModelSerializer):
    items = PackedItemSerializer(many=True)

    class Meta:
        model = Order
        fields = ["code", "full_name", "city", "total", "paid_at", "items"]


class TodoSerializer(serializers.Serializer):
    to_ship = serializers.IntegerField()
    messages = serializers.IntegerField()
    low_stock = serializers.IntegerField()


class DashboardSerializer(serializers.Serializer):
    days = serializers.IntegerField()
    sales = ComparedSerializer()
    orders = ComparedSerializer()
    basket = ComparedSerializer()
    customers = ComparedSerializer()
    series = DaySerializer(many=True)
    top_products = TopProductSerializer(many=True)
    todo = TodoSerializer()
    waiting = WaitingOrderSerializer(many=True)
    messages = MessageSerializer(many=True)
    low_stock = ProductRowSerializer(many=True)
    latest_orders = OrderRowSerializer(many=True)
