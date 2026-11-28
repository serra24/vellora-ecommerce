from django.db.models import Q
from rest_framework import generics, permissions
from rest_framework.views import APIView
from rest_framework.response import Response
from apps.products.models import Category, Brand, Product
from apps.products.serializers import (
    CategorySerializer,
    BrandSerializer,
    ProductListSerializer,
    ProductDetailSerializer
)

class CategoryListView(generics.ListAPIView):
    permission_classes = (permissions.AllowAny,)
    serializer_class = CategorySerializer
    pagination_class = None

    def get_queryset(self):
        return Category.objects.filter(is_active=True, parent__isnull=True).prefetch_related('children')

class CategoryDetailView(generics.RetrieveAPIView):
    permission_classes = (permissions.AllowAny,)
    serializer_class = CategorySerializer
    lookup_field = 'slug'

    def get_queryset(self):
        return Category.objects.filter(is_active=True)

class BrandListView(generics.ListAPIView):
    permission_classes = (permissions.AllowAny,)
    serializer_class = BrandSerializer
    pagination_class = None

    def get_queryset(self):
        return Brand.objects.filter(is_active=True)

class ProductListView(generics.ListAPIView):
    permission_classes = (permissions.AllowAny,)
    serializer_class = ProductListSerializer

    def get_queryset(self):
        queryset = Product.objects.filter(is_active=True).select_related('category', 'brand').prefetch_related('images', 'variants')

        # Filter by Category (slug or id, including subcategories)
        category_slug = self.request.query_params.get('category')
        if category_slug:
            try:
                cat = Category.objects.get(slug=category_slug)
                descendant_ids = list(cat.children.values_list('id', flat=True))
                descendant_ids.append(cat.id)
                queryset = queryset.filter(category_id__in=descendant_ids)
            except Category.DoesNotExist:
                queryset = queryset.filter(category__slug=category_slug)

        # Filter by Brand
        brand_slug = self.request.query_params.get('brand')
        if brand_slug:
            queryset = queryset.filter(brand__slug=brand_slug)

        # Filter by Price Range
        min_price = self.request.query_params.get('min_price')
        if min_price:
            queryset = queryset.filter(base_price__gte=min_price)

        max_price = self.request.query_params.get('max_price')
        if max_price:
            queryset = queryset.filter(base_price__lte=max_price)

        # Filter by Variant Attributes (Size, Color)
        size = self.request.query_params.get('size')
        if size:
            queryset = queryset.filter(variants__size=size, variants__is_active=True)

        color = self.request.query_params.get('color')
        if color:
            queryset = queryset.filter(variants__color_name__iexact=color, variants__is_active=True)

        # Filter by Featured
        is_featured = self.request.query_params.get('featured')
        if is_featured in ['true', '1']:
            queryset = queryset.filter(is_featured=True)

        # Search Query
        search_query = self.request.query_params.get('q')
        if search_query:
            queryset = queryset.filter(
                Q(name__icontains=search_query) |
                Q(description__icontains=search_query) |
                Q(brand__name__icontains=search_query) |
                Q(category__name__icontains=search_query)
            )

        # Sorting
        sort = self.request.query_params.get('sort', 'newest')
        if sort == 'price_asc':
            queryset = queryset.order_by('base_price')
        elif sort == 'price_desc':
            queryset = queryset.order_by('-base_price')
        elif sort == 'name_asc':
            queryset = queryset.order_by('name')
        elif sort == 'featured':
            queryset = queryset.order_by('-is_featured', '-created_at')
        else:
            queryset = queryset.order_by('-created_at')

        return queryset.distinct()

class ProductDetailView(generics.RetrieveAPIView):
    permission_classes = (permissions.AllowAny,)
    serializer_class = ProductDetailSerializer
    lookup_field = 'slug'

    def get_queryset(self):
        return Product.objects.filter(is_active=True).select_related('category', 'brand').prefetch_related('images', 'variants')

class RelatedProductsView(generics.ListAPIView):
    permission_classes = (permissions.AllowAny,)
    serializer_class = ProductListSerializer
    pagination_class = None

    def get_queryset(self):
        slug = self.kwargs.get('slug')
        try:
            current_product = Product.objects.get(slug=slug, is_active=True)
            return Product.objects.filter(
                is_active=True,
                category=current_product.category
            ).exclude(id=current_product.id).select_related('category', 'brand').prefetch_related('images', 'variants')[:4]
        except Product.DoesNotExist:
            return Product.objects.none()

class SearchAutocompleteView(APIView):
    permission_classes = (permissions.AllowAny,)

    def get(self, request, *args, **kwargs):
        query = request.query_params.get('q', '').strip()
        if not query or len(query) < 2:
            return Response({"success": True, "data": {"products": [], "categories": []}})

        products = Product.objects.filter(
            is_active=True,
            name__icontains=query
        ).values('name', 'slug', 'base_price')[:6]

        categories = Category.objects.filter(
            is_active=True,
            name__icontains=query
        ).values('name', 'slug')[:4]

        return Response({
            "success": True,
            "data": {
                "products": list(products),
                "categories": list(categories)
            }
        })
