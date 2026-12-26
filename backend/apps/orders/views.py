from django.shortcuts import get_object_or_404
from drf_spectacular.utils import extend_schema
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from . import services
from .models import Order
from .payments import get_gateway
from .serializers import (
    CheckoutSerializer,
    OrderSerializer,
    PlacedOrderSerializer,
    QuoteRequestSerializer,
    QuoteSerializer,
    TrackSerializer,
)

ORDERS = Order.objects.prefetch_related("items__product__images")


class QuoteView(APIView):
    @extend_schema(request=QuoteRequestSerializer, responses=QuoteSerializer)
    def post(self, request):
        serializer = QuoteRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        return Response(QuoteSerializer(services.build_quote(serializer.validated_data["lines"])).data)


class CheckoutView(APIView):
    throttle_scope = "forms"

    @extend_schema(request=CheckoutSerializer, responses={201: PlacedOrderSerializer})
    def post(self, request):
        serializer = CheckoutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        customer = dict(serializer.validated_data)
        lines = customer.pop("lines")
        user = request.user if request.user.is_authenticated else None
        order = services.place_order(lines=lines, customer=customer, user=user)
        placed = {"code": order.code, "payment_url": get_gateway().start(order)}
        return Response(PlacedOrderSerializer(placed).data, status=201)


class PaymentResultView(APIView):
    """Where the buyer lands after the bank. The gateway decides, not the request."""

    @extend_schema(request=None, responses=OrderSerializer)
    def post(self, request, code):
        order = get_object_or_404(ORDERS, code=code)
        finish = services.mark_paid if get_gateway().verify(order, request.data) else services.cancel
        return Response(OrderSerializer(finish(order)).data)


class MyOrdersView(generics.ListAPIView):
    queryset = ORDERS
    permission_classes = [IsAuthenticated]
    serializer_class = OrderSerializer
    pagination_class = None

    def get_queryset(self):
        return super().get_queryset().filter(user=self.request.user)


class TrackView(APIView):
    """Guests see their order with the code and the phone number they gave."""

    throttle_scope = "forms"

    @extend_schema(request=TrackSerializer, responses=OrderSerializer)
    def post(self, request):
        serializer = TrackSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        wanted = serializer.validated_data
        order = get_object_or_404(ORDERS, code=wanted["code"].upper(), phone=wanted["phone"])
        return Response(OrderSerializer(order).data)
