from rest_framework import serializers
from decimal import Decimal
from apps.cart.models import Cart, CartItem
from apps.products.models import ProductVariant

class CartItemVariantSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)
    product_slug = serializers.CharField(source='product.slug', read_only=True)
    image_url = serializers.SerializerMethodField()
    final_price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = ProductVariant
        fields = ('id', 'sku', 'size', 'color_name', 'color_hex', 'product_name', 'product_slug', 'image_url', 'final_price', 'stock_quantity')

    def get_image_url(self, obj):
        img = obj.product.images.filter(is_primary=True).first() or obj.product.images.first()
        return img.image_url if img else None

class CartItemSerializer(serializers.ModelSerializer):
    variant = CartItemVariantSerializer(read_only=True)
    line_total = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = CartItem
        fields = ('id', 'variant', 'quantity', 'line_total')

class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    subtotal = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    discount_amount = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    shipping_amount = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    total_amount = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    total_items = serializers.IntegerField(read_only=True)
    coupon_code = serializers.CharField(source='coupon.code', read_only=True, default=None)

    class Meta:
        model = Cart
        fields = (
            'id', 'items', 'subtotal', 'discount_amount',
            'coupon_code', 'shipping_amount', 'total_amount', 'total_items'
        )

class AddToCartSerializer(serializers.Serializer):
    variant_id = serializers.UUIDField(required=True)
    quantity = serializers.IntegerField(default=1, min_value=1)

    def validate(self, attrs):
        try:
            variant = ProductVariant.objects.get(id=attrs['variant_id'], is_active=True)
        except ProductVariant.DoesNotExist:
            raise serializers.ValidationError({"variant_id": "Product variant does not exist or is inactive."})

        if variant.stock_quantity < attrs['quantity']:
            raise serializers.ValidationError({
                "quantity": f"Only {variant.stock_quantity} item(s) available in stock."
            })

        attrs['variant'] = variant
        return attrs

class UpdateCartItemSerializer(serializers.Serializer):
    quantity = serializers.IntegerField(required=True, min_value=1)

    def validate_quantity(self, value):
        cart_item = self.context.get('cart_item')
        if cart_item and cart_item.variant.stock_quantity < value:
            raise serializers.ValidationError(f"Only {cart_item.variant.stock_quantity} available in stock.")
        return value

class ApplyCouponSerializer(serializers.Serializer):
    code = serializers.CharField(required=True, trim_whitespace=True)
