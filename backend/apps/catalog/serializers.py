from rest_framework import serializers

from .models import Category, CategoryStory, Product, ProductFact, ProductImage, Review


class RelativeFileField(serializers.FileField):
    """Files are served from the site's own origin, so the client only needs the path."""

    def to_representation(self, value):
        return value.url if value else None


class CategoryStorySerializer(serializers.ModelSerializer):
    image = RelativeFileField()

    class Meta:
        model = CategoryStory
        fields = ["image", "caption"]


class CategorySerializer(serializers.ModelSerializer):
    image = RelativeFileField()
    stories = CategoryStorySerializer(many=True)
    product_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Category
        fields = ["slug", "name", "image", "product_count", "stories"]


class CategoryLinkSerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["slug", "name"]


class ProductImageSerializer(serializers.ModelSerializer):
    url = RelativeFileField(source="image")

    class Meta:
        model = ProductImage
        fields = ["url", "is_cutout"]


class ProductFactSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductFact
        fields = ["label", "value"]


class ProductCardSerializer(serializers.ModelSerializer):
    category = CategoryLinkSerializer()
    images = ProductImageSerializer(many=True)
    model_url = RelativeFileField(source="model_file", allow_null=True)
    final_price = serializers.IntegerField()
    discount_percent = serializers.IntegerField(source="active_discount")
    rating = serializers.FloatField(allow_null=True)
    review_count = serializers.IntegerField()

    class Meta:
        model = Product
        fields = [
            "slug", "name", "kind", "summary", "category", "images", "model_url", "price", "final_price",
            "discount_percent", "offer_ends_at", "stock", "rating", "review_count",
        ]  # fmt: skip


class ProductDetailSerializer(ProductCardSerializer):
    facts = ProductFactSerializer(many=True)

    class Meta(ProductCardSerializer.Meta):
        fields = [*ProductCardSerializer.Meta.fields, "description", "facts"]


class ReviewSerializer(serializers.ModelSerializer):
    author = serializers.CharField(source="user.full_name", read_only=True)

    class Meta:
        model = Review
        fields = ["id", "author", "rating", "body", "created_at"]
        read_only_fields = ["created_at"]
