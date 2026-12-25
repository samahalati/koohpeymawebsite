from django.contrib import admin

from .models import Article, ContactMessage, Subscriber


@admin.register(Article)
class ArticleAdmin(admin.ModelAdmin):
    list_display = ["title", "published_at"]
    search_fields = ["title", "body"]


@admin.register(Subscriber)
class SubscriberAdmin(admin.ModelAdmin):
    list_display = ["phone", "created_at"]


@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    list_display = ["name", "phone", "is_answered", "created_at"]
    list_filter = ["is_answered"]
    readonly_fields = ["name", "phone", "message", "created_at"]
