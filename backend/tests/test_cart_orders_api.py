import pytest
from decimal import Decimal
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient
from django.contrib.auth import get_user_model
from apps.products.models import Category, Brand, Product, ProductVariant
from apps.coupons.models import Coupon
from apps.cart.models import Cart, CartItem
from apps.orders.models import Order

User = get_user_model()

@pytest.fixture
def api_client():
    return APIClient()

@pytest.fixture
def auth_client():
    user = User.objects.create_user(
        email="shopper@vellora.com",
        password="Password123!",
        first_name="Diana",
        last_name="Prince"
    )
    client = APIClient()
    client.force_authenticate(user=user)
    return client, user

@pytest.fixture
def sample_catalog():
    cat = Category.objects.create(name="Women Outerwear", slug="women-outerwear")
    brand = Brand.objects.create(name="Vellora Atelier", slug="vellora-atelier")
    product = Product.objects.create(
        name="Cashmere Belted Trench",
        slug="cashmere-belted-trench",
        category=cat,
        brand=brand,
        base_price="400.00",
        discount_price="350.00",
        is_active=True
    )
    variant = ProductVariant.objects.create(
        product=product,
        sku="VEL-TRN-S",
        size="S",
        color_name="Camel",
        stock_quantity=10,
        is_active=True
    )
    coupon = Coupon.objects.create(
        code="SAVE10",
        discount_type=Coupon.DiscountType.PERCENTAGE,
        discount_value="10.00",
        min_order_amount="100.00",
        is_active=True
    )
    return {
        "product": product,
        "variant": variant,
        "coupon": coupon
    }

@pytest.mark.django_db
class TestCartAndCheckout:
    def test_cart_add_and_update(self, auth_client, sample_catalog):
        client, user = auth_client
        variant = sample_catalog['variant']

        # 1. Add to cart
        add_url = reverse('cart-item-add')
        res = client.post(add_url, {"variant_id": str(variant.id), "quantity": 2}, format='json')
        assert res.status_code == status.HTTP_200_OK
        assert res.data['success'] is True
        assert res.data['data']['total_items'] == 2
        assert Decimal(res.data['data']['subtotal']) == Decimal('700.00')

        # 2. Update quantity
        cart = Cart.objects.get(user=user)
        item = cart.items.first()
        update_url = reverse('cart-item-detail', kwargs={'item_id': str(item.id)})
        res_update = client.patch(update_url, {"quantity": 3}, format='json')
        assert res_update.status_code == status.HTTP_200_OK
        assert res_update.data['data']['total_items'] == 3

        # 3. Remove item
        res_del = client.delete(update_url)
        assert res_del.status_code == status.HTTP_200_OK
        assert res_del.data['data']['total_items'] == 0

    def test_coupon_discount_calculation(self, auth_client, sample_catalog):
        client, user = auth_client
        variant = sample_catalog['variant']

        # Add 1 coat = $350.00
        client.post(reverse('cart-item-add'), {"variant_id": str(variant.id), "quantity": 1}, format='json')

        # Apply coupon SAVE10 (10% of $350 = $35.00)
        apply_url = reverse('cart-apply-coupon')
        res = client.post(apply_url, {"code": "SAVE10"}, format='json')
        assert res.status_code == status.HTTP_200_OK
        assert Decimal(res.data['data']['discount_amount']) == Decimal('35.00')
        assert res.data['data']['coupon_code'] == "SAVE10"

        # Remove coupon
        res_rem = client.delete(reverse('cart-remove-coupon'))
        assert res_rem.status_code == status.HTTP_200_OK
        assert Decimal(res_rem.data['data']['discount_amount']) == Decimal('0.00')

    def test_atomic_checkout_success(self, auth_client, sample_catalog):
        client, user = auth_client
        variant = sample_catalog['variant']
        initial_stock = variant.stock_quantity  # 10

        # Add 2 items to cart
        client.post(reverse('cart-item-add'), {"variant_id": str(variant.id), "quantity": 2}, format='json')

        checkout_url = reverse('order-checkout')
        payload = {
            "full_name": "Diana Prince",
            "street_line_1": "100 Gateway Blvd",
            "city": "Metropolis",
            "state": "NY",
            "postal_code": "10001",
            "country": "United States",
            "phone": "+1-555-0199",
            "shipping_method": "Standard Delivery",
            "payment_method": "STRIPE"
        }
        res = client.post(checkout_url, payload, format='json')
        assert res.status_code == status.HTTP_201_CREATED
        assert res.data['success'] is True
        order_data = res.data['data']

        # Order checks
        assert order_data['status'] == Order.Status.PAID
        assert len(order_data['items']) == 1
        assert order_data['items'][0]['quantity'] == 2

        # Inventory check: stock decremented by 2
        variant.refresh_from_db()
        assert variant.stock_quantity == initial_stock - 2

        # Cart check: emptied
        cart = Cart.objects.get(user=user)
        assert cart.items.count() == 0

    def test_checkout_insufficient_stock_rollback(self, auth_client, sample_catalog):
        client, user = auth_client
        variant = sample_catalog['variant']

        # Add 2 items to cart
        client.post(reverse('cart-item-add'), {"variant_id": str(variant.id), "quantity": 2}, format='json')

        # Simulate concurrent purchase reducing stock to 1
        variant.stock_quantity = 1
        variant.save()

        checkout_url = reverse('order-checkout')
        payload = {
            "full_name": "Diana Prince",
            "street_line_1": "100 Gateway Blvd",
            "city": "Metropolis",
            "state": "NY",
            "postal_code": "10001",
            "phone": "+1-555-0199"
        }
        res = client.post(checkout_url, payload, format='json')
        assert res.status_code == status.HTTP_400_BAD_REQUEST
        assert res.data['error']['code'] == "INVENTORY_ERROR"

        # Verify no orders created
        assert Order.objects.count() == 0
