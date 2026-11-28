from django.contrib import admin
from django.utils.html import format_html
from apps.products.models import Category, Brand, Product, ProductImage, ProductVariant

class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 1
    fields = ('image_url', 'alt_text', 'display_order', 'is_primary', 'preview')
    readonly_fields = ('preview',)

    def preview(self, obj):
        if obj.image_url:
            return format_html('<img src="{}" style="height: 60px; border-radius: 4px;" />', obj.image_url)
        return "-"

class ProductVariantInline(admin.TabularInline):
    model = ProductVariant
    extra = 1
    fields = ('sku', 'size', 'color_name', 'color_hex', 'additional_price', 'stock_quantity', 'is_active')

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug', 'parent', 'is_active', 'created_at')
    list_filter = ('is_active', 'parent')
    search_fields = ('name', 'slug', 'description')
    prepopulated_fields = {'slug': ('name',)}

@admin.register(Brand)
class BrandAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug', 'is_active', 'created_at')
    search_fields = ('name', 'slug')
    prepopulated_fields = {'slug': ('name',)}

@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ('name', 'category', 'brand', 'base_price', 'discount_price', 'is_featured', 'is_active', 'total_stock_display', 'created_at')
    list_filter = ('is_active', 'is_featured', 'category', 'brand')
    search_fields = ('name', 'slug', 'description')
    prepopulated_fields = {'slug': ('name',)}
    inlines = [ProductImageInline, ProductVariantInline]
    ordering = ('-created_at',)

    def total_stock_display(self, obj):
        return obj.total_stock
    total_stock_display.short_description = 'Total Stock'

@admin.register(ProductVariant)
class ProductVariantAdmin(admin.ModelAdmin):
    list_display = ('product', 'sku', 'size', 'color_name', 'stock_quantity', 'additional_price', 'is_active')
    list_filter = ('size', 'color_name', 'is_active')
    search_fields = ('sku', 'product__name', 'color_name')

@admin.register(ProductImage)
class ProductImageAdmin(admin.ModelAdmin):
    list_display = ('product', 'is_primary', 'display_order', 'image_preview')
    list_filter = ('is_primary',)
    search_fields = ('product__name', 'alt_text')

    def image_preview(self, obj):
        if obj.image_url:
            return format_html('<img src="{}" style="height: 50px; border-radius: 4px;" />', obj.image_url)
        return "-"
    image_preview.short_description = 'Preview'
