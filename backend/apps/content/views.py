from django.utils import timezone
from drf_spectacular.utils import extend_schema
from rest_framework import generics
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.common.caching import remembered

from .models import Article, Subscriber
from .serializers import ArticleCardSerializer, ArticleSerializer, ContactSerializer, SubscribeSerializer


class PublishedArticles:
    def get_queryset(self):
        return Article.objects.filter(published_at__lte=timezone.now())


class ArticleListView(PublishedArticles, generics.ListAPIView):
    serializer_class = ArticleCardSerializer
    pagination_class = None

    @remembered
    def get(self, request):
        return super().get(request)


class ArticleDetailView(PublishedArticles, generics.RetrieveAPIView):
    serializer_class = ArticleSerializer
    lookup_field = "slug"

    @remembered
    def get(self, request, slug):
        return super().get(request, slug)


class SubscribeView(APIView):
    throttle_scope = "forms"

    @extend_schema(request=SubscribeSerializer, responses={204: None})
    def post(self, request):
        serializer = SubscribeSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        # the same answer either way, so the form does not reveal who is a member
        Subscriber.objects.get_or_create(**serializer.validated_data)
        return Response(status=204)


class ContactView(generics.CreateAPIView):
    throttle_scope = "forms"
    serializer_class = ContactSerializer
