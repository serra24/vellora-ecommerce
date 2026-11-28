from django.urls import path
from apps.products.views import (
    CategoryListView,
    CategoryDetailView,
    BrandListView,
    ProductListView,
    ProductDetailView,
    RelatedProductsView,
    SearchAutocompleteView
)

urlpatterns = [
    # Categories & Brands
    path('categories/', CategoryListView.as_view(), name='category-list'),
    path('categories/<slug:slug>/', CategoryDetailView.as_view(), name='category-detail'),
    path('brands/', BrandListView.as_view(), name='brand-list'),

    # Products Catalog
    path('products/', ProductListView.as_view(), name='product-list'),
    path('products/<slug:slug>/', ProductDetailView.as_view(), name='product-detail'),
    path('products/<slug:slug>/related/', RelatedProductsView.as_view(), name='product-related'),

    # Search Autocomplete
    path('search/autocomplete/', SearchAutocompleteView.as_view(), name='search-autocomplete'),
]
