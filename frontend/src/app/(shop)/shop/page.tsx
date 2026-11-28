import { Suspense } from "react";
import FilterSidebar from "@/components/shop/FilterSidebar";
import ProductCard from "@/components/product/ProductCard";
import { ProductListItem, Category } from "@/types";
import Link from "next/link";

interface ShopPageProps {
  searchParams: Promise<{ [key: string]: string | undefined }>;
}

async function getProductsData(paramsString: string) {
  try {
    const res = await fetch(`http://127.0.0.1:8000/api/v1/products/?${paramsString}`, {
      cache: "no-store",
    });
    if (!res.ok) return { results: [], count: 0, total_pages: 1, current_page: 1 };
    const data = await res.json();
    return data;
  } catch {
    return { results: [], count: 0, total_pages: 1, current_page: 1 };
  }
}

async function getCategories(): Promise<Category[]> {
  try {
    const res = await fetch("http://127.0.0.1:8000/api/v1/categories/", {
      next: { revalidate: 300 },
    });
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const params = await searchParams;
  const urlSearchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val) urlSearchParams.append(key, val);
  });

  const [productsData, categories] = await Promise.all([
    getProductsData(urlSearchParams.toString()),
    getCategories(),
  ]);

  const currentSort = params.sort || "newest";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Breadcrumb & Header */}
      <div className="mb-8 space-y-2">
        <nav className="text-[11px] uppercase tracking-luxury text-vellora-400">
          <Link href="/" className="hover:text-vellora-900 transition">Home</Link>
          <span className="mx-2">/</span>
          <span className="text-vellora-900">All Collections</span>
        </nav>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl text-vellora-900">Curated Collections</h1>
            <p className="text-xs text-vellora-500 mt-1">
              Showing {productsData.count} timeless garments crafted for enduring elegance.
            </p>
          </div>

          {/* Quick Sort Links */}
          <div className="flex items-center space-x-3 text-xs uppercase tracking-wider">
            <span className="text-vellora-400 font-medium">Sort:</span>
            <Link
              href={`/shop?${new URLSearchParams({ ...params, sort: "newest" }).toString()}`}
              className={`hover:text-vellora-900 transition ${currentSort === "newest" ? "font-bold text-vellora-900 underline" : "text-vellora-600"}`}
            >
              Newest
            </Link>
            <span>&bull;</span>
            <Link
              href={`/shop?${new URLSearchParams({ ...params, sort: "price_asc" }).toString()}`}
              className={`hover:text-vellora-900 transition ${currentSort === "price_asc" ? "font-bold text-vellora-900 underline" : "text-vellora-600"}`}
            >
              Price: Low to High
            </Link>
            <span>&bull;</span>
            <Link
              href={`/shop?${new URLSearchParams({ ...params, sort: "price_desc" }).toString()}`}
              className={`hover:text-vellora-900 transition ${currentSort === "price_desc" ? "font-bold text-vellora-900 underline" : "text-vellora-600"}`}
            >
              Price: High to Low
            </Link>
          </div>
        </div>
      </div>

      {/* Main Grid + Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
        {/* Filter Sidebar */}
        <div className="hidden lg:block lg:col-span-1">
          <Suspense fallback={<div className="text-xs text-vellora-400">Loading filters...</div>}>
            <FilterSidebar categories={categories} />
          </Suspense>
        </div>

        {/* Product Grid */}
        <div className="lg:col-span-3 space-y-10">
          {productsData.results && productsData.results.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 sm:gap-8">
              {productsData.results.map((product: ProductListItem) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-24 border border-dashed border-vellora-200 space-y-3">
              <p className="font-serif text-lg text-vellora-800">No silhouettes match your current criteria.</p>
              <p className="text-xs text-vellora-500">Try adjusting your filters or search terms.</p>
              <div className="pt-2">
                <Link
                  href="/shop"
                  className="text-xs uppercase tracking-luxury text-vellora-900 font-semibold underline underline-offset-4"
                >
                  Clear Filters
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
