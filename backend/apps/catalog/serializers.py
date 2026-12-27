from django.core.files.storage import default_storage
from rest_framework import serializers

from apps.common.fields import PersianModelSerializer

from .models import Category, CategoryStory, Product, ProductFact, ProductImage, ProductOption, Review, SpinFrame


class RelativeFileField(serializers.FileField):
    """Files are served from the site's own origin, so the client only needs the path."""

    def to_representation(self, value):
        return value.url if value else None


class FirstImageField(serializers.ReadOnlyField):
    """The photo that stands for a product in a list. Expects the images to be prefetched."""

    def to_representation(self, product) -> str | None:
        images = product.images.all()
        return images[0].image.url if images else None


class CategoryStorySerializer(serializers.ModelSerializer):
    image = RelativeFileField()

    class Meta:
        model = CategoryStory
        fields = ["image", "caption"]


class CategorySerializer(serializers.ModelSerializer):
    image = RelativeFileField()
    stories = CategoryStorySerializer(many=True)
    picture = serializers.SerializerMethodField(help_text="A photo of one of its products")
    product_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Category
        fields = ["slug", "name", "icon", "image", "picture", "product_count", "stories"]

    def get_picture(self, category) -> str | None:
        return default_storage.url(category.picture) if category.picture else None


class PriceRangeSerializer(serializers.Serializer):
    lowest = serializers.IntegerField()
    highest = serializers.IntegerField()


class CategoryLinkSerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["slug", "name"]


class ProductImageSerializer(serializers.ModelSerializer):
    url = RelativeFileField(source="image")

    class Meta:
        model = ProductImage
        fields = ["url", "is_cutout"]


class ProductFactSerializer(PersianModelSerializer):
    class Meta:
        model = ProductFact
        fields = ["label", "value"]


class ProductOptionSerializer(PersianModelSerializer):
    # a colour such as #1c82b3 is not text
    swatch = serializers.CharField(
        required=False, allow_blank=True, validators=ProductOption._meta.get_field("swatch").validators
    )

    class Meta:
        model = ProductOption
        fields = ["kind", "label", "swatch", "in_stock"]


class ProductCardSerializer(serializers.ModelSerializer):
    category = CategoryLinkSerializer()
    images = ProductImageSerializer(many=True)
    model_url = RelativeFileField(source="model_file", allow_null=True)
    has_3d = serializers.BooleanField()
    final_price = serializers.IntegerField()
    discount_percent = serializers.IntegerField(source="active_discount")
    rating = serializers.FloatField(allow_null=True)
    review_count = serializers.IntegerField()
    options = ProductOptionSerializer(many=True)

    class Meta:
        model = Product
        fields = [
            "slug", "name", "kind", "summary", "category", "images", "model_url", "has_3d", "price",
            "final_price", "discount_percent", "offer_ends_at", "stock", "rating", "review_count",
            "options",
        ]  # fmt: skip


class SpinSerializer(serializers.ModelSerializer):
    def to_representation(self, frame):
        return frame.image.url

    class Meta:
        model = SpinFrame
        fields = []


class ProductDetailSerializer(ProductCardSerializer):
    facts = ProductFactSerializer(many=True)
    spin = SpinSerializer(many=True)

    class Meta(ProductCardSerializer.Meta):
        fields = [*ProductCardSerializer.Meta.fields, "description", "facts", "spin"]


class ReviewSerializer(PersianModelSerializer):
    author = serializers.CharField(source="user.full_name", read_only=True)

    class Meta:
        model = Review
        fields = ["id", "author", "rating", "body", "created_at"]
        read_only_fields = ["created_at"]
