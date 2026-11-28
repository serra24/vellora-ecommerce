from django.db import models
from django.conf import settings
from decimal import Decimal
from apps.common.models import TimeStampedUUIDModel
from apps.products.models import ProductVariant
from apps.coupons.models import Coupon

class Cart(TimeStampedUUIDModel):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='cart'
    )
    session_key = models.CharField(max_length=100, null=True, blank=True, db_index=True)
    coupon = models.ForeignKey(Coupon, on_delete=models.SET_NULL, null=True, blank=True, related_name='carts')

    class Meta:
        verbose_name = 'Shopping Cart'
        verbose_name_plural = 'Shopping Carts'

    def __str__(self):
        return f"Cart for {self.user.email if self.user else self.session_key}"

    @property
    def subtotal(self):
        return sum(item.line_total for item in self.items.all())

    @property
    def discount_amount(self):
        if self.coupon:
            return self.coupon.calculate_discount(self.subtotal)
        return Decimal('0.00')

    @property
    def shipping_amount(self):
        # Free shipping over $200
        if self.subtotal >= Decimal('200.00') or self.subtotal == Decimal('0.00'):
            return Decimal('0.00')
        return Decimal('15.00')

    @property
    def total_amount(self):
        sub = self.subtotal - self.discount_amount
        return max(Decimal('0.00'), sub + self.shipping_amount)

    @property
    def total_items(self):
        return sum(item.quantity for item in self.items.all())

class CartItem(TimeStampedUUIDModel):
    cart = models.ForeignKey(Cart, on_delete=models.CASCADE, related_name='items')
    variant = models.ForeignKey(ProductVariant, on_delete=models.CASCADE, related_name='cart_items')
    quantity = models.PositiveIntegerField(default=1)

    class Meta:
        verbose_name = 'Cart Item'
        verbose_name_plural = 'Cart Items'
        unique_together = ('cart', 'variant')
        ordering = ['created_at']

    def __str__(self):
        return f"{self.quantity}x {self.variant.product.name} ({self.variant.sku})"

    @property
    def line_total(self):
        return (self.variant.final_price * self.quantity).quantize(Decimal('0.01'))
