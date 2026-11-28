from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from apps.cart.models import Cart, CartItem
from apps.coupons.models import Coupon
from apps.cart.serializers import (
    CartSerializer,
    AddToCartSerializer,
    UpdateCartItemSerializer,
    ApplyCouponSerializer
)

def get_or_create_cart(request):
    """
    Returns the active cart for the authenticated user or guest session.
    """
    if request.user.is_authenticated:
        cart, created = Cart.objects.get_or_create(user=request.user)
        # If guest session has a cart, merge items into user cart
        session_key = request.headers.get('X-Session-ID') or request.session.session_key
        if session_key:
            try:
                guest_cart = Cart.objects.get(session_key=session_key, user__isnull=True)
                for item in guest_cart.items.all():
                    existing_item = cart.items.filter(variant=item.variant).first()
                    if existing_item:
                        existing_item.quantity = min(existing_item.quantity + item.quantity, item.variant.stock_quantity)
                        existing_item.save()
                    else:
                        item.cart = cart
                        item.save()
                guest_cart.delete()
            except Cart.DoesNotExist:
                pass
        return cart

    # Guest session
    session_key = request.headers.get('X-Session-ID') or request.session.session_key
    if not session_key:
        if not request.session.exists(request.session.session_key):
            request.session.create()
        session_key = request.session.session_key

    cart, _ = Cart.objects.get_or_create(session_key=session_key, user__isnull=True)
    return cart

class CartDetailView(APIView):
    permission_classes = (permissions.AllowAny,)

    def get(self, request, *args, **kwargs):
        cart = get_or_create_cart(request)
        serializer = CartSerializer(cart)
        return Response({"success": True, "data": serializer.data})

    def delete(self, request, *args, **kwargs):
        cart = get_or_create_cart(request)
        cart.items.all().delete()
        cart.coupon = None
        cart.save()
        return Response({"success": True, "message": "Cart cleared successfully."})

class CartItemAddView(APIView):
    permission_classes = (permissions.AllowAny,)

    def post(self, request, *args, **kwargs):
        cart = get_or_create_cart(request)
        serializer = AddToCartSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        variant = serializer.validated_data['variant']
        quantity = serializer.validated_data['quantity']

        item, created = CartItem.objects.get_or_create(cart=cart, variant=variant)
        if not created:
            new_qty = item.quantity + quantity
            if new_qty > variant.stock_quantity:
                return Response({
                    "success": False,
                    "error": {
                        "code": "INSUFFICIENT_STOCK",
                        "message": f"Cannot add {quantity} more. Maximum {variant.stock_quantity} available in stock."
                    }
                }, status=status.HTTP_400_BAD_REQUEST)
            item.quantity = new_qty
            item.save()
        else:
            item.quantity = quantity
            item.save()

        return Response({
            "success": True,
            "message": f"Added {variant.product.name} to cart.",
            "data": CartSerializer(cart).data
        }, status=status.HTTP_200_OK)

class CartItemUpdateDeleteView(APIView):
    permission_classes = (permissions.AllowAny,)

    def patch(self, request, item_id, *args, **kwargs):
        cart = get_or_create_cart(request)
        try:
            item = cart.items.get(id=item_id)
        except CartItem.DoesNotExist:
            return Response({"success": False, "error": {"code": "NOT_FOUND", "message": "Item not found in cart."}}, status=status.HTTP_404_NOT_FOUND)

        serializer = UpdateCartItemSerializer(data=request.data, context={'cart_item': item})
        serializer.is_valid(raise_exception=True)
        item.quantity = serializer.validated_data['quantity']
        item.save()

        return Response({
            "success": True,
            "message": "Cart item updated.",
            "data": CartSerializer(cart).data
        })

    def delete(self, request, item_id, *args, **kwargs):
        cart = get_or_create_cart(request)
        try:
            item = cart.items.get(id=item_id)
            item.delete()
        except CartItem.DoesNotExist:
            return Response({"success": False, "error": {"code": "NOT_FOUND", "message": "Item not found in cart."}}, status=status.HTTP_404_NOT_FOUND)

        return Response({
            "success": True,
            "message": "Item removed from cart.",
            "data": CartSerializer(cart).data
        })

class ApplyCouponView(APIView):
    permission_classes = (permissions.AllowAny,)

    def post(self, request, *args, **kwargs):
        cart = get_or_create_cart(request)
        serializer = ApplyCouponSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        code = serializer.validated_data['code'].upper()

        try:
            coupon = Coupon.objects.get(code=code)
        except Coupon.DoesNotExist:
            return Response({
                "success": False,
                "error": {"code": "INVALID_COUPON", "message": "Coupon code is invalid."}
            }, status=status.HTTP_400_BAD_REQUEST)

        valid, msg = coupon.is_valid(cart.subtotal)
        if not valid:
            return Response({
                "success": False,
                "error": {"code": "COUPON_ERROR", "message": msg}
            }, status=status.HTTP_400_BAD_REQUEST)

        cart.coupon = coupon
        cart.save()

        return Response({
            "success": True,
            "message": f"Coupon {coupon.code} applied successfully.",
            "data": CartSerializer(cart).data
        })

class RemoveCouponView(APIView):
    permission_classes = (permissions.AllowAny,)

    def delete(self, request, *args, **kwargs):
        cart = get_or_create_cart(request)
        cart.coupon = None
        cart.save()
        return Response({
            "success": True,
            "message": "Coupon removed.",
            "data": CartSerializer(cart).data
        })
