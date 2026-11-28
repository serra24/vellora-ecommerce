# Vellora — System Architecture Document

## 1. High-Level Architecture Overview

Vellora adopts a decoupled, micro-modular client-server architecture:
- **Presentation Layer**: Next.js 15+ App Router application with React Server Components (RSC) for dynamic SEO and SSR performance, paired with selective client-side islands for interactive state (Cart drawer, filters, variant picker).
- **Application & API Layer**: Django 5+ with Django REST Framework (DRF), following a Service-Layer Architecture (Separating HTTP handlers, business logic/services, data querying/selectors, and data persistence).
- **Data & Caching Layer**:
  - **PostgreSQL 16**: Relational persistence for transactions, orders, inventory, products, and users.
  - **Redis 7**: Cache store for catalog endpoints, session tokens, rate limiting counters, and message broker for Celery.
  - **Celery**: Background task runner handling asynchronous transactional emails (order confirmations, password resets), inventory sync, and report aggregation.
- **Object Storage / CDN**: Cloud-ready media storage (AWS S3 / Cloudinary / MinIO) with Next.js image optimization proxy.

```
+-------------------------------------------------------------+
|                        Client Layer                         |
|  [ Next.js 15+ App Router / React Server Components / TS ]   |
|  - Server Actions / Route Handlers                          |
|  - Zustand Client Store (Cart, UI, Wishlist Sync)           |
|  - Tailwind CSS UI Components                               |
+------------------------------+------------------------------+
                               |
                   HTTPS / JSON REST API
                               |
+------------------------------v------------------------------+
|                         API Layer                           |
|       [ Django 5.x + Django REST Framework + SimpleJWT ]    |
|  - Endpoints / Serializers / Permissions                     |
|  - Service Layer (Orders, Checkout, Payments, Inventory)    |
|  - Centralized Exception Handling & Logging                 |
+-------------------+--------------------+--------------------+
                    |                    |
        +-----------v-----------+  +-----v--------------+
        |   PostgreSQL 16 DB    |  |     Redis 7.x      |
        |  - ACID Transactions  |  |  - Query Caching   |
        |  - Foreign Key Rels   |  |  - Rate Limiting   |
        |  - B-Tree/GIN Indexes |  |  - Celery Broker   |
        +-----------------------+  +-----+--------------+
                                         |
                                   +-----v--------------+
                                   |   Celery Workers   |
                                   |  - Async Emails    |
                                   |  - Inventory Sync  |
                                   +--------------------+
```

---

## 2. Directory & Component Structure

### 2.1 Backend Project Structure (`/backend`)
```
backend/
|-- manage.py
|-- core/                        # Django configuration root
|   |-- __init__.py
|   |-- settings/
|   |   |-- base.py
|   |   |-- development.py
|   |   `-- production.py
|   |-- urls.py
|   |-- asgi.py
|   `-- wsgi.py
|-- apps/                        # Domain-driven apps
|   |-- common/                  # Base models, helpers, error handlers
|   |-- authentication/          # User auth, JWT token rotation, roles
|   |-- users/                   # Profiles, addresses, customer details
|   |-- products/                # Catalog, categories, brands, variants, tags
|   |-- inventory/               # SKU stocks, reserve locks, warehouse logs
|   |-- cart/                    # Persistent shopping cart and line items
|   |-- orders/                  # Orders, order items, status history
|   |-- payments/                # Payment intents, webhook verification (Stripe/PayPal)
|   |-- coupons/                 # Promotion engine, discounts
|   |-- reviews/                 # Product ratings and moderation
|   `-- marketing/               # Banners, hero slides, newsletters
|-- tests/                       # Pytest test suites across all domains
`-- requirements/
    |-- base.txt
    |-- local.txt
    `-- production.txt
```

### 2.2 Frontend Project Structure (`/frontend`)
```
frontend/
|-- src/
|   |-- app/                     # App Router pages & API routes
|   |   |-- (auth)/              # Route group: login, register, forgot-password
|   |   |-- (shop)/              # Route group: catalog, category, product details
|   |   |-- (checkout)/          # Route group: cart, checkout, confirmation
|   |   |-- (account)/           # Route group: profile, orders, addresses
|   |   |-- layout.tsx           # Global Root layout
|   |   |-- page.tsx             # Homepage
|   |   |-- sitemap.ts           # Dynamic XML sitemap generator
|   |   `-- robots.ts            # Dynamic robots.txt
|   |-- components/              # Reusable UI component library
|   |   |-- ui/                  # Buttons, inputs, modals, toasts, skeleton loaders
|   |   |-- layout/              # Navbar, Header, Footer, MobileNav
|   |   |-- product/             # ProductCard, Gallery, VariantPicker, PriceTag
|   |   |-- cart/                # CartDrawer, CartItem, OrderSummary
|   |   `-- checkout/            # AddressForm, PaymentSection, ShippingMethod
|   |-- hooks/                   # Custom React hooks (useCart, useDebounce, etc.)
|   |-- lib/                     # API client, fetch wrapper, auth cookies, utils
|   |-- services/                # API client functions typed by domain
|   |-- store/                   # Zustand stores (cartStore, uiStore, filterStore)
|   |-- types/                   # TypeScript interfaces and models
|   |-- schemas/                 # Zod validation schemas
|   `-- styles/                  # Global CSS and Tailwind configurations
|-- public/                      # Static assets, branding, placeholder images
|-- tailwind.config.ts
|-- tsconfig.json
`-- package.json
```

---

## 3. Key Technical Decisions
1. **Next.js Server Components by Default**:
   - Product detail, category, and homepage views fetch initial catalog data on the server. This guarantees 100% SEO indexability, zero layout shift (CLS), and fast Time to First Byte (TTFB).
2. **Strict Server-Side Validation & Pricing Integrity**:
   - The frontend never submits raw prices or discount amounts. It submits `product_variant_id`, `quantity`, and `coupon_code`. The Django backend calculates subtotal, checks active promo validity, queries live inventory, and applies tax/shipping deterministically.
3. **Database Concurrency & Inventory Locking**:
   - During checkout order placement, inventory rows are locked using `select_for_update()` inside an atomic database transaction (`transaction.atomic()`) to prevent race conditions and overselling.
4. **Authentication & Token Rotation**:
   - Access tokens (15-min lifespan) and Refresh tokens (7-day lifespan) with secure rotation and blacklisting on logout.
