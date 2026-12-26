from django.contrib import admin

from . import models


class StoryInline(admin.TabularInline):
    model = models.CategoryStory
    extra = 1


@admin.register(models.Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ["name", "slug", "position"]
    list_editable = ["position"]
    inlines = [StoryInline]


class ImageInline(admin.TabularInline):
    model = models.ProductImage
    extra = 1


class FactInline(admin.TabularInline):
    model = models.ProductFact
    extra = 1


class OptionInline(admin.TabularInline):
    model = models.ProductOption
    extra = 0


class SpinInline(admin.TabularInline):
    model = models.SpinFrame
    extra = 0


@admin.register(models.Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ["name", "kind", "category", "price", "discount_percent", "stock", "sold_count", "is_active"]
    list_editable = ["price", "discount_percent", "stock", "is_active"]
    list_filter = ["category", "is_active"]
    search_fields = ["name", "kind", "slug"]
    readonly_fields = ["sold_count"]
    inlines = [ImageInline, SpinInline, OptionInline, FactInline]


@admin.register(models.Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ["product", "user", "rating", "created_at"]
    list_filter = ["rating"]
    autocomplete_fields = ["product", "user"]
