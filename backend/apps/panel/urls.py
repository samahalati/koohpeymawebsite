from rest_framework.routers import SimpleRouter

from . import views

router = SimpleRouter(trailing_slash=False)
router.register("dashboard", views.DashboardViewSet, basename="panel-dashboard")
router.register("orders", views.OrderViewSet, basename="panel-order")
router.register("products", views.ProductViewSet, basename="panel-product")
router.register("categories", views.CategoryViewSet, basename="panel-category")
router.register("articles", views.ArticleViewSet, basename="panel-article")
router.register("messages", views.MessageViewSet, basename="panel-message")
router.register("reviews", views.ReviewViewSet, basename="panel-review")
router.register("customers", views.CustomerViewSet, basename="panel-customer")

urlpatterns = router.urls
