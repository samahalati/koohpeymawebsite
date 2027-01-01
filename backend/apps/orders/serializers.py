import re

from rest_framework import serializers

from apps.catalog.serializers import FirstImageField, ProductCardSerializer
from apps.common.fields import CodeField, MobileField, PersianModelSerializer, PersianTextField

from .models import Order, OrderItem


class LineSerializer(serializers.Serializer):
    slug = serializers.SlugField()
    quantity = serializers.IntegerField(min_value=1, max_value=20)
    color = serializers.CharField(max_length=20, allow_blank=True, default="")
    size = serializers.CharField(max_length=20, allow_blank=True, default="")


class QuoteRequestSerializer(serializers.Serializer):
    lines = LineSerializer(many=True, max_length=50)


class PricedLineSerializer(serializers.Serializer):
    product = ProductCardSerializer()
    quantity = serializers.IntegerField()
    color = serializers.CharField()
    size = serializers.CharField()
    total = serializers.IntegerField()


class QuoteSerializer(serializers.Serializer):
    lines = PricedLineSerializer(many=True)
    subtotal = serializers.IntegerField()
    shipping_fee = serializers.IntegerField()
    total = serializers.IntegerField()
    free_from = serializers.IntegerField()


class CheckoutSerializer(PersianModelSerializer):
    lines = LineSerializer(many=True, allow_empty=False, max_length=50, write_only=True)
    phone = MobileField()
    address = PersianTextField(min_length=8, max_length=300)
    postal_code = CodeField()

    class Meta:
        model = Order
        fields = ["lines", "full_name", "phone", "province", "city", "address", "postal_code"]

    def validate_postal_code(self, value):
        value = value.replace("-", "").replace(" ", "")
        if not re.fullmatch(r"\d{10}", value):
            raise serializers.ValidationError("کد پستی ۱۰ رقم است.")
        return value


class PlacedOrderSerializer(serializers.Serializer):
    code = serializers.CharField()
    payment_url = serializers.CharField()


class OrderItemSerializer(serializers.ModelSerializer):
    slug = serializers.CharField(source="product.slug")
    image = FirstImageField(source="product")

    class Meta:
        model = OrderItem
        fields = ["slug", "name", "unit_price", "quantity", "color", "size", "image"]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True)
    status_label = serializers.CharField(source="get_status_display")

    class Meta:
        model = Order
        fields = [
            "code", "status", "status_label", "created_at", "full_name", "city", "items", "subtotal",
            "shipping_fee", "total", "tracking_code",
        ]  # fmt: skip


class TrackSerializer(serializers.Serializer):
    code = CodeField()
    phone = MobileField()
