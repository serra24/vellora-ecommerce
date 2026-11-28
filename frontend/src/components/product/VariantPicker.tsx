"use client";

import React, { useState } from "react";
import { ProductVariant } from "@/types";
import { useCartStore } from "@/store/useCartStore";
import { useUIStore } from "@/store/useUIStore";
import { formatPrice } from "@/lib/utils";
import { ShoppingBag, Check } from "lucide-react";

interface VariantPickerProps {
  variants: ProductVariant[];
  basePrice: string;
}

export default function VariantPicker({ variants, basePrice }: VariantPickerProps) {
  const { addItem, isLoading } = useCartStore();
  const { addToast } = useUIStore();

  // Extract unique colors and sizes
  const colors = Array.from(new Set(variants.map((v) => v.color_name))).map((colorName) => {
    const match = variants.find((v) => v.color_name === colorName);
    return { name: colorName, hex: match?.color_hex || "#000" };
  });

  const [selectedColor, setSelectedColor] = useState<string>(colors[0]?.name || "");

  // Available sizes for currently selected color
  const availableSizes = variants
    .filter((v) => v.color_name === selectedColor)
    .map((v) => v.size);

  const [selectedSize, setSelectedSize] = useState<string>(availableSizes[0] || "");

  // Find exact active variant
  const activeVariant = variants.find(
    (v) => v.color_name === selectedColor && v.size === selectedSize
  );

  const isOutOfStock = !activeVariant || activeVariant.stock_quantity <= 0;

  const handleAddToCart = async () => {
    if (!activeVariant) return;
    try {
      await addItem(activeVariant.id, 1);
      addToast(`Added ${activeVariant.size} - ${activeVariant.color_name} to bag.`);
    } catch (err: any) {
      addToast(err.message || "Failed to add to bag", "error");
    }
  };

  return (
    <div className="space-y-6 pt-4 border-t border-vellora-200">
      {/* Price display with variant modifier */}
      <div>
        <span className="text-xl sm:text-2xl font-mono font-medium text-vellora-900">
          {formatPrice(activeVariant ? activeVariant.final_price : basePrice)}
        </span>
      </div>

      {/* Color Selection */}
      <div className="space-y-2">
        <div className="flex justify-between text-xs">
          <span className="uppercase tracking-wider font-semibold text-vellora-900">Color</span>
          <span className="text-vellora-600">{selectedColor}</span>
        </div>
        <div className="flex items-center space-x-3">
          {colors.map((c) => (
            <button
              key={c.name}
              onClick={() => {
                setSelectedColor(c.name);
                const newSizes = variants.filter((v) => v.color_name === c.name).map((v) => v.size);
                if (!newSizes.includes(selectedSize)) {
                  setSelectedSize(newSizes[0] || "");
                }
              }}
              className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition ${
                selectedColor === c.name ? "border-vellora-900 scale-110" : "border-vellora-200 hover:border-vellora-400"
              }`}
              style={{ backgroundColor: c.hex }}
              title={c.name}
              aria-label={`Select color ${c.name}`}
            >
              {selectedColor === c.name && (
                <Check className={`w-3.5 h-3.5 ${c.hex.toLowerCase() === "#ffffff" ? "text-black" : "text-white"}`} />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Size Selection */}
      <div className="space-y-2">
        <div className="flex justify-between text-xs">
          <span className="uppercase tracking-wider font-semibold text-vellora-900">Select Size</span>
          <span className="text-vellora-500 underline text-[11px] cursor-pointer">Size Guide</span>
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
          {variants
            .filter((v) => v.color_name === selectedColor)
            .map((v) => {
              const isSelected = selectedSize === v.size;
              const hasStock = v.stock_quantity > 0;
              return (
                <button
                  key={v.id}
                  disabled={!hasStock}
                  onClick={() => setSelectedSize(v.size)}
                  className={`py-2 text-xs uppercase tracking-wider font-medium border text-center transition ${
                    isSelected
                      ? "border-vellora-900 bg-vellora-900 text-white"
                      : hasStock
                      ? "border-vellora-200 text-vellora-800 hover:border-vellora-900"
                      : "border-vellora-100 text-vellora-300 line-through cursor-not-allowed"
                  }`}
                >
                  {v.size}
                </button>
              );
            })}
        </div>
      </div>

      {/* Stock status indicator */}
      <div className="text-xs">
        {isOutOfStock ? (
          <span className="text-red-600 font-medium">Currently Sold Out</span>
        ) : activeVariant && activeVariant.stock_quantity <= 5 ? (
          <span className="text-amber-700 font-medium">
            Low Stock: Only {activeVariant.stock_quantity} left in atelier
          </span>
        ) : (
          <span className="text-emerald-700 font-medium flex items-center">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mr-1.5" />
            In Stock & Ready for Dispatch
          </span>
        )}
      </div>

      {/* Add To Bag CTA */}
      <button
        onClick={handleAddToCart}
        disabled={isOutOfStock || isLoading}
        className={`w-full py-4 px-6 text-xs uppercase tracking-luxury font-semibold flex items-center justify-center space-x-2 rounded-none transition ${
          isOutOfStock
            ? "bg-vellora-200 text-vellora-400 cursor-not-allowed"
            : "bg-vellora-900 text-white hover:bg-vellora-800"
        }`}
      >
        <ShoppingBag className="w-4 h-4 mr-1" />
        <span>{isLoading ? "Adding..." : isOutOfStock ? "Out of Stock" : "Add to Bag"}</span>
      </button>
    </div>
  );
}
