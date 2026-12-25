from django.urls import path

from . import views

urlpatterns = [
    path("orders", views.CheckoutView.as_view()),
    path("orders/quote", views.QuoteView.as_view()),
    path("orders/mine", views.MyOrdersView.as_view()),
    path("orders/track", views.TrackView.as_view()),
    path("orders/<str:code>/payment", views.PaymentResultView.as_view()),
]
