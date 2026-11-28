from rest_framework import serializers
from apps.products.models import Category, Brand, Product, ProductImage, ProductVariant

class CategorySerializer(serializers.ModelSerializer):
    children_count = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = ('id', 'name', 'slug', 'parent', 'description', 'image_url', 'is_active', 'children_count')

    def get_children_count(self, obj):
        return obj.children.filter(is_active=True).count()

class BrandSerializer(serializers.ModelSerializer):
    class Meta:
        model = Brand
        fields = ('id', 'name', 'slug', 'logo_url', 'description')

class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ('id', 'image_url', 'alt_text', 'display_order', 'is_primary')

class ProductVariantSerializer(serializers.ModelSerializer):
    final_price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    is_in_stock = serializers.BooleanField(read_only=True)

    class Meta:
        model = ProductVariant
        fields = (
            'id', 'sku', 'size', 'color_name', 'color_hex',
            'additional_price', 'stock_quantity', 'is_active', 'final_price', 'is_in_stock'
        )

class ProductListSerializer(serializers.ModelSerializer):
    category = CategorySerializer(read_only=True)
    brand = BrandSerializer(read_only=True)
    primary_image = serializers.SerializerMethodField()
    current_price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    has_discount = serializers.BooleanField(read_only=True)
    available_colors = serializers.SerializerMethodField()
    available_sizes = serializers.SerializerMethodField()
    in_stock = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = (
            'id', 'name', 'slug', 'category', 'brand',
            'base_price', 'discount_price', 'current_price', 'has_discount',
            'primary_image', 'available_colors', 'available_sizes', 'is_featured', 'in_stock', 'created_at'
        )

    def get_primary_image(self, obj):
        primary = obj.images.filter(is_primary=True).first() or obj.images.first()
        return ProductImageSerializer(primary).data if primary else None

    def get_available_colors(self, obj):
        colors = obj.variants.filter(is_active=True).values('color_name', 'color_hex').distinct()
        return list(colors)

    def get_available_sizes(self, obj):
        sizes = obj.variants.filter(is_active=True).values_list('size', flat=True).distinct()
        return list(sizes)

    def get_in_stock(self, obj):
        return obj.total_stock > 0

class ProductDetailSerializer(serializers.ModelSerializer):
    category = CategorySerializer(read_only=True)
    brand = BrandSerializer(read_only=True)
    images = ProductImageSerializer(many=True, read_only=True)
    variants = ProductVariantSerializer(many=True, read_only=True)
    current_price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    has_discount = serializers.BooleanField(read_only=True)
    total_stock = serializers.IntegerField(read_only=True)

    class Meta:
        model = Product
        fields = (
            'id', 'name', 'slug', 'category', 'brand',
            'description', 'details', 'base_price', 'discount_price',
            'current_price', 'has_discount', 'is_featured', 'images', 'variants',
            'total_stock', 'meta_title', 'meta_description', 'created_at'
        )
