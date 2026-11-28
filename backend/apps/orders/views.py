import uuid
from decimal import Decimal
from django.db import transaction
from rest_framework import generics, permissions, status
from rest_framework.views import APIView
from rest_framework.response import Response
from apps.cart.views import get_or_create_cart
from apps.cart.models import Cart
from apps.products.models import ProductVariant
from apps.orders.models import Order, OrderItem, Payment
from apps.orders.serializers import (
    OrderDetailSerializer,
    OrderListSerializer,
    CheckoutSerializer
)

class CheckoutView(APIView):
    """
    Executes an atomic checkout transaction:
    1. Validates cart content and active prices.
    2. Uses select_for_update() on variant rows to lock inventory.
    3. Decrements variant stock atomically.
    4. Creates immutable Order and OrderItem records.
    5. Clears active cart and returns complete order receipt.
    """
    permission_classes = (permissions.AllowAny,)

    def post(self, request, *args, **kwargs):
        cart = get_or_create_cart(request)
        cart_items = list(cart.items.select_related('variant', 'variant__product').all())

        if not cart_items:
            return Response({
                "success": False,
                "error": {
                    "code": "EMPTY_CART",
                    "message": "Cannot checkout with an empty cart."
                }
            }, status=status.HTTP_400_BAD_REQUEST)

        serializer = CheckoutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        shipping_address = {
            "full_name": data['full_name'],
            "street_line_1": data['street_line_1'],
            "street_line_2": data.get('street_line_2', ''),
            "city": data['city'],
            "state": data['state'],
            "postal_code": data['postal_code'],
            "country": data.get('country', 'United States'),
            "phone": data['phone'],
            "email": data.get('email', request.user.email if request.user.is_authenticated else '')
        }

        # Calculate shipping rate
        shipping_fee = Decimal('25.00') if data['shipping_method'] == 'Express Courier' else cart.shipping_amount

        try:
            with transaction.atomic():
                # 1. Lock and validate inventory
                variant_ids = [item.variant_id for item in cart_items]
                locked_variants = {
                    v.id: v for v in ProductVariant.objects.select_for_update().filter(id__in=variant_ids)
                }

                for item in cart_items:
                    variant = locked_variants.get(item.variant_id)
                    if not variant or not variant.is_active:
                        raise ValueError(f"Product '{item.variant.product.name}' is no longer available.")
                    if variant.stock_quantity < item.quantity:
                        raise ValueError(f"Insufficient stock for '{variant.product.name}' ({variant.color_name} / {variant.size}). Only {variant.stock_quantity} left.")

                # 2. Decrement stock
                for item in cart_items:
                    variant = locked_variants[item.variant_id]
                    variant.stock_quantity -= item.quantity
                    variant.save(update_fields=['stock_quantity', 'updated_at'])

                # 3. Create Order
                subtotal = cart.subtotal
                discount = cart.discount_amount
                total = max(Decimal('0.00'), (subtotal - discount) + shipping_fee)

                order = Order.objects.create(
                    order_number=Order.generate_order_number(),
                    user=request.user if request.user.is_authenticated else None,
                    status=Order.Status.PAID if data['payment_method'] == 'STRIPE' else Order.Status.PENDING,
                    subtotal_amount=subtotal,
                    discount_amount=discount,
                    shipping_amount=shipping_fee,
                    total_amount=total,
                    shipping_address=shipping_address,
                    billing_address=shipping_address,
                    shipping_method=data['shipping_method'],
                    notes=data.get('notes', '')
                )

                # 4. Create Order Items
                for item in cart_items:
                    OrderItem.objects.create(
                        order=order,
                        variant=item.variant,
                        product_name=item.variant.product.name,
                        sku=item.variant.sku,
                        size=item.variant.size,
                        color=item.variant.color_name,
                        unit_price=item.variant.final_price,
                        quantity=item.quantity,
                        line_total=item.line_total
                    )

                # 5. Record Payment Intent / Transaction
                Payment.objects.create(
                    order=order,
                    payment_method=data['payment_method'],
                    transaction_id=f"TXN-{uuid.uuid4().hex[:12].upper()}",
                    amount=total,
                    status=Payment.PaymentStatus.SUCCEEDED if data['payment_method'] == 'STRIPE' else Payment.PaymentStatus.PENDING
                )

                # 6. Update coupon usage
                if cart.coupon:
                    cart.coupon.used_count += 1
                    cart.coupon.save(update_fields=['used_count', 'updated_at'])

                # 7. Empty cart
                cart.items.all().delete()
                cart.coupon = None
                cart.save()

        except ValueError as err:
            return Response({
                "success": False,
                "error": {
                    "code": "INVENTORY_ERROR",
                    "message": str(err)
                }
            }, status=status.HTTP_400_BAD_REQUEST)

        return Response({
            "success": True,
            "message": "Order created successfully.",
            "data": OrderDetailSerializer(order).data
        }, status=status.HTTP_201_CREATED)

class OrderListView(generics.ListAPIView):
    permission_classes = (permissions.IsAuthenticated,)
    serializer_class = OrderListSerializer

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user)

class OrderDetailView(generics.RetrieveAPIView):
    permission_classes = (permissions.AllowAny,)
    serializer_class = OrderDetailSerializer
    lookup_field = 'order_number'

    def get_queryset(self):
        if self.request.user.is_authenticated:
            return Order.objects.filter(user=self.request.user)
        return Order.objects.all()
