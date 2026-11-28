"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { formatPrice } from "@/lib/utils";
import { ProductListItem } from "@/types";

interface ProductCardProps {
  product: ProductListItem;
}

export default function ProductCard({ product }: ProductCardProps) {
  return (
    <Link href={`/product/${product.slug}`} className="group flex flex-col space-y-3">
      {/* Product Image Container */}
      <div className="relative aspect-[3/4] bg-vellora-100 overflow-hidden">
        {product.primary_image ? (
          <Image
            src={product.primary_image.image_url}
            alt={product.primary_image.alt_text || product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xs text-vellora-400">
            No Image
          </div>
        )}

        {/* Badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10">
          {product.has_discount && (
            <span className="bg-vellora-900 text-white text-[10px] uppercase tracking-wider px-2 py-0.5 font-bold">
              Sale
            </span>
          )}
          {product.is_featured && !product.has_discount && (
            <span className="bg-white/90 text-vellora-900 text-[10px] uppercase tracking-wider px-2 py-0.5 font-semibold">
              Curated
            </span>
          )}
        </div>
      </div>

      {/* Info */}
      <div className="space-y-1">
        <span className="text-[10px] tracking-wider uppercase text-vellora-400 font-medium">
          {product.brand?.name || product.category.name}
        </span>
        <h3 className="text-xs font-semibold text-vellora-900 group-hover:text-vellora-accent transition truncate">
          {product.name}
        </h3>

        {/* Pricing */}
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

        {/* Color Swatches */}
        {product.available_colors && product.available_colors.length > 0 && (
          <div className="flex items-center space-x-1.5 pt-1.5">
            {product.available_colors.map((c, idx) => (
              <span
                key={idx}
                className="w-2.5 h-2.5 rounded-full border border-vellora-300"
                style={{ backgroundColor: c.color_hex }}
                title={c.color_name}
              />
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
