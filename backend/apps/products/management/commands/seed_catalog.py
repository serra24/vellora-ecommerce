from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from apps.products.models import Category, Brand, Product, ProductImage, ProductVariant

User = get_user_model()

class Command(BaseCommand):
    help = 'Seeds initial realistic fashion catalog, categories, brands, variants, and admin account.'

    def handle(self, *args, **options):
        self.stdout.write(self.style.NOTICE('Starting Vellora catalog seeding...'))

        # 1. Superuser
        admin_email = 'admin@vellora.com'
        if not User.objects.filter(email=admin_email).exists():
            User.objects.create_superuser(
                email=admin_email,
                password='VelloraAdmin2026!',
                first_name='Vellora',
                last_name='Admin'
            )
            self.stdout.write(self.style.SUCCESS(f'Created superuser: {admin_email} (Password: VelloraAdmin2026!)'))
        else:
            self.stdout.write(f'Superuser {admin_email} already exists.')

        # 2. Demo Customer
        demo_user_email = 'customer@example.com'
        if not User.objects.filter(email=demo_user_email).exists():
            User.objects.create_user(
                email=demo_user_email,
                password='Password123!',
                first_name='Sophia',
                last_name='Loren'
            )
            self.stdout.write(self.style.SUCCESS(f'Created demo customer: {demo_user_email} (Password: Password123!)'))

        # 3. Categories
        categories_data = [
            {'name': "Women's Fashion", 'slug': 'womens-fashion', 'desc': 'Sophisticated contemporary apparel and footwear for women.'},
            {'name': "Men's Fashion", 'slug': 'mens-fashion', 'desc': 'Modern sartorial tailoring and timeless essentials for men.'},
            {'name': 'Shoes', 'slug': 'shoes', 'desc': 'Handcrafted Italian leather footwear and premium sneakers.'},
            {'name': 'Accessories', 'slug': 'accessories', 'desc': 'Calfskin bags, silk scarves, and minimalist accents.'},
        ]

        cat_map = {}
        for c in categories_data:
            cat, _ = Category.objects.get_or_create(
                slug=c['slug'],
                defaults={'name': c['name'], 'description': c['desc'], 'is_active': True}
            )
            cat_map[c['slug']] = cat

        # Subcategories
        sub_women_outerwear, _ = Category.objects.get_or_create(
            slug='womens-outerwear',
            defaults={'name': 'Outerwear', 'parent': cat_map['womens-fashion'], 'description': 'Trench coats, blazers, and wool wraps.'}
        )
        sub_women_dresses, _ = Category.objects.get_or_create(
            slug='womens-dresses',
            defaults={'name': 'Dresses', 'parent': cat_map['womens-fashion'], 'description': 'Evening silk slips and day silhouettes.'}
        )
        sub_men_tailoring, _ = Category.objects.get_or_create(
            slug='mens-tailoring',
            defaults={'name': 'Tailoring', 'parent': cat_map['mens-fashion'], 'description': 'Structured blazers and bespoke trousers.'}
        )

        # 4. Brands
        brands_data = [
            {'name': 'Vellora Atelier', 'slug': 'vellora-atelier', 'desc': 'In-house luxury tailoring and minimalist silhouettes.'},
            {'name': 'Maison Aurelia', 'slug': 'maison-aurelia', 'desc': 'French craftsmanship in sustainable silks and wools.'},
            {'name': 'Nordic Form', 'slug': 'nordic-form', 'desc': 'Scandinavian functional elegance and architectural knitwear.'},
        ]
        brand_map = {}
        for b in brands_data:
            brand, _ = Brand.objects.get_or_create(
                slug=b['slug'],
                defaults={'name': b['name'], 'description': b['desc']}
            )
            brand_map[b['slug']] = brand

        # 5. Products & Variants
        products_data = [
            {
                'name': 'Double-Breasted Wool-Cashmere Trench',
                'slug': 'wool-cashmere-trench',
                'category': sub_women_outerwear,
                'brand': brand_map['vellora-atelier'],
                'base_price': '480.00',
                'discount_price': '420.00',
                'is_featured': True,
                'description': 'Handcrafted from a blend of Italian virgin wool and Mongolian cashmere. Features storm flaps, horn buttons, and a belted waist for timeless poise.',
                'details': {'composition': '80% Virgin Wool, 20% Cashmere', 'lining': '100% Cupro', 'origin': 'Made in Italy', 'care': 'Dry clean only'},
                'images': [
                    {'url': 'https://images.unsplash.com/photo-1544022613-e87ca75a784a?q=80&w=1200&auto=format&fit=crop', 'alt': 'Double-Breasted Wool-Cashmere Trench front view', 'primary': True},
                    {'url': 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=1200&auto=format&fit=crop', 'alt': 'Double-Breasted Trench side styling', 'primary': False},
                ],
                'variants': [
                    {'size': 'S', 'color': 'Camel Tan', 'hex': '#C19A6B', 'stock': 15, 'sku': 'VEL-TRN-CAM-S'},
                    {'size': 'M', 'color': 'Camel Tan', 'hex': '#C19A6B', 'stock': 20, 'sku': 'VEL-TRN-CAM-M'},
                    {'size': 'L', 'color': 'Camel Tan', 'hex': '#C19A6B', 'stock': 10, 'sku': 'VEL-TRN-CAM-L'},
                    {'size': 'S', 'color': 'Obsidian Black', 'hex': '#111111', 'stock': 12, 'sku': 'VEL-TRN-BLK-S'},
                    {'size': 'M', 'color': 'Obsidian Black', 'hex': '#111111', 'stock': 18, 'sku': 'VEL-TRN-BLK-M'},
                ]
            },
            {
                'name': 'Structured Silk Charmeuse Slip Dress',
                'slug': 'silk-charmeuse-slip-dress',
                'category': sub_women_dresses,
                'brand': brand_map['maison-aurelia'],
                'base_price': '295.00',
                'discount_price': None,
                'is_featured': True,
                'description': 'A fluid maxi silhouette cut on the bias in heavyweight mulberry silk charmeuse. Features adjustable delicate straps and soft cowl neckline.',
                'details': {'composition': '100% Mulberry Silk (22 Momme)', 'origin': 'Made in France', 'care': 'Hand wash cold or dry clean'},
                'images': [
                    {'url': 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=1200&auto=format&fit=crop', 'alt': 'Silk Charmeuse Slip Dress editorial', 'primary': True},
                    {'url': 'https://images.unsplash.com/photo-1502716119720-b23a93e5fe1b?q=80&w=1200&auto=format&fit=crop', 'alt': 'Silk slip back detail', 'primary': False},
                ],
                'variants': [
                    {'size': 'XS', 'color': 'Champagne Ivory', 'hex': '#F7E7CE', 'stock': 8, 'sku': 'AUR-SLP-IVR-XS'},
                    {'size': 'S', 'color': 'Champagne Ivory', 'hex': '#F7E7CE', 'stock': 14, 'sku': 'AUR-SLP-IVR-S'},
                    {'size': 'M', 'color': 'Champagne Ivory', 'hex': '#F7E7CE', 'stock': 16, 'sku': 'AUR-SLP-IVR-M'},
                    {'size': 'S', 'color': 'Midnight Navy', 'hex': '#001F3F', 'stock': 10, 'sku': 'AUR-SLP-NVY-S'},
                    {'size': 'M', 'color': 'Midnight Navy', 'hex': '#001F3F', 'stock': 12, 'sku': 'AUR-SLP-NVY-M'},
                ]
            },
            {
                'name': 'Bespoke Tailored Linen-Wool Blazer',
                'slug': 'bespoke-tailored-blazer',
                'category': sub_men_tailoring,
                'brand': brand_map['vellora-atelier'],
                'base_price': '385.00',
                'discount_price': '340.00',
                'is_featured': True,
                'description': 'Deconstructed soft shoulder jacket crafted in breathable summer wool and Belgian linen. Notch lapels, dual side vents, and genuine mother-of-pearl buttons.',
                'details': {'composition': '55% Belgian Linen, 45% Tropical Wool', 'lining': 'Unlined back', 'origin': 'Made in Portugal', 'care': 'Specialist dry clean'},
                'images': [
                    {'url': 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?q=80&w=1200&auto=format&fit=crop', 'alt': 'Bespoke Tailored Blazer front', 'primary': True},
                    {'url': 'https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?q=80&w=1200&auto=format&fit=crop', 'alt': 'Blazer sleeve detail', 'primary': False},
                ],
                'variants': [
                    {'size': '38R', 'color': 'Oatmeal Melange', 'hex': '#D8C3A5', 'stock': 10, 'sku': 'VEL-BLZ-OAT-38'},
                    {'size': '40R', 'color': 'Oatmeal Melange', 'hex': '#D8C3A5', 'stock': 15, 'sku': 'VEL-BLZ-OAT-40'},
                    {'size': '42R', 'color': 'Oatmeal Melange', 'hex': '#D8C3A5', 'stock': 12, 'sku': 'VEL-BLZ-OAT-42'},
                    {'size': '40R', 'color': 'Deep Charcoal', 'hex': '#333333', 'stock': 8, 'sku': 'VEL-BLZ-CHR-40'},
                ]
            },
            {
                'name': 'Minimalist Calfskin Chelsea Boots',
                'slug': 'calfskin-chelsea-boots',
                'category': cat_map['shoes'],
                'brand': brand_map['nordic-form'],
                'base_price': '320.00',
                'discount_price': None,
                'is_featured': True,
                'description': 'Full-grain Tuscan calf leather with Goodyear welted rubber soles. Elasticated side gussets and pull tabs for an effortless streamlined silhouette.',
                'details': {'upper': '100% Calfskin Leather', 'sole': 'Vibram Rubber Lug Sole', 'construction': 'Goodyear Welted', 'origin': 'Handcrafted in Italy'},
                'images': [
                    {'url': 'https://images.unsplash.com/photo-1638247025967-b4e38f787b76?q=80&w=1200&auto=format&fit=crop', 'alt': 'Minimalist Calfskin Chelsea Boots', 'primary': True},
                ],
                'variants': [
                    {'size': '41', 'color': 'Obsidian Black', 'hex': '#111111', 'stock': 7, 'sku': 'NOR-BOT-BLK-41'},
                    {'size': '42', 'color': 'Obsidian Black', 'hex': '#111111', 'stock': 14, 'sku': 'NOR-BOT-BLK-42'},
                    {'size': '43', 'color': 'Obsidian Black', 'hex': '#111111', 'stock': 10, 'sku': 'NOR-BOT-BLK-43'},
                    {'size': '42', 'color': 'Espresso Brown', 'hex': '#4A2C11', 'stock': 8, 'sku': 'NOR-BOT-BRN-42'},
                ]
            },
            {
                'name': 'Architectural Leather Day Tote',
                'slug': 'architectural-leather-day-tote',
                'category': cat_map['accessories'],
                'brand': brand_map['vellora-atelier'],
                'base_price': '410.00',
                'discount_price': None,
                'is_featured': False,
                'description': 'Structured tote bag handcrafted in smooth vegetable-tanned leather. Features internal laptop compartment, magnetic closure, and polished palladium hardware.',
                'details': {'material': 'Vegetable-tanned Vachetta Leather', 'hardware': 'Palladium-finish brass', 'dimensions': '38cm x 32cm x 14cm', 'origin': 'Florence, Italy'},
                'images': [
                    {'url': 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?q=80&w=1200&auto=format&fit=crop', 'alt': 'Architectural Leather Tote Bag', 'primary': True},
                ],
                'variants': [
                    {'size': 'One Size', 'color': 'Cognac Tan', 'hex': '#9E5B32', 'stock': 20, 'sku': 'VEL-TOT-COG-OS'},
                    {'size': 'One Size', 'color': 'Jet Black', 'hex': '#0A0A0A', 'stock': 25, 'sku': 'VEL-TOT-BLK-OS'},
                ]
            }
        ]

        for p_data in products_data:
            product, created = Product.objects.get_or_create(
                slug=p_data['slug'],
                defaults={
                    'name': p_data['name'],
                    'category': p_data['category'],
                    'brand': p_data['brand'],
                    'base_price': p_data['base_price'],
                    'discount_price': p_data['discount_price'],
                    'is_featured': p_data['is_featured'],
                    'description': p_data['description'],
                    'details': p_data['details'],
                }
            )

            # Images
            for idx, img in enumerate(p_data['images']):
                ProductImage.objects.get_or_create(
                    product=product,
                    image_url=img['url'],
                    defaults={
                        'alt_text': img['alt'],
                        'display_order': idx,
                        'is_primary': img['primary']
                    }
                )

            # Variants
            for v in p_data['variants']:
                ProductVariant.objects.get_or_create(
                    sku=v['sku'],
                    defaults={
                        'product': product,
                        'size': v['size'],
                        'color_name': v['color'],
                        'color_hex': v['hex'],
                        'stock_quantity': v['stock'],
                        'is_active': True
                    }
                )

            self.stdout.write(self.style.SUCCESS(f'Populated product: {product.name} ({product.variants.count()} variants)'))

        from apps.coupons.models import Coupon
        Coupon.objects.get_or_create(
            code='VELLORA10',
            defaults={
                'discount_type': Coupon.DiscountType.PERCENTAGE,
                'discount_value': '10.00',
                'min_order_amount': '50.00',
                'is_active': True
            }
        )
        Coupon.objects.get_or_create(
            code='LUXURY50',
            defaults={
                'discount_type': Coupon.DiscountType.FIXED,
                'discount_value': '50.00',
                'min_order_amount': '250.00',
                'is_active': True
            }
        )
        self.stdout.write(self.style.SUCCESS('Coupons seeded: VELLORA10, LUXURY50'))

        self.stdout.write(self.style.SUCCESS('Catalog seed successfully completed!'))
