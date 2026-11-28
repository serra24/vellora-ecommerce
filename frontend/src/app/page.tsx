import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ShieldCheck, Sparkles, Truck, RefreshCw } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { ProductListItem } from "@/types";

async function getFeaturedProducts(): Promise<ProductListItem[]> {
  try {
    const res = await fetch("http://127.0.0.1:8000/api/v1/products/?featured=true", {
      next: { revalidate: 60 },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return data.results || [];
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const featuredProducts = await getFeaturedProducts();

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative h-[85vh] w-full flex items-center justify-center bg-vellora-900 overflow-hidden">
        <Image
          src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=2000&auto=format&fit=crop"
          alt="Vellora Autumn-Winter Editorial"
          fill
          priority
          className="object-cover opacity-70 scale-105 transition-transform duration-1000"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />

        <div className="relative z-10 text-center max-w-3xl px-4 space-y-6">
          <span className="text-xs uppercase tracking-luxury text-vellora-200 font-semibold inline-block">
            Winter Collection &bull; Edition 2026
          </span>
          <h1 className="font-serif text-4xl sm:text-6xl text-white font-medium tracking-tight leading-tight">
            Quiet Elegance, <br />
            <span className="italic font-normal">Architectural Form</span>
          </h1>
          <p className="text-sm sm:text-base text-vellora-200 max-w-xl mx-auto font-light leading-relaxed">
            Virgin Mongolian cashmere, deconstructed tailored silhouettes, and Tuscan calfskin footwear designed for discerning lifestyles.
          </p>
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/category/womens-fashion"
              className="w-full sm:w-auto bg-white text-vellora-900 px-8 py-4 text-xs uppercase tracking-luxury font-semibold hover:bg-vellora-100 transition"
            >
              Shop Women
            </Link>
            <Link
              href="/category/mens-fashion"
              className="w-full sm:w-auto border border-white text-white px-8 py-4 text-xs uppercase tracking-luxury font-semibold hover:bg-white hover:text-vellora-900 transition"
            >
              Shop Men
            </Link>
          </div>
        </div>
      </section>

      {/* Brand Values */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 py-8 border-y border-vellora-200 text-center">
          <div className="space-y-2">
            <Sparkles className="w-5 h-5 mx-auto text-vellora-700" />
            <h4 className="text-xs uppercase tracking-wider font-semibold text-vellora-900">Artisanal Tailoring</h4>
            <p className="text-[11px] text-vellora-500">Handcrafted in Florence & Porto</p>
          </div>
          <div className="space-y-2">
            <Truck className="w-5 h-5 mx-auto text-vellora-700" />
            <h4 className="text-xs uppercase tracking-wider font-semibold text-vellora-900">Express Delivery</h4>
            <p className="text-[11px] text-vellora-500">Complimentary on orders $200+</p>
          </div>
          <div className="space-y-2">
            <RefreshCw className="w-5 h-5 mx-auto text-vellora-700" />
            <h4 className="text-xs uppercase tracking-wider font-semibold text-vellora-900">30-Day Returns</h4>
            <p className="text-[11px] text-vellora-500">Effortless concierge returns</p>
          </div>
          <div className="space-y-2">
            <ShieldCheck className="w-5 h-5 mx-auto text-vellora-700" />
            <h4 className="text-xs uppercase tracking-wider font-semibold text-vellora-900">Ethical Sourcing</h4>
            <p className="text-[11px] text-vellora-500">100% Traceable natural fabrics</p>
          </div>
        </div>
      </section>

      {/* Curated Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex items-end justify-between">
          <div>
            <span className="text-xs uppercase tracking-luxury text-vellora-500 font-semibold">Curation</span>
            <h2 className="font-serif text-2xl sm:text-3xl text-vellora-900 mt-1">Explore Departments</h2>
          </div>
          <Link href="/shop" className="text-xs uppercase tracking-luxury font-semibold text-vellora-900 hover:text-vellora-accent flex items-center">
            View All <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link href="/category/womens-fashion" className="group relative h-[420px] bg-vellora-100 overflow-hidden">
            <Image
              src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=1000&auto=format&fit=crop"
              alt="Women's Collection"
              fill
              className="object-cover group-hover:scale-105 transition duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6 text-white space-y-1">
              <span className="text-[10px] uppercase tracking-luxury font-semibold text-vellora-200">Ready-To-Wear</span>
              <h3 className="font-serif text-xl sm:text-2xl font-medium">Women&apos;s Collection</h3>
            </div>
          </Link>

          <Link href="/category/mens-fashion" className="group relative h-[420px] bg-vellora-100 overflow-hidden">
            <Image
              src="https://images.unsplash.com/photo-1507679799987-c73779587ccf?q=80&w=1000&auto=format&fit=crop"
              alt="Men's Collection"
              fill
              className="object-cover group-hover:scale-105 transition duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6 text-white space-y-1">
              <span className="text-[10px] uppercase tracking-luxury font-semibold text-vellora-200">Sartorial</span>
              <h3 className="font-serif text-xl sm:text-2xl font-medium">Men&apos;s Tailoring</h3>
            </div>
          </Link>

          <Link href="/category/accessories" className="group relative h-[420px] bg-vellora-100 overflow-hidden">
            <Image
              src="https://images.unsplash.com/photo-1584917865442-de89df76afd3?q=80&w=1000&auto=format&fit=crop"
              alt="Handbags & Accessories"
              fill
              className="object-cover group-hover:scale-105 transition duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6 text-white space-y-1">
              <span className="text-[10px] uppercase tracking-luxury font-semibold text-vellora-200">Leather Goods</span>
              <h3 className="font-serif text-xl sm:text-2xl font-medium">Accessories & Shoes</h3>
            </div>
          </Link>
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center space-y-2 max-w-xl mx-auto">
          <span className="text-xs uppercase tracking-luxury text-vellora-500 font-semibold">Seasonal Highlights</span>
          <h2 className="font-serif text-3xl text-vellora-900">Iconic Silhouettes</h2>
          <p className="text-xs text-vellora-500">Every garment is crafted in limited batches to ensure exceptional fiber density and craftsmanship.</p>
        </div>

        {featuredProducts.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <Link
                key={product.id}
                href={`/product/${product.slug}`}
                className="group flex flex-col space-y-3"
              >
                <div className="relative aspect-[3/4] bg-vellora-100 overflow-hidden">
                  {product.primary_image ? (
                    <Image
                      src={product.primary_image.image_url}
                      alt={product.primary_image.alt_text || product.name}
                      fill
                      className="object-cover group-hover:scale-105 transition duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-vellora-400">
                      No Image
                    </div>
                  )}
                  {product.has_discount && (
                    <span className="absolute top-2 left-2 bg-vellora-900 text-white text-[10px] uppercase tracking-wider px-2 py-0.5 font-bold">
                      Sale
                    </span>
                  )}
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] tracking-wider uppercase text-vellora-500 font-medium">
                    {product.brand?.name || "Vellora"}
                  </span>
                  <h3 className="text-xs font-semibold text-vellora-900 group-hover:text-vellora-accent transition truncate">
                    {product.name}
                  </h3>
                  <div className="flex items-center space-x-2 pt-0.5">
                    <span className="text-xs font-mono font-semibold text-vellora-900">
                      {formatPrice(product.current_price)}
                    </span>
                    {product.has_discount && (
                      <span className="text-xs font-mono text-vellora-400 line-through">
                        {formatPrice(product.base_price)}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-xs text-vellora-500">
            Connect backend API server at port 8000 to display live catalog items.
          </div>
        )}
      </section>

      {/* Maison Story Teaser */}
      <section className="bg-vellora-50 py-20 border-y border-vellora-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center space-y-6">
          <span className="text-xs uppercase tracking-luxury text-vellora-500 font-semibold">The Atelier</span>
          <h2 className="font-serif text-3xl sm:text-4xl text-vellora-900 leading-snug">
            &ldquo;We do not follow fleeting seasons. We construct timeless garments built to endure through decades.&rdquo;
          </h2>
          <p className="text-xs sm:text-sm text-vellora-600 max-w-2xl mx-auto leading-relaxed">
            Born between the tailoring ateliers of Milan and the minimalist heritage of Northern Europe, Vellora merges sculptural proportion with uncompromised materiality.
          </p>
          <div className="pt-2">
            <Link
              href="/about"
              className="inline-flex items-center text-xs uppercase tracking-luxury text-vellora-900 font-semibold hover:text-vellora-accent transition border-b border-vellora-900 pb-1"
            >
              Discover Our Craftsmanship <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
