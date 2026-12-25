from django.contrib import admin

from .models import Order, OrderItem


class ItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    can_delete = False
    readonly_fields = ["product", "name", "unit_price", "quantity"]

    def has_add_permission(self, request, obj=None):
        return False


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ["code", "full_name", "phone", "total", "status", "created_at"]
    list_filter = ["status", "created_at"]
    search_fields = ["code", "full_name", "phone"]
    readonly_fields = ["code", "user", "subtotal", "shipping_fee", "total", "paid_at"]
    inlines = [ItemInline]
