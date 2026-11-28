import pytest
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient
from apps.products.models import Category, Brand, Product, ProductVariant, ProductImage

@pytest.fixture
def api_client():
    return APIClient()

@pytest.fixture
def setup_catalog():
    cat = Category.objects.create(name="Womens Outerwear", slug="womens-outerwear")
    brand = Brand.objects.create(name="Vellora Atelier", slug="vellora-atelier")
    product = Product.objects.create(
        name="Cashmere Wool Coat",
        slug="cashmere-wool-coat",
        category=cat,
        brand=brand,
        base_price="450.00",
        discount_price="390.00",
        is_featured=True,
        description="Luxury cashmere tailored coat"
    )
    ProductImage.objects.create(
        product=product,
        image_url="https://images.unsplash.com/photo-example",
        is_primary=True
    )
    ProductVariant.objects.create(
        product=product,
        sku="VEL-CSH-M",
        size="M",
        color_name="Oatmeal",
        color_hex="#E3DAC9",
        stock_quantity=10
    )
    return product

@pytest.mark.django_db
class TestProductsAPI:
    def test_category_list(self, api_client, setup_catalog):
        url = reverse('category-list')
        response = api_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert len(response.data) >= 1
        assert response.data[0]['slug'] == "womens-outerwear"

    def test_product_list_pagination(self, api_client, setup_catalog):
        url = reverse('product-list')
        response = api_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert response.data['success'] is True
        assert response.data['count'] == 1
        assert response.data['results'][0]['name'] == "Cashmere Wool Coat"
        assert response.data['results'][0]['has_discount'] is True

    def test_product_filter_by_price(self, api_client, setup_catalog):
        url = reverse('product-list')
        # Filter matching price
        res_match = api_client.get(f"{url}?min_price=400&max_price=500")
        assert res_match.data['count'] == 1

        # Filter outside price
        res_empty = api_client.get(f"{url}?min_price=500")
        assert res_empty.data['count'] == 0

    def test_product_detail_by_slug(self, api_client, setup_catalog):
        url = reverse('product-detail', kwargs={'slug': 'cashmere-wool-coat'})
        response = api_client.get(url)
        assert response.status_code == status.HTTP_200_OK
        assert response.data['name'] == "Cashmere Wool Coat"
        assert len(response.data['variants']) == 1
        assert response.data['variants'][0]['sku'] == "VEL-CSH-M"
        assert len(response.data['images']) == 1

    def test_search_autocomplete(self, api_client, setup_catalog):
        url = reverse('search-autocomplete')
        response = api_client.get(f"{url}?q=Cashmere")
        assert response.status_code == status.HTTP_200_OK
        assert response.data['success'] is True
        assert len(response.data['data']['products']) == 1
        assert response.data['data']['products'][0]['name'] == "Cashmere Wool Coat"
