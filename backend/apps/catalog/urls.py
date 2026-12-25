from django.urls import path
from rest_framework.routers import SimpleRouter

from . import views

router = SimpleRouter(trailing_slash=False)
router.register("products", views.ProductViewSet, basename="product")

urlpatterns = [path("categories", views.CategoryListView.as_view()), *router.urls]
