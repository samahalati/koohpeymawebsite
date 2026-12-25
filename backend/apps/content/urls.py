from django.urls import path

from . import views

urlpatterns = [
    path("articles", views.ArticleListView.as_view()),
    path("articles/<slug:slug>", views.ArticleDetailView.as_view()),
    path("newsletter", views.SubscribeView.as_view()),
    path("contact", views.ContactView.as_view()),
]
