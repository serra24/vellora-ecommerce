"use client";

import React from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { X } from "lucide-react";

interface FilterSidebarProps {
  categories?: { name: string; slug: string }[];
}

export default function FilterSidebar({ categories = [] }: FilterSidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentCategory = searchParams.get("category") || "";
  const currentMinPrice = searchParams.get("min_price") || "";
  const currentMaxPrice = searchParams.get("max_price") || "";
  const currentSize = searchParams.get("size") || "";
  const currentColor = searchParams.get("color") || "";
  const currentSort = searchParams.get("sort") || "newest";

  const updateFilter = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.set("page", "1");
    router.push(`${pathname}?${params.toString()}`);
  };

  const clearAllFilters = () => {
    router.push(pathname);
  };

  const hasActiveFilters = Boolean(
    currentCategory || currentMinPrice || currentMaxPrice || currentSize || currentColor
  );

  const priceRanges = [
    { label: "All Prices", min: null, max: null },
    { label: "Under $300", min: null, max: "300" },
    { label: "$300 to $450", min: "300", max: "450" },
    { label: "Over $450", min: "450", max: null },
  ];

  const sizes = ["XS", "S", "M", "L", "XL", "38R", "40R", "42R", "41", "42", "43"];
  const colors = ["Obsidian Black", "Camel Tan", "Champagne Ivory", "Oatmeal Melange", "Deep Charcoal", "Cognac Tan"];

  return (
    <div className="space-y-8 text-xs">
      {/* Header & Reset */}
      <div className="flex items-center justify-between pb-4 border-b border-vellora-200">
        <span className="uppercase tracking-luxury font-semibold text-vellora-900">Filters</span>
        {hasActiveFilters && (
          <button
            onClick={clearAllFilters}
            className="text-vellora-500 hover:text-vellora-900 flex items-center underline"
          >
            Clear All <X className="w-3 h-3 ml-1" />
          </button>
        )}
      </div>

      {/* Categories */}
      {categories.length > 0 && (
        <div className="space-y-3">
          <h4 className="uppercase tracking-wider font-semibold text-vellora-900">Categories</h4>
          <div className="space-y-1.5">
            <button
              onClick={() => updateFilter("category", null)}
              className={`block w-full text-left py-0.5 transition ${
                !currentCategory ? "font-bold text-vellora-900" : "text-vellora-600 hover:text-vellora-900"
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat.slug}
                onClick={() => updateFilter("category", cat.slug)}
                className={`block w-full text-left py-0.5 transition ${
                  currentCategory === cat.slug
                    ? "font-bold text-vellora-900"
                    : "text-vellora-600 hover:text-vellora-900"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Price Range */}
      <div className="space-y-3">
        <h4 className="uppercase tracking-wider font-semibold text-vellora-900">Price</h4>
        <div className="space-y-1.5">
          {priceRanges.map((range, idx) => {
            const isSelected =
              (!range.min && !range.max && !currentMinPrice && !currentMaxPrice) ||
              (currentMinPrice === range.min && currentMaxPrice === range.max);
            return (
              <button
                key={idx}
                onClick={() => {
                  const params = new URLSearchParams(searchParams.toString());
                  if (range.min) params.set("min_price", range.min);
                  else params.delete("min_price");

                  if (range.max) params.set("max_price", range.max);
                  else params.delete("max_price");

                  params.set("page", "1");
                  router.push(`${pathname}?${params.toString()}`);
                }}
                className={`block w-full text-left py-0.5 transition ${
                  isSelected ? "font-bold text-vellora-900" : "text-vellora-600 hover:text-vellora-900"
                }`}
              >
                {range.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Size */}
      <div className="space-y-3">
        <h4 className="uppercase tracking-wider font-semibold text-vellora-900">Size</h4>
        <div className="grid grid-cols-4 gap-1.5">
          {sizes.map((s) => (
            <button
              key={s}
              onClick={() => updateFilter("size", currentSize === s ? null : s)}
              className={`py-1.5 text-center uppercase tracking-wider border transition ${
                currentSize === s
                  ? "border-vellora-900 bg-vellora-900 text-white font-semibold"
                  : "border-vellora-200 text-vellora-700 hover:border-vellora-400"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Color */}
      <div className="space-y-3">
        <h4 className="uppercase tracking-wider font-semibold text-vellora-900">Color Palette</h4>
        <div className="space-y-1.5">
          {colors.map((colorName) => (
            <button
              key={colorName}
              onClick={() => updateFilter("color", currentColor === colorName ? null : colorName)}
              className={`block w-full text-left py-0.5 transition ${
                currentColor === colorName
                  ? "font-bold text-vellora-900"
                  : "text-vellora-600 hover:text-vellora-900"
              }`}
            >
              {colorName}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
