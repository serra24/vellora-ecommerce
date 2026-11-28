# Vellora — Frontend Routes & Page Structure

## 1. App Router Architecture (Next.js 15+)

All routes reside under `src/app/` leveraging route groups `(...)` for logical separation and layout nesting without altering public URL structures.

---

## 2. Route Directory Mapping

| Public URL Path | File System Route | Rendering Strategy | Target Audience / Security | Purpose |
|-----------------|-------------------|-------------------|----------------------------|---------|
| `/` | `src/app/page.tsx` | SSR / ISR (revalidate: 3600) | Public | Premium Hero, Seasonal Collections, Best Sellers, Newsletter |
| `/shop` | `src/app/(shop)/shop/page.tsx` | SSR (Dynamic searchParams) | Public | Full catalog with filtering, sorting, and pagination |
| `/categories` | `src/app/(shop)/categories/page.tsx` | SSG / ISR | Public | Overview of categories (Men, Women, Shoes, Accessories) |
| `/category/[slug]` | `src/app/(shop)/category/[slug]/page.tsx` | SSR with generateMetadata | Public | Filtered catalog for specific category + subcategory chips |
| `/product/[slug]` | `src/app/(shop)/product/[slug]/page.tsx` | SSR with generateMetadata | Public | PDP with zoomable gallery, size/color variant picker, reviews |
| `/search` | `src/app/(shop)/search/page.tsx` | SSR (query-based) | Public | Search results page with highlighted terms and filters |
| `/cart` | `src/app/(checkout)/cart/page.tsx` | CSR / Client Component | Public / Customer | Interactive cart, item quantity updates, coupon code input |
| `/checkout` | `src/app/(checkout)/checkout/page.tsx` | CSR (Auth + Guest) | Customer / Guest | Multi-step shipping address, payment selection, review |
| `/order-confirmation/[orderNumber]` | `src/app/(checkout)/order-confirmation/[orderNumber]/page.tsx` | SSR / Auth verified | Customer | Order success receipt, payment status, tracking details |
| `/login` | `src/app/(auth)/login/page.tsx` | Client Component | Guest only | Email/password sign-in with redirect callback |
| `/register` | `src/app/(auth)/register/page.tsx` | Client Component | Guest only | Account creation with password strength meter |
| `/forgot-password` | `src/app/(auth)/forgot-password/page.tsx` | Client Component | Guest only | Password reset request |
| `/reset-password` | `src/app/(auth)/reset-password/page.tsx` | Client Component | Guest only | Password reset confirmation with token |
| `/account` | `src/app/(account)/account/page.tsx` | CSR / Authenticated | Customer (Protected) | Overview of profile, recent orders, quick links |
| `/account/profile` | `src/app/(account)/account/profile/page.tsx` | CSR / Authenticated | Customer (Protected) | Edit personal information and password |
| `/account/addresses` | `src/app/(account)/account/addresses/page.tsx` | CSR / Authenticated | Customer (Protected) | Manage shipping and billing address book |
| `/account/orders` | `src/app/(account)/account/orders/page.tsx` | CSR / Authenticated | Customer (Protected) | Customer order history with status filters |
| `/account/orders/[orderNumber]` | `src/app/(account)/account/orders/[orderNumber]/page.tsx` | CSR / Authenticated | Customer (Protected) | Itemized order details and tracking status |
| `/wishlist` | `src/app/(account)/wishlist/page.tsx` | CSR / Authenticated | Customer | Saved items with instant "Add to Cart" |
| `/about` | `src/app/(legal)/about/page.tsx` | SSG / Static | Public | Brand narrative, values, craftsmanship |
| `/contact` | `src/app/(legal)/contact/page.tsx` | Client Component | Public | Working contact inquiry form and store details |
| `/faq` | `src/app/(legal)/faq/page.tsx` | SSG / Static | Public | Searchable accordion FAQ (Orders, Shipping, Returns) |
| `/privacy-policy` | `src/app/(legal)/privacy-policy/page.tsx` | SSG / Static | Public | GDPR & CCPA compliant privacy statement |
| `/terms` | `src/app/(legal)/terms/page.tsx` | SSG / Static | Public | Terms and conditions of service and purchase |
| `/shipping-returns` | `src/app/(legal)/shipping-returns/page.tsx` | SSG / Static | Public | Shipping options, delivery windows, return process |

---

## 3. SEO & Crawl Rule Summary
- **Public & Crawlable**: `/`, `/shop`, `/categories`, `/category/[slug]`, `/product/[slug]`, `/about`, `/contact`, `/faq`, `/privacy-policy`, `/terms`, `/shipping-returns`.
- **Blocked via Robots / Noindex**: `/cart`, `/checkout`, `/order-confirmation/*`, `/account/*`, `/login`, `/register`, `/forgot-password`, `/reset-password`.
