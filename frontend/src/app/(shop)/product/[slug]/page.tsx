import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductGallery from "@/components/product/ProductGallery";
import VariantPicker from "@/components/product/VariantPicker";
import ProductCard from "@/components/product/ProductCard";
import { ProductDetail, ProductListItem } from "@/types";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

async function getProduct(slug: string): Promise<ProductDetail | null> {
  try {
    const res = await fetch(`http://127.0.0.1:8000/api/v1/products/${slug}/`, {
      cache: "no-store",
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

async function getRelatedProducts(slug: string): Promise<ProductListItem[]> {
  try {
    const res = await fetch(`http://127.0.0.1:8000/api/v1/products/${slug}/related/`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);

  if (!product) {
    return {
      title: "Product Not Found | Vellora",
      description: "The requested luxury garment is no longer available.",
    };
  }

  const primaryImage = product.images?.[0]?.image_url || "";

  return {
    title: product.meta_title || `${product.name} | Vellora`,
    description: product.meta_description || product.description?.slice(0, 155),
    openGraph: {
      title: product.name,
      description: product.description?.slice(0, 155),
      images: primaryImage ? [{ url: primaryImage }] : [],
      type: "website",
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProduct(slug);

  if (!product) {
    notFound();
  }

  const relatedProducts = await getRelatedProducts(slug);

  // JSON-LD Structured Data for Search Engines (Product & Offer)
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": product.name,
    "image": product.images?.map((img) => img.image_url) || [],
    "description": product.description,
    "sku": product.variants?.[0]?.sku || "",
    "brand": {
      "@type": "Brand",
      "name": product.brand?.name || "Vellora",
    },
    "offers": {
      "@type": "Offer",
      "url": `https://vellora-fashion.com/product/${product.slug}`,
      "priceCurrency": "USD",
      "price": product.current_price,
      "availability": product.total_stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      "itemCondition": "https://schema.org/NewCondition",
    },
  };

  return (
    <>
      {/* Inject Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
        {/* Breadcrumb Navigation */}
        <nav className="text-[11px] uppercase tracking-luxury text-vellora-400">
          <Link href="/" className="hover:text-vellora-900 transition">Home</Link>
          <span className="mx-2">/</span>
          <Link href="/shop" className="hover:text-vellora-900 transition">Collections</Link>
          <span className="mx-2">/</span>
          <Link href={`/category/${product.category.slug}`} className="hover:text-vellora-900 transition">
            {product.category.name}
          </Link>
          <span className="mx-2">/</span>
          <span className="text-vellora-900 truncate">{product.name}</span>
        </nav>

        {/* Main Product Section: Gallery + Details */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          {/* Gallery Column */}
          <div className="lg:col-span-7">
            <ProductGallery images={product.images || []} productName={product.name} />
          </div>

          {/* Details & Variant Picker Column */}
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-2 border-b border-vellora-200 pb-6">
              <span className="text-xs uppercase tracking-luxury text-vellora-400 font-semibold">
                {product.brand?.name || "Vellora Atelier"}
              </span>
              <h1 className="font-serif text-3xl sm:text-4xl text-vellora-900 font-medium">
                {product.name}
              </h1>
            </div>

            {/* Description */}
            <p className="text-xs sm:text-sm text-vellora-700 leading-relaxed font-light">
              {product.description}
            </p>

            {/* Interactive Variant Picker & Add to Bag */}
            <VariantPicker variants={product.variants || []} basePrice={product.base_price} />

            {/* Accordion Specification Tabs */}
            <div className="divide-y divide-vellora-200 border-t border-vellora-200 pt-2 text-xs">
              {product.details && Object.keys(product.details).length > 0 && (
                <div className="py-4 space-y-2">
                  <span className="uppercase tracking-wider font-semibold text-vellora-900 block">
                    Composition & Craftsmanship
                  </span>
                  <div className="space-y-1 text-vellora-600">
                    {Object.entries(product.details).map(([key, val]) => (
                      <div key={key} className="flex justify-between">
                        <span className="capitalize">{key.replace("_", " ")}</span>
                        <span className="font-medium text-vellora-900">{val}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="py-4 space-y-2">
                <span className="uppercase tracking-wider font-semibold text-vellora-900 block">
                  Complimentary Delivery & Returns
                </span>
                <p className="text-vellora-600 leading-relaxed">
                  Complimentary express courier on orders over $200. Effortless concierge returns within 30 days of receipt in pristine original packaging.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products Carousel */}
        {relatedProducts.length > 0 && (
          <div className="border-t border-vellora-200 pt-16 space-y-8">
            <div className="text-center space-y-1">
              <span className="text-xs uppercase tracking-luxury text-vellora-400 font-semibold">Complete the Silhouette</span>
              <h2 className="font-serif text-2xl sm:text-3xl text-vellora-900">Curated Complements</h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
              {relatedProducts.map((rel) => (
                <ProductCard key={rel.id} product={rel} />
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
