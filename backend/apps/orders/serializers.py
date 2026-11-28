from rest_framework import serializers
from decimal import Decimal
from apps.orders.models import Order, OrderItem, Payment

class OrderItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderItem
        fields = ('id', 'product_name', 'sku', 'size', 'color', 'unit_price', 'quantity', 'line_total')

class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = ('id', 'payment_method', 'transaction_id', 'amount', 'status', 'created_at')

class OrderDetailSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    payment = PaymentSerializer(read_only=True)

    class Meta:
        model = Order
        fields = (
            'id', 'order_number', 'status', 'currency',
            'subtotal_amount', 'discount_amount', 'shipping_amount', 'tax_amount', 'total_amount',
            'shipping_address', 'billing_address', 'shipping_method', 'tracking_number', 'notes',
            'items', 'payment', 'created_at'
        )

class OrderListSerializer(serializers.ModelSerializer):
    total_items = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = ('id', 'order_number', 'status', 'total_amount', 'total_items', 'created_at')

    def get_total_items(self, obj):
        return sum(item.quantity for item in obj.items.all())

class CheckoutSerializer(serializers.Serializer):
    full_name = serializers.CharField(required=True)
    street_line_1 = serializers.CharField(required=True)
    street_line_2 = serializers.CharField(required=False, allow_blank=True, default="")
    city = serializers.CharField(required=True)
    state = serializers.CharField(required=True)
    postal_code = serializers.CharField(required=True)
    country = serializers.CharField(default='United States')
    phone = serializers.CharField(required=True)
    email = serializers.EmailField(required=False)

    shipping_method = serializers.ChoiceField(
        choices=[('Standard Delivery', 'Standard Delivery ($0 or $15)'), ('Express Courier', 'Express Courier ($25)')],
        default='Standard Delivery'
    )
    payment_method = serializers.ChoiceField(
        choices=['STRIPE', 'PAYPAL', 'COD'],
        default='STRIPE'
    )
    notes = serializers.CharField(required=False, allow_blank=True, default="")
