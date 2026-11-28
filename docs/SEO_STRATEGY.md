# Vellora — Comprehensive SEO Strategy

## 1. Architectural SEO Foundation

Search Engine Optimization (SEO) is a primary architectural driver of Vellora. E-commerce platforms thrive on organic search, long-tail queries, and structured product discoveries.

### Key Tenets
1. **Server-Side Rendering (SSR) & Incremental Static Regeneration (ISR)**:
   - Product catalog and product details pages are server-rendered to deliver pre-populated HTML directly to web crawlers.
2. **Metadata API**:
   - Every product and category dynamically constructs metadata via Next.js `generateMetadata`:
     - Unique, keyword-rich `<title>` and `<meta name="description">`.
     - Canonical tag (`<link rel="canonical" href="...">`) to eliminate duplicate content from filter parameter permutations.
     - Open Graph (`og:title`, `og:image`, `og:type: "product"`, `og:price:amount`, `og:price:currency`).
     - Twitter Cards (`summary_large_image`).
3. **Structured Data (Schema.org / JSON-LD)**:
   - **Product Schema**: Includes `name`, `image`, `description`, `sku`, `brand`, `offers` (price, priceCurrency, availability: `InStock` or `OutOfStock`, url), and aggregate `review` / `aggregateRating`.
   - **BreadcrumbList Schema**: Provides navigational hierarchy on PDP and category pages for rich Google search snippet breadcrumbs.
   - **Organization & WebSite Schema**: Sitelinks search box structured data on the homepage.

---

## 2. Robots.txt and Sitemap Specification

### 2.1 Dynamic `robots.ts`
```typescript
import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://vellora-fashion.com';

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/cart',
          '/checkout',
          '/order-confirmation/',
          '/account/',
          '/login',
          '/register',
          '/forgot-password',
          '/reset-password',
          '/api/',
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
```

### 2.2 Dynamic `sitemap.ts`
- Generates URLs for:
  - Homepage (`priority: 1.0, changeFrequency: 'daily'`)
  - Categories (`priority: 0.9, changeFrequency: 'weekly'`)
  - Active Products (`priority: 0.8, changeFrequency: 'daily'`)
  - Content pages (`/about`, `/shipping-returns`, `/faq`, `priority: 0.5`)

---

## 3. SEO Checklist & Audit Verification
- [x] Canonical URLs on all public catalog and category endpoints.
- [x] Descriptive image `alt` tags representing garment color, style, and brand.
- [x] Proper heading hierarchy: strictly single `<h1>` per page, logical `<h2>` and `<h3>` tags.
- [x] Semantic HTML5 elements (`<header>`, `<main>`, `<section>`, `<article>`, `<aside>`, `<footer>`).
- [x] URL slugs: lowercase, hyphen-separated, free of IDs or special characters (`/product/tailored-linen-blazer`).
- [x] 404 Not Found handling with custom luxury design and recommended product links.
- [x] Core Web Vitals target: LCP < 2.5s, CLS < 0.1, INP < 200ms.
