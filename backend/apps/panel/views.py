from django.db import transaction
from django.db.models import Count, Max, OuterRef, Q, Subquery, Sum
from django.db.models.functions import Coalesce
from drf_spectacular.utils import extend_schema
from rest_framework import mixins, viewsets
from rest_framework.decorators import action
from rest_framework.parsers import JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.utils import json

from apps.catalog.models import Category, Product, Review
from apps.common.errors import DomainError
from apps.common.search import contains
from apps.content.models import Article, ContactMessage
from apps.orders import services
from apps.orders.models import Order

from . import dashboard, filters, media
from . import serializers as panel
from .permissions import PanelPermission


class PanelViewSet(viewsets.GenericViewSet):
    permission_classes = [PanelPermission]
    parser_classes = [JSONParser, MultiPartParser]

    def read_layout(self, entry_serializer):
        """The wanted photos arrive as JSON in the `layout` field, next to the new files."""
        try:
            layout = json.loads(self.request.data.get("layout", "[]"))
        except ValueError as error:
            raise DomainError("چیدمان عکس‌ها خوانده نشد.") from error
        serializer = entry_serializer(data=layout, many=True, max_length=20)
        serializer.is_valid(raise_exception=True)
        return serializer.validated_data

    def fresh(self, instance):
        """Answer with the row as it is now, without what was prefetched before the change."""
        return Response(self.get_serializer(self.get_queryset().get(pk=instance.pk)).data)


class DashboardViewSet(PanelViewSet):
    queryset = Order.objects.all()

    @extend_schema(parameters=[panel.DashboardQuerySerializer], responses=panel.DashboardSerializer)
    def list(self, request):
        query = panel.DashboardQuerySerializer(data=request.query_params)
        query.is_valid(raise_exception=True)
        return Response(panel.DashboardSerializer(dashboard.summary(query.validated_data["days"])).data)


class OrderViewSet(mixins.ListModelMixin, mixins.RetrieveModelMixin, PanelViewSet):
    queryset = Order.objects.prefetch_related("items__product__images").order_by("-created_at", "-id")
    lookup_field = "code"
    filterset_class = filters.OrderFilter
    steps = {
        Order.Status.SHIPPED: lambda order, data: services.ship(order, data["tracking_code"]),
        Order.Status.DELIVERED: lambda order, data: services.deliver(order),
        Order.Status.CANCELLED: lambda order, data: (
            services.cancel(order) if order.status == Order.Status.PENDING else services.call_off(order)
        ),
    }

    def get_serializer_class(self):
        return panel.OrderRowSerializer if self.action == "list" else panel.OrderDetailSerializer

    @extend_schema(request=panel.MoveSerializer, responses=panel.OrderDetailSerializer)
    @action(detail=True, methods=["post"])
    def move(self, request, code=None):
        wanted = panel.MoveSerializer(data=request.data)
        wanted.is_valid(raise_exception=True)
        order = self.steps[wanted.validated_data["status"]](self.get_object(), wanted.validated_data)
        return self.fresh(order)


class ProductViewSet(viewsets.ModelViewSet, PanelViewSet):
    filterset_class = filters.ProductFilter

    # the permission class reads the model from here
    queryset = Product.objects.all()

    def get_queryset(self):
        products = Product.objects.with_everything()
        if self.action == "list":
            return products.order_by("-created_at", "-id")
        return products.prefetch_related("facts", "spin")

    def get_serializer_class(self):
        return panel.ProductRowSerializer if self.action == "list" else panel.ProductFormSerializer

    @transaction.atomic
    def perform_destroy(self, product):
        if Order.objects.filter(items__product=product).exists():
            raise DomainError("این کالا در سفارش‌ها هست و پاک نمی‌شود. به‌جایش آن را از فروشگاه پنهان کن.")
        media.discard(product.model_file, *(row.image for row in [*product.images.all(), *product.spin.all()]))
        product.delete()

    @extend_schema(request=None, responses=panel.ProductFormSerializer)
    @action(detail=True, methods=["put"])
    def images(self, request, pk=None):
        product = self.get_object()
        media.arrange(product.images, self.read_layout(panel.ImageEntrySerializer), request.FILES.getlist("files"))
        return self.fresh(product)

    @extend_schema(request=None, responses=panel.ProductFormSerializer)
    @action(detail=True, methods=["put"])
    def spin(self, request, pk=None):
        """Without files, the turn is removed."""
        product = self.get_object()
        media.replace_spin(product, request.FILES.getlist("files"))
        return self.fresh(product)

    @extend_schema(request=None, responses=panel.ProductFormSerializer)
    @action(detail=True, methods=["put"])
    def model(self, request, pk=None):
        """Without a file, the model is removed."""
        product = self.get_object()
        media.replace_model(product, request.FILES.get("file"))
        return self.fresh(product)


class CategoryViewSet(viewsets.ModelViewSet, PanelViewSet):
    queryset = Category.objects.for_display()
    serializer_class = panel.CategoryFormSerializer
    pagination_class = None

    def get_queryset(self):
        return Category.objects.for_display()

    def perform_create(self, serializer):
        serializer.save(image=media.photo(self._cover()))

    @transaction.atomic
    def perform_destroy(self, category):
        if category.products.exists():
            raise DomainError("این دسته کالا دارد. اول کالاهایش را به دستهٔ دیگری ببر.")
        media.discard(category.image, *(story.image for story in category.stories.all()))
        category.delete()

    @extend_schema(request=None, responses=panel.CategoryFormSerializer)
    @action(detail=True, methods=["put"])
    def image(self, request, pk=None):
        return self.fresh(replace_picture(self.get_object(), "image", self._cover()))

    @extend_schema(request=None, responses=panel.CategoryFormSerializer)
    @action(detail=True, methods=["put"])
    def stories(self, request, pk=None):
        category = self.get_object()
        media.arrange(category.stories, self.read_layout(panel.StoryEntrySerializer), request.FILES.getlist("files"))
        return self.fresh(category)

    def _cover(self):
        return needed_file(self.request, "عکس دسته را انتخاب کن.")


class ArticleViewSet(viewsets.ModelViewSet, PanelViewSet):
    queryset = Article.objects.order_by("-published_at", "-id")
    serializer_class = panel.ArticleFormSerializer
    pagination_class = None

    def perform_create(self, serializer):
        serializer.save(cover=media.photo(needed_file(self.request, "عکس نوشته را انتخاب کن.")))

    @transaction.atomic
    def perform_destroy(self, article):
        media.discard(article.cover)
        article.delete()

    @extend_schema(request=None, responses=panel.ArticleFormSerializer)
    @action(detail=True, methods=["put"])
    def image(self, request, pk=None):
        return self.fresh(replace_picture(self.get_object(), "cover", needed_file(request, "عکس را انتخاب کن.")))


class MessageViewSet(mixins.ListModelMixin, mixins.UpdateModelMixin, mixins.DestroyModelMixin, PanelViewSet):
    queryset = ContactMessage.objects.order_by("is_answered", "-created_at", "-id")
    serializer_class = panel.MessageSerializer
    filterset_class = filters.MessageFilter


class ReviewViewSet(mixins.ListModelMixin, mixins.DestroyModelMixin, PanelViewSet):
    queryset = Review.objects.select_related("user", "product").order_by("-created_at", "-id")
    serializer_class = panel.PanelReviewSerializer
    filterset_fields = ["rating"]


class CustomerViewSet(PanelViewSet):
    """Everyone who ordered, with or without an account, told apart by phone number."""

    queryset = Order.objects.all()
    filterset_class = None

    @extend_schema(responses=panel.CustomerSerializer(many=True))
    def list(self, request):
        latest = Order.objects.filter(phone=OuterRef("phone")).order_by("-created_at", "-id")
        paid = Q(paid_at__isnull=False) & ~Q(status=Order.Status.CANCELLED)
        people = (
            Order.objects.order_by()
            .values("phone")
            .annotate(
                orders=Count("id", filter=paid),
                spent=Coalesce(Sum("total", filter=paid), 0),
                last_order_at=Max("created_at"),
                full_name=Subquery(latest.values("full_name")[:1]),
                city=Subquery(latest.values("city")[:1]),
            )
            .order_by("-spent", "phone")
        )
        if text := request.query_params.get("search", "").strip():
            people = people.filter(contains(text, "full_name", "phone"))
        page = self.paginate_queryset(people)
        return self.get_paginated_response(panel.CustomerSerializer(page, many=True).data)


def needed_file(request, refusal):
    if "file" not in request.FILES:
        raise DomainError(refusal, {"file": refusal})
    return request.FILES["file"]


@transaction.atomic
def replace_picture(row, field, upload):
    media.discard(getattr(row, field))
    setattr(row, field, media.photo(upload))
    row.save(update_fields=[field])
    return row
