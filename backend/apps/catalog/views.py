from django.db.models import Max, Min
from drf_spectacular.utils import extend_schema
from rest_framework import generics, mixins, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticatedOrReadOnly
from rest_framework.response import Response

from apps.common.caching import remembered

from .filters import ProductFilter
from .models import Category, Product
from .serializers import (
    CategorySerializer,
    PriceRangeSerializer,
    ProductCardSerializer,
    ProductDetailSerializer,
    ReviewSerializer,
)


class CategoryListView(generics.ListAPIView):
    queryset = Category.objects.for_display()
    serializer_class = CategorySerializer
    pagination_class = None

    @remembered
    def list(self, request):
        return super().list(request)


class ProductViewSet(mixins.ListModelMixin, mixins.RetrieveModelMixin, viewsets.GenericViewSet):
    lookup_field = "slug"
    filterset_class = ProductFilter
    permission_classes = [IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        products = Product.objects.for_cards()
        return products.prefetch_related("facts", "spin") if self.action == "retrieve" else products

    def get_serializer_class(self):
        return {"retrieve": ProductDetailSerializer, "reviews": ReviewSerializer}.get(
            self.action, ProductCardSerializer
        )

    @remembered
    def list(self, request):
        return super().list(request)

    @remembered
    def retrieve(self, request, slug):
        return super().retrieve(request, slug)

    @extend_schema(responses=PriceRangeSerializer, filters=False)
    @action(detail=False, url_path="price-range", pagination_class=None, filterset_class=None)
    @remembered
    def price_range(self, request):
        """The ends of the price filter: what the cheapest and the dearest thing cost today."""
        ends = self.get_queryset().aggregate(lowest=Min("final_price"), highest=Max("final_price"))
        return Response({end: price or 0 for end, price in ends.items()})

    @extend_schema(responses=ReviewSerializer(many=True), filters=False)
    @action(detail=True, methods=["get", "post"], pagination_class=None, filterset_class=None)
    def reviews(self, request, slug=None):
        product = self.get_object()
        if request.method == "GET":
            return Response(ReviewSerializer(product.reviews.select_related("user"), many=True).data)
        serializer = ReviewSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        # a second review by the same person replaces the first
        review, created = product.reviews.update_or_create(user=request.user, defaults=serializer.validated_data)
        return Response(ReviewSerializer(review).data, status=201 if created else 200)
