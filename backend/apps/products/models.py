from django.db import models
from django.utils.text import slugify
from apps.common.models import TimeStampedUUIDModel

class Category(TimeStampedUUIDModel):
    """Product hierarchical category (e.g. Men -> Clothing -> Jackets)."""
    name = models.CharField(max_length=150)
    slug = models.SlugField(max_length=180, unique=True, db_index=True)
    parent = models.ForeignKey(
        'self',
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='children'
    )
    description = models.TextField(blank=True)
    image_url = models.URLField(max_length=500, blank=True)
    is_active = models.BooleanField(default=True, db_index=True)

    class Meta:
        verbose_name = 'Category'
        verbose_name_plural = 'Categories'
        ordering = ['name']

    def __str__(self):
        if self.parent:
            return f"{self.parent.name} > {self.name}"
        return self.name

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

class Brand(TimeStampedUUIDModel):
    """Fashion designers and brands."""
    name = models.CharField(max_length=150, unique=True)
    slug = models.SlugField(max_length=180, unique=True, db_index=True)
    logo_url = models.URLField(max_length=500, blank=True)
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        verbose_name = 'Brand'
        verbose_name_plural = 'Brands'
        ordering = ['name']

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        super().save(*args, **kwargs)

class Product(TimeStampedUUIDModel):
    """Core fashion product entity."""
    name = models.CharField(max_length=255)
    slug = models.SlugField(max_length=280, unique=True, db_index=True)
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name='products')
    brand = models.ForeignKey(Brand, on_delete=models.SET_NULL, null=True, blank=True, related_name='products')
    description = models.TextField()
    details = models.JSONField(default=dict, blank=True)  # Care instructions, materials, fit
    base_price = models.DecimalField(max_digits=10, decimal_places=2, db_index=True)
    discount_price = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    is_featured = models.BooleanField(default=False, db_index=True)
    is_active = models.BooleanField(default=True, db_index=True)

    # SEO metadata
    meta_title = models.CharField(max_length=255, blank=True, null=True)
    meta_description = models.TextField(blank=True, null=True)

    class Meta:
        verbose_name = 'Product'
        verbose_name_plural = 'Products'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['is_active', 'category', 'base_price']),
        ]

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)
        if not self.meta_title:
            self.meta_title = f"{self.name} | Vellora Fashion"
        if not self.meta_description:
            self.meta_description = self.description[:155] if self.description else ""
        super().save(*args, **kwargs)

    @property
    def current_price(self):
        """Returns active discounted price if available, else base price."""
        return self.discount_price if self.discount_price is not None else self.base_price

    @property
    def has_discount(self):
        return self.discount_price is not None and self.discount_price < self.base_price

    @property
    def total_stock(self):
        return sum(variant.stock_quantity for variant in self.variants.all())

class ProductImage(TimeStampedUUIDModel):
    """High-resolution product photography gallery."""
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='images')
    image_url = models.URLField(max_length=600)
    alt_text = models.CharField(max_length=255, blank=True)
    display_order = models.PositiveIntegerField(default=0)
    is_primary = models.BooleanField(default=False)

    class Meta:
        verbose_name = 'Product Image'
        verbose_name_plural = 'Product Images'
        ordering = ['display_order', 'created_at']

    def __str__(self):
        return f"Image for {self.product.name} ({'Primary' if self.is_primary else self.display_order})"

    def save(self, *args, **kwargs):
        if not self.alt_text:
            self.alt_text = f"{self.product.name} - Luxury fashion apparel"
        if self.is_primary:
            ProductImage.objects.filter(product=self.product, is_primary=True).exclude(pk=self.pk).update(is_primary=False)
        super().save(*args, **kwargs)

class ProductVariant(TimeStampedUUIDModel):
    """SKU-specific variants (Size, Color, Stock)."""
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='variants')
    sku = models.CharField(max_length=100, unique=True, db_index=True)
    size = models.CharField(max_length=50)  # e.g., 'S', 'M', 'L', 'XL', '42'
    color_name = models.CharField(max_length=50)  # e.g., 'Noir Black', 'Ivory', 'Camel'
    color_hex = models.CharField(max_length=10, default='#000000')
    additional_price = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    stock_quantity = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)

    class Meta:
        verbose_name = 'Product Variant'
        verbose_name_plural = 'Product Variants'
        unique_together = ('product', 'size', 'color_name')
        ordering = ['size', 'color_name']

    def __str__(self):
        return f"{self.product.name} - {self.color_name} / {self.size} (SKU: {self.sku})"

    @property
    def final_price(self):
        return self.product.current_price + self.additional_price

    @property
    def is_in_stock(self):
        return self.stock_quantity > 0
