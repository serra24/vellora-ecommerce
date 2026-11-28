from django.contrib import admin
from apps.orders.models import Order, OrderItem, Payment

class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ('product_name', 'sku', 'size', 'color', 'unit_price', 'quantity', 'line_total')

class PaymentInline(admin.StackedInline):
    model = Payment
    extra = 0
    readonly_fields = ('payment_method', 'transaction_id', 'amount', 'status', 'created_at')

@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ('order_number', 'user', 'status', 'total_amount', 'shipping_method', 'tracking_number', 'created_at')
    list_filter = ('status', 'shipping_method', 'created_at')
    search_fields = ('order_number', 'user__email', 'tracking_number')
    inlines = [OrderItemInline, PaymentInline]
    readonly_fields = ('order_number', 'subtotal_amount', 'discount_amount', 'shipping_amount', 'total_amount', 'created_at')

@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ('transaction_id', 'order', 'payment_method', 'amount', 'status', 'created_at')
    list_filter = ('status', 'payment_method')
    search_fields = ('transaction_id', 'order__order_number')
