from rest_framework import serializers

from apps.catalog.serializers import RelativeFileField
from apps.common.fields import MobileField, PersianModelSerializer

from .models import Article, ContactMessage


class ArticleCardSerializer(serializers.ModelSerializer):
    cover = RelativeFileField()

    class Meta:
        model = Article
        fields = ["slug", "title", "excerpt", "cover", "published_at"]


class ArticleSerializer(ArticleCardSerializer):
    class Meta(ArticleCardSerializer.Meta):
        fields = [*ArticleCardSerializer.Meta.fields, "body"]


class SubscribeSerializer(serializers.Serializer):
    phone = MobileField()


class ContactSerializer(PersianModelSerializer):
    phone = MobileField()

    class Meta:
        model = ContactMessage
        fields = ["name", "phone", "message"]
