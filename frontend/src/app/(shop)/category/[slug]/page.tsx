import { Metadata } from "next";
import Link from "next/link";
import ProductCard from "@/components/product/ProductCard";
import { ProductListItem, Category } from "@/types";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ [key: string]: string | undefined }>;
}

async function getCategory(slug: string): Promise<Category | null> {
  try {
    const res = await fetch(`http://127.0.0.1:8000/api/v1/categories/${slug}/`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

async function getCategoryProducts(categorySlug: string): Promise<ProductListItem[]> {
  try {
    const res = await fetch(`http://127.0.0.1:8000/api/v1/products/?category=${categorySlug}`, {
      cache: "no-store",
    });
    if (!res.ok) return [];
    const data = await res.json();
    return data.results || [];
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategory(slug);

  const title = category ? `${category.name} | Vellora Luxury` : "Category | Vellora";
  const description = category?.description || "Explore curated luxury garments and accessories.";

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
    },
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const [category, products] = await Promise.all([
    getCategory(slug),
    getCategoryProducts(slug),
  ]);

  const categoryName = category?.name || slug.replace("-", " ").toUpperCase();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Breadcrumbs */}
      <nav className="text-[11px] uppercase tracking-luxury text-vellora-400">
        <Link href="/" className="hover:text-vellora-900 transition">Home</Link>
        <span className="mx-2">/</span>
        <Link href="/shop" className="hover:text-vellora-900 transition">Collections</Link>
        <span className="mx-2">/</span>
        <span className="text-vellora-900">{categoryName}</span>
      </nav>

      {/* Header */}
      <div className="border-b border-vellora-200 pb-8 space-y-3">
        <h1 className="font-serif text-3xl sm:text-5xl text-vellora-900 font-medium">
          {categoryName}
        </h1>
        {category?.description && (
          <p className="text-xs sm:text-sm text-vellora-600 max-w-2xl leading-relaxed">
            {category.description}
          </p>
        )}
      </div>

      {/* Products Grid */}
      {products.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6 sm:gap-8">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 border border-dashed border-vellora-200 space-y-3">
          <p className="text-sm text-vellora-500">No products currently available in this category.</p>
          <Link
            href="/shop"
            className="inline-block text-xs uppercase tracking-luxury text-vellora-900 font-semibold underline"
          >
            Browse All Collections
          </Link>
        </div>
      )}
    </div>
  );
}
