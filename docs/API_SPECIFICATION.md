# Vellora — API Specification (RESTful Endpoints)

## 1. Global Conventions
- **Base URL**: `/api/v1`
- **Data Format**: `Content-Type: application/json`
- **Authentication**: Bearer Token in `Authorization: Bearer <access_token>` or HttpOnly Cookie
- **Standard Success Response**:
```json
{
  "success": true,
  "data": { ... },
  "message": "Operation completed successfully"
}
```
- **Standard Paginated Response**:
```json
{
  "count": 120,
  "next": "/api/v1/products/?page=2",
  "previous": null,
  "results": [ ... ]
}
```
- **Standard Error Response**:
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid payload provided.",
    "details": { "email": ["Enter a valid email address."] }
  }
}
```

---

## 2. API Endpoints Matrix

### 2.1 Authentication & Profile
- `POST /api/v1/auth/register/` — Register customer account (email, password, names).
- `POST /api/v1/auth/login/` — Login & receive JWT access + refresh token.
- `POST /api/v1/auth/refresh/` — Rotate access token using valid refresh token.
- `POST /api/v1/auth/logout/` — Invalidate refresh token.
- `POST /api/v1/auth/password/reset/` — Request password reset email.
- `POST /api/v1/auth/password/reset/confirm/` — Confirm password reset with token.
- `GET, PATCH /api/v1/users/me/` — Get / update current authenticated profile.
- `GET, POST /api/v1/users/addresses/` — List / create user addresses.
- `GET, PATCH, DELETE /api/v1/users/addresses/{id}/` — Read / modify / delete address.

### 2.2 Catalog & Search
- `GET /api/v1/categories/` — List category hierarchy (Men, Women, Shoes, Accessories).
- `GET /api/v1/categories/{slug}/` — Get single category details.
- `GET /api/v1/brands/` — List active fashion brands.
- `GET /api/v1/products/` — Query products with multi-faceted filtering:
  - Params: `category`, `brand`, `min_price`, `max_price`, `size`, `color`, `sort` (price_asc, price_desc, newest, rating), `page`, `page_size`.
- `GET /api/v1/products/{slug}/` — Get complete product details (variants, images, stock, specs).
- `GET /api/v1/products/{slug}/related/` — Curated related products in the same category.
- `GET /api/v1/search/autocomplete/` — Fast search suggestions query (`?q=term`).

### 2.3 Cart & Wishlist
- `GET /api/v1/cart/` — Retrieve user's current shopping cart and active price totals.
- `POST /api/v1/cart/items/` — Add variant to cart (`{ "variant_id": "uuid", "quantity": 1 }`).
- `PATCH /api/v1/cart/items/{item_id}/` — Update cart item quantity.
- `DELETE /api/v1/cart/items/{item_id}/` — Remove item from cart.
- `POST /api/v1/cart/clear/` — Empty all items.
- `POST /api/v1/cart/apply-coupon/` — Apply coupon code to cart.
- `DELETE /api/v1/cart/remove-coupon/` — Remove applied coupon.
- `GET, POST /api/v1/wishlist/` — View wishlist / add product to wishlist.
- `DELETE /api/v1/wishlist/{product_id}/` — Remove product from wishlist.

### 2.4 Checkout & Orders
- `POST /api/v1/checkout/calculate/` — Calculate shipping rates, taxes, and final order summary.
- `POST /api/v1/orders/` — Create new order from active cart (creates inventory reservation).
- `GET /api/v1/orders/` — List customer's past orders.
- `GET /api/v1/orders/{order_number}/` — Get detailed order breakdown and tracking.
- `POST /api/v1/payments/create-intent/` — Generate Stripe payment intent / PayPal transaction.
- `POST /api/v1/payments/webhook/` — Secure payment webhook handler (Stripe signature verification).

### 2.5 Reviews & Marketing
- `GET /api/v1/products/{slug}/reviews/` — List verified reviews for a product.
- `POST /api/v1/products/{slug}/reviews/` — Submit a review (authenticated customers).
- `GET /api/v1/marketing/banners/` — Active banners, hero slides, and promos.
- `POST /api/v1/marketing/newsletter/` — Newsletter subscription endpoint.

### 2.6 Admin Endpoints (RBAC: `IsAdminUser`)
- `GET /api/v1/admin/analytics/overview/` — Revenue, order counts, customer registrations.
- `GET, POST /api/v1/admin/products/` — Create / manage products & upload multi-images.
- `PATCH, DELETE /api/v1/admin/products/{id}/` — Edit / archive product.
- `GET, PATCH /api/v1/admin/orders/` — Filter orders, update delivery status, add tracking.
- `GET, POST, PATCH /api/v1/admin/coupons/` — Manage discount campaigns.
- `GET, PATCH /api/v1/admin/reviews/` — Moderate pending customer reviews.
