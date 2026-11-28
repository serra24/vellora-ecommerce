# Vellora — Premium Fashion E-Commerce Platform

[![Architecture](https://img.shields.io/badge/Architecture-Next.js%2015%20%7C%20Django%205-black.svg?style=flat-square)](docs/SYSTEM_ARCHITECTURE.md)
[![Database](https://img.shields.io/badge/Database-PostgreSQL%2016%20%2B%20Redis-blue.svg?style=flat-square)](docs/DATABASE_DESIGN.md)
[![License](https://img.shields.io/badge/License-MIT-emerald.svg?style=flat-square)](LICENSE)

**Vellora** is a modern, enterprise-grade fashion e-commerce platform crafted with a minimalist aesthetic, high-performance architecture, and rigorous search engine optimization (SEO). Built to support both high-volume consumer shopping and administrative store operations.

---

## 🌟 Key Features

- **Luxury Shopping Experience**: Curated fashion collections (Men, Women, Shoes, Accessories) with clean typography, responsive galleries, and image zoom.
- **Full-Faceted Catalog**: Fast dynamic filtering (size, color, brand, price range), sorting, and search with instant autocomplete.
- **Cart & Dynamic Checkout**: Real-time server-synced persistent shopping carts, discount coupons, shipping calculations, and Stripe payment flows.
- **Inventory & Variant Engine**: SKU-level tracking for multi-size, multi-color garments with atomic database locking to prevent overselling.
- **Customer Portal**: Order tracking with real-time status updates, invoice history, address book, and wishlist management.
- **First-Class SEO**: Next.js Server Components, dynamic JSON-LD structured data (Product, Offer, BreadcrumbList), canonical tags, and automated sitemap generation.
- **Admin Management**: Analytics dashboard, product catalog management, order fulfillment, review moderation, and promotional campaigns.

---

## 🏗️ Technology Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| **Frontend** | [Next.js 15+](https://nextjs.org/) (App Router), React 19, TypeScript | Server-rendered pages, SEO optimization, responsive UI |
| **Styling** | [Tailwind CSS](https://tailwindcss.com/) | Bespoke neutral luxury design system |
| **Client State & Forms** | [Zustand](https://zustand-demo.pmnd.rs/), React Hook Form, Zod | Persistent cart/wishlist state and strict client-side validation |
| **Backend API** | [Python 3.11](https://www.python.org/), [Django 5](https://www.djangoproject.com/), [Django REST Framework](https://www.django-rest-framework.org/) | RESTful API, service layer, permissions, and admin dashboard |
| **Database** | [PostgreSQL 16](https://www.postgresql.org/) | ACID relational data, transactions, GIN full-text indexing |
| **Cache & Queue** | [Redis 7](https://redis.io/), [Celery](https://docs.celeryq.dev/) | High-speed catalog caching, rate limiting, and async background tasks |
| **Authentication** | [SimpleJWT](https://django-rest-framework-simplejwt.readthedocs.io/) | Secure JWT authentication with token rotation |
| **DevOps** | Docker, Docker Compose, Git | Containerized multi-service deployment |

---

## 📚 Architectural & Technical Documentation

Comprehensive documentation has been authored under [`docs/`](docs/):

1. **[Project Requirements (`docs/PROJECT_REQUIREMENTS.md`)](docs/PROJECT_REQUIREMENTS.md)**: Personas, functional scope across 25 views, and non-functional requirements.
2. **[System Architecture (`docs/SYSTEM_ARCHITECTURE.md`)](docs/SYSTEM_ARCHITECTURE.md)**: Decoupled client-server architecture, component design, and technology decisions.
3. **[Database Design (`docs/DATABASE_DESIGN.md`)](docs/DATABASE_DESIGN.md)**: Entity specifications, ER diagrams, foreign key constraints, and indexing strategy.
4. **[API Specification (`docs/API_SPECIFICATION.md`)](docs/API_SPECIFICATION.md)**: Complete RESTful API endpoints matrix with request/response schemas.
5. **[Frontend Routes (`docs/FRONTEND_ROUTES.md`)](docs/FRONTEND_ROUTES.md)**: Next.js 15 App Router directory tree, rendering strategies, and access control.
6. **[SEO Strategy (`docs/SEO_STRATEGY.md`)](docs/SEO_STRATEGY.md)**: JSON-LD structured data, metadata generators, dynamic sitemap, and Core Web Vitals targets.
7. **[Development Roadmap (`docs/DEVELOPMENT_ROADMAP.md`)](docs/DEVELOPMENT_ROADMAP.md)**: Phased milestones from discovery to production deployment.

---

## 🚀 Getting Started (Phase 1 Status)

Phase 1 (Discovery, Requirements & Architecture) is complete. To begin Phase 2 (Backend Core & Database Setup) and Phase 4 (Next.js Frontend Foundation):

### Prerequisites
- Node.js >= 20.x
- Python >= 3.11
- Git

### Initial Setup
```bash
# Clone repository
git clone <repository-url>
cd E-Commerce

# Review Phase 1 Blueprint
ls docs/
```

---

## 📄 License
This project is licensed under the MIT License.
