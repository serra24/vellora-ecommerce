from django.urls import path
from apps.cart.views import (
    CartDetailView,
    CartItemAddView,
    CartItemUpdateDeleteView,
    ApplyCouponView,
    RemoveCouponView
)

urlpatterns = [
    path('cart/', CartDetailView.as_view(), name='cart-detail'),
    path('cart/items/', CartItemAddView.as_view(), name='cart-item-add'),
    path('cart/items/<uuid:item_id>/', CartItemUpdateDeleteView.as_view(), name='cart-item-detail'),
    path('cart/apply-coupon/', ApplyCouponView.as_view(), name='cart-apply-coupon'),
    path('cart/remove-coupon/', RemoveCouponView.as_view(), name='cart-remove-coupon'),
]
