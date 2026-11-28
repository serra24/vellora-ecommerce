"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Trash2, ArrowRight, ShieldCheck, Tag } from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import { useUIStore } from "@/store/useUIStore";
import { formatPrice } from "@/lib/utils";

export default function CartPage() {
  const { cart, updateQuantity, removeItem, applyCoupon, removeCoupon, isLoading } = useCartStore();
  const { addToast } = useUIStore();
  const [couponCode, setCouponCode] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    try {
      setCouponLoading(true);
      await applyCoupon(couponCode.trim());
      addToast(`Coupon ${couponCode.toUpperCase()} applied!`);
      setCouponCode("");
    } catch (err: any) {
      addToast(err.message || "Invalid coupon code", "error");
    } finally {
      setCouponLoading(false);
    }
  };

  const handleRemoveCoupon = async () => {
    try {
      await removeCoupon();
      addToast("Coupon removed.");
    } catch (err: any) {
      addToast(err.message, "error");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      {/* Header */}
      <div className="border-b border-vellora-200 pb-6">
        <h1 className="font-serif text-3xl sm:text-4xl text-vellora-900 font-medium">Your Shopping Bag</h1>
        <p className="text-xs text-vellora-500 mt-1">
          {cart?.total_items || 0} item(s) selected for your wardrobe
        </p>
      </div>

      {!cart || cart.items.length === 0 ? (
        <div className="text-center py-24 border border-dashed border-vellora-200 space-y-4">
          <p className="font-serif text-xl text-vellora-800">Your shopping bag is currently empty.</p>
          <p className="text-xs text-vellora-500">Discover our newest tailoring and accessories.</p>
          <div className="pt-2">
            <Link
              href="/shop"
              className="inline-flex items-center text-xs uppercase tracking-luxury text-white bg-vellora-900 px-6 py-3.5 font-semibold hover:bg-vellora-800 transition"
            >
              Explore Collections <ArrowRight className="w-3.5 h-3.5 ml-2" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Cart Items List */}
          <div className="lg:col-span-8 divide-y divide-vellora-200">
            {cart.items.map((item) => (
              <div key={item.id} className="py-6 flex space-x-6">
                {item.variant.image_url ? (
                  <div className="relative w-28 h-36 bg-vellora-100 flex-shrink-0 overflow-hidden">
                    <Image
                      src={item.variant.image_url}
                      alt={item.variant.product_name}
                      fill
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="w-28 h-36 bg-vellora-100 flex-shrink-0 flex items-center justify-center text-xs text-vellora-400">
                    No Image
                  </div>
                )}

                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start">
                      <Link
                        href={`/product/${item.variant.product_slug}`}
                        className="font-serif text-base sm:text-lg text-vellora-900 hover:text-vellora-accent transition"
                      >
                        {item.variant.product_name}
                      </Link>
                      <span className="font-mono text-sm font-semibold text-vellora-900">
                        {formatPrice(item.line_total)}
                      </span>
                    </div>
                    <p className="text-xs text-vellora-500 mt-1">
                      Color: <span className="text-vellora-900">{item.variant.color_name}</span> &bull; Size:{" "}
                      <span className="text-vellora-900">{item.variant.size}</span>
                    </p>
                    <p className="text-[11px] text-vellora-400 font-mono mt-0.5">SKU: {item.variant.sku}</p>
                  </div>

                  <div className="flex items-center justify-between pt-4">
                    {/* Quantity modifier */}
                    <div className="flex items-center border border-vellora-200">
                      <button
                        onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                        className="px-3 py-1 text-xs text-vellora-700 hover:bg-vellora-50"
                      >
                        -
                      </button>
                      <span className="px-3 py-1 text-xs font-mono font-medium text-vellora-900">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="px-3 py-1 text-xs text-vellora-700 hover:bg-vellora-50"
                      >
                        +
                      </button>
                    </div>

                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-xs text-vellora-400 hover:text-red-600 transition flex items-center"
                    >
                      <Trash2 className="w-3.5 h-3.5 mr-1" />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary & Coupon Column */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-vellora-50 p-6 border border-vellora-200 space-y-6">
              <h2 className="font-serif text-lg text-vellora-900 font-medium pb-3 border-b border-vellora-200">
                Order Summary
              </h2>

              {/* Price Breakdown */}
              <div className="space-y-3 text-xs">
                <div className="flex justify-between text-vellora-700">
                  <span>Subtotal</span>
                  <span className="font-mono">{formatPrice(cart.subtotal)}</span>
                </div>
                {parseFloat(cart.discount_amount) > 0 && (
                  <div className="flex justify-between text-emerald-700 font-medium">
                    <span className="flex items-center">
                      <Tag className="w-3 h-3 mr-1" /> Coupon ({cart.coupon_code})
                    </span>
                    <span className="font-mono">-{formatPrice(cart.discount_amount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-vellora-700">
                  <span>Estimated Shipping</span>
                  <span className="font-mono">
                    {parseFloat(cart.shipping_amount) === 0 ? "FREE" : formatPrice(cart.shipping_amount)}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-semibold text-vellora-900 pt-3 border-t border-vellora-200">
                  <span>Total Due</span>
                  <span className="font-mono text-base">{formatPrice(cart.total_amount)}</span>
                </div>
              </div>

              {/* Coupon Form */}
              <div className="pt-2 border-t border-vellora-200">
                {cart.coupon_code ? (
                  <div className="flex items-center justify-between text-xs bg-emerald-50 text-emerald-800 p-2.5 border border-emerald-200">
                    <span>Coupon <strong>{cart.coupon_code}</strong> active</span>
                    <button
                      onClick={handleRemoveCoupon}
                      className="text-emerald-900 underline text-[11px]"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="flex">
                    <input
                      type="text"
                      placeholder="Promo Code (e.g. VELLORA10)"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      className="bg-white border border-vellora-200 text-xs px-3 py-2 text-vellora-900 placeholder-vellora-400 focus:outline-none focus:border-vellora-900 w-full rounded-none uppercase"
                    />
                    <button
                      type="submit"
                      disabled={couponLoading || !couponCode.trim()}
                      className="bg-vellora-900 text-white text-xs uppercase tracking-wider px-4 font-semibold hover:bg-vellora-800 transition disabled:opacity-50"
                    >
                      Apply
                    </button>
                  </form>
                )}
              </div>

              {/* Checkout CTA */}
              <Link
                href="/checkout"
                className="w-full bg-vellora-900 text-white py-4 px-6 text-xs uppercase tracking-luxury font-semibold hover:bg-vellora-800 transition flex items-center justify-center space-x-2 rounded-none"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </Link>

              <div className="flex items-center justify-center text-[11px] text-vellora-500 space-x-1.5 pt-2">
                <ShieldCheck className="w-4 h-4 text-emerald-700" />
                <span>Encrypted 256-bit PCI-compliant checkout</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
