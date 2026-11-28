# Vellora — Database Design & Entity-Relationship Specification

## 1. Relational Database Overview (PostgreSQL)

Vellora uses PostgreSQL for transactional consistency (ACID), strong relational integrity, and advanced indexing (GIN indexing for text searches and B-Tree indexing on foreign keys and slugs).

---

## 2. Entity Specifications

### 2.1 Users & Authentication (`apps.users`, `apps.authentication`)
- **`User`**:
  - `id` (UUID, PK)
  - `email` (VARCHAR(255), Unique, Indexed)
  - `password` (VARCHAR(255))
  - `first_name` (VARCHAR(150))
  - `last_name` (VARCHAR(150))
  - `phone_number` (VARCHAR(30), Nullable)
  - `is_active` (BOOLEAN, Default True)
  - `is_staff` (BOOLEAN, Default False)
  - `is_superuser` (BOOLEAN, Default False)
  - `created_at` (TIMESTAMPTZ), `updated_at` (TIMESTAMPTZ)
- **`Address`**:
  - `id` (UUID, PK)
  - `user_id` (FK -> User.id, ON DELETE CASCADE)
  - `address_type` (ENUM: 'BILLING', 'SHIPPING')
  - `full_name` (VARCHAR(255))
  - `street_line_1` (VARCHAR(255))
  - `street_line_2` (VARCHAR(255), Nullable)
  - `city` (VARCHAR(100))
  - `state` (VARCHAR(100))
  - `postal_code` (VARCHAR(20))
  - `country` (VARCHAR(100))
  - `phone` (VARCHAR(30))
  - `is_default` (BOOLEAN, Default False)

### 2.2 Catalog & Inventory (`apps.products`, `apps.inventory`)
- **`Category`**:
  - `id` (UUID, PK)
  - `name` (VARCHAR(150))
  - `slug` (SLUG, Unique, Indexed)
  - `parent_id` (FK -> Category.id, Nullable, Self-referential for subcategories)
  - `description` (TEXT)
  - `image` (VARCHAR/URL)
  - `is_active` (BOOLEAN, Default True)
- **`Brand`**:
  - `id` (UUID, PK)
  - `name` (VARCHAR(150), Unique)
  - `slug` (SLUG, Unique)
  - `logo` (VARCHAR/URL)
  - `description` (TEXT)
- **`Product`**:
  - `id` (UUID, PK)
  - `name` (VARCHAR(255))
  - `slug` (SLUG, Unique, Indexed)
  - `category_id` (FK -> Category.id, ON DELETE PROTECT)
  - `brand_id` (FK -> Brand.id, Nullable)
  - `description` (TEXT)
  - `details` (JSONB) — Materials, care instructions, origin
  - `base_price` (DECIMAL(10, 2))
  - `discount_price` (DECIMAL(10, 2), Nullable)
  - `is_featured` (BOOLEAN, Default False)
  - `is_active` (BOOLEAN, Default True)
  - `meta_title` (VARCHAR(255), Nullable)
  - `meta_description` (TEXT, Nullable)
  - `created_at`, `updated_at`
- **`ProductImage`**:
  - `id` (UUID, PK)
  - `product_id` (FK -> Product.id, ON DELETE CASCADE)
  - `image_url` (VARCHAR/URL)
  - `alt_text` (VARCHAR(255))
  - `display_order` (INTEGER, Default 0)
  - `is_primary` (BOOLEAN, Default False)
- **`ProductVariant`**:
  - `id` (UUID, PK)
  - `product_id` (FK -> Product.id, ON DELETE CASCADE)
  - `sku` (VARCHAR(100), Unique, Indexed)
  - `size` (VARCHAR(50)) — e.g., XS, S, M, L, XL, 42, 43
  - `color_name` (VARCHAR(50)) — e.g., Obsidian Black, Ivory White
  - `color_hex` (VARCHAR(10)) — e.g., #000000
  - `additional_price` (DECIMAL(10, 2), Default 0.00)
  - `stock_quantity` (INTEGER, Default 0)
  - `is_active` (BOOLEAN, Default True)

### 2.3 Cart & Wishlist (`apps.cart`, `apps.wishlist`)
- **`Cart`**:
  - `id` (UUID, PK)
  - `user_id` (FK -> User.id, Nullable for guest carts)
  - `session_key` (VARCHAR(100), Nullable, Indexed for guests)
  - `created_at`, `updated_at`
- **`CartItem`**:
  - `id` (UUID, PK)
  - `cart_id` (FK -> Cart.id, ON DELETE CASCADE)
  - `variant_id` (FK -> ProductVariant.id, ON DELETE CASCADE)
  - `quantity` (POSITIVE_INT, Default 1)
  - *UniqueConstraint(cart_id, variant_id)*
- **`WishlistItem`**:
  - `id` (UUID, PK)
  - `user_id` (FK -> User.id, ON DELETE CASCADE)
  - `product_id` (FK -> Product.id, ON DELETE CASCADE)
  - `created_at` (TIMESTAMPTZ)
  - *UniqueConstraint(user_id, product_id)*

### 2.4 Orders & Fulfillment (`apps.orders`, `apps.payments`)
- **`Order`**:
  - `id` (UUID, PK)
  - `order_number` (VARCHAR(32), Unique, Indexed) — e.g. VEL-20261128-XXXX
  - `user_id` (FK -> User.id, ON DELETE SET NULL)
  - `status` (ENUM: 'PENDING', 'PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED')
  - `currency` (VARCHAR(3), Default 'USD')
  - `subtotal_amount` (DECIMAL(10, 2))
  - `discount_amount` (DECIMAL(10, 2), Default 0.00)
  - `shipping_amount` (DECIMAL(10, 2), Default 0.00)
  - `tax_amount` (DECIMAL(10, 2), Default 0.00)
  - `total_amount` (DECIMAL(10, 2))
  - `shipping_address` (JSONB snapshot)
  - `billing_address` (JSONB snapshot)
  - `shipping_method` (VARCHAR(100))
  - `tracking_number` (VARCHAR(150), Nullable)
  - `notes` (TEXT, Nullable)
  - `created_at`, `updated_at`
- **`OrderItem`**:
  - `id` (UUID, PK)
  - `order_id` (FK -> Order.id, ON DELETE CASCADE)
  - `variant_id` (FK -> ProductVariant.id, ON DELETE SET NULL)
  - `product_name` (VARCHAR(255))
  - `sku` (VARCHAR(100))
  - `size` (VARCHAR(50))
  - `color` (VARCHAR(50))
  - `unit_price` (DECIMAL(10, 2))
  - `quantity` (POSITIVE_INT)
  - `line_total` (DECIMAL(10, 2))
- **`Payment`**:
  - `id` (UUID, PK)
  - `order_id` (FK -> Order.id, ON DELETE CASCADE)
  - `payment_method` (ENUM: 'STRIPE', 'PAYPAL', 'CASH_ON_DELIVERY')
  - `transaction_id` (VARCHAR(255), Unique, Indexed)
  - `amount` (DECIMAL(10, 2))
  - `status` (ENUM: 'PENDING', 'SUCCEEDED', 'FAILED', 'REFUNDED')
  - `payload` (JSONB)
  - `created_at`

### 2.5 Promotions, Reviews & Marketing (`apps.coupons`, `apps.reviews`, `apps.marketing`)
- **`Coupon`**:
  - `id` (UUID, PK)
  - `code` (VARCHAR(50), Unique, Indexed)
  - `discount_type` (ENUM: 'PERCENTAGE', 'FIXED')
  - `discount_value` (DECIMAL(10, 2))
  - `min_order_amount` (DECIMAL(10, 2), Default 0.00)
  - `max_discount_amount` (DECIMAL(10, 2), Nullable)
  - `usage_limit` (INT, Nullable)
  - `used_count` (INT, Default 0)
  - `valid_from` (TIMESTAMPTZ), `valid_until` (TIMESTAMPTZ)
  - `is_active` (BOOLEAN, Default True)
- **`Review`**:
  - `id` (UUID, PK)
  - `product_id` (FK -> Product.id, ON DELETE CASCADE)
  - `user_id` (FK -> User.id, ON DELETE CASCADE)
  - `rating` (INT 1-5)
  - `title` (VARCHAR(255))
  - `comment` (TEXT)
  - `is_verified_purchase` (BOOLEAN, Default False)
  - `is_approved` (BOOLEAN, Default True)
  - `created_at`
- **`Banner`**:
  - `id` (UUID, PK)
  - `title` (VARCHAR(255))
  - `subtitle` (TEXT, Nullable)
  - `link_url` (VARCHAR(255))
  - `image_url` (VARCHAR/URL)
  - `placement` (ENUM: 'HERO', 'SEASONAL_FEATURE', 'PROMO_BAR')
  - `is_active` (BOOLEAN, Default True)
  - `display_order` (INTEGER, Default 0)

---

## 3. Database Indexes Strategy
1. B-Tree index on `Product.slug`, `Category.slug`, `Brand.slug` for O(1) route lookups.
2. Composite index on `Product(is_active, category_id, base_price)` for fast multi-filter browsing.
3. B-Tree index on `ProductVariant.sku` for warehouse and cart variant checking.
4. Foreign key indexes on all child relations (`OrderItem.order_id`, `CartItem.cart_id`, `Review.product_id`).
5. GIN Index on `Product.name` and `Product.description` for full-text search capability.
