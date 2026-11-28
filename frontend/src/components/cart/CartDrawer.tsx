"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { X, Trash2, ArrowRight } from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import { formatPrice } from "@/lib/utils";

export default function CartDrawer() {
  const { cart, isOpen, closeCart, updateQuantity, removeItem, isLoading } = useCartStore();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
        onClick={closeCart}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col">
          {/* Header */}
          <div className="px-6 py-6 border-b border-vellora-200 flex items-center justify-between">
            <div>
              <h2 className="font-serif text-lg tracking-wider text-vellora-900 font-semibold">Shopping Bag</h2>
              <p className="text-xs text-vellora-500 mt-0.5">{cart?.total_items || 0} item(s)</p>
            </div>
            <button
              onClick={closeCart}
              className="p-1 text-vellora-400 hover:text-vellora-900 transition"
              aria-label="Close cart"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Free Shipping Progress */}
          <div className="bg-vellora-50 px-6 py-3 border-b border-vellora-100">
            {parseFloat(cart?.subtotal || "0") >= 200 ? (
              <p className="text-xs text-emerald-700 font-medium tracking-wide">
                ✓ You qualify for complimentary express shipping.
              </p>
            ) : (
              <div>
                <p className="text-xs text-vellora-700">
                  Add <span className="font-semibold text-vellora-900">{formatPrice(200 - parseFloat(cart?.subtotal || "0"))}</span> more for complimentary shipping.
                </p>
                <div className="w-full bg-vellora-200 h-1 mt-2 rounded-full overflow-hidden">
                  <div
                    className="bg-vellora-900 h-full transition-all duration-300"
                    style={{ width: `${Math.min(100, (parseFloat(cart?.subtotal || "0") / 200) * 100)}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-vellora-100">
            {!cart || cart.items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-16 space-y-4">
                <p className="text-sm text-vellora-500">Your shopping bag is currently empty.</p>
                <button
                  onClick={closeCart}
                  className="inline-flex items-center text-xs uppercase tracking-luxury text-vellora-900 font-semibold underline underline-offset-4"
                >
                  Explore Collections <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </button>
              </div>
            ) : (
              cart.items.map((item) => (
                <div key={item.id} className="py-4 flex space-x-4">
                  {item.variant.image_url ? (
                    <div className="relative w-20 h-24 bg-vellora-100 flex-shrink-0 overflow-hidden">
                      <Image
                        src={item.variant.image_url}
                        alt={item.variant.product_name}
                        fill
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="w-20 h-24 bg-vellora-100 flex-shrink-0 flex items-center justify-center text-xs text-vellora-400">
                      No Image
                    </div>
                  )}

                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start">
                        <h4 className="text-xs font-semibold text-vellora-900 leading-snug">
                          {item.variant.product_name}
                        </h4>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="text-vellora-400 hover:text-red-500 transition ml-2"
                          title="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-[11px] text-vellora-500 mt-1">
                        {item.variant.color_name} &bull; Size {item.variant.size}
                      </p>
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center border border-vellora-200">
                        <button
                          onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                          className="px-2 py-0.5 text-xs text-vellora-700 hover:bg-vellora-50"
                        >
                          -
                        </button>
                        <span className="px-2 py-0.5 text-xs font-mono text-vellora-900">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="px-2 py-0.5 text-xs text-vellora-700 hover:bg-vellora-50"
                        >
                          +
                        </button>
                      </div>

                      <span className="text-xs font-mono font-medium text-vellora-900">
                        {formatPrice(item.line_total)}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer & Checkout */}
          {cart && cart.items.length > 0 && (
            <div className="border-t border-vellora-200 px-6 py-6 bg-vellora-50 space-y-4">
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-vellora-600">
                  <span>Subtotal</span>
                  <span className="font-mono">{formatPrice(cart.subtotal)}</span>
                </div>
                {parseFloat(cart.discount_amount) > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount ({cart.coupon_code})</span>
                    <span className="font-mono">-{formatPrice(cart.discount_amount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-vellora-600">
                  <span>Estimated Shipping</span>
                  <span className="font-mono">
                    {parseFloat(cart.shipping_amount) === 0 ? "FREE" : formatPrice(cart.shipping_amount)}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-semibold text-vellora-900 pt-2 border-t border-vellora-200">
                  <span>Total</span>
                  <span className="font-mono">{formatPrice(cart.total_amount)}</span>
                </div>
              </div>

              <div className="space-y-2">
                <Link
                  href="/checkout"
                  onClick={closeCart}
                  className="w-full bg-vellora-900 text-white py-3.5 px-4 text-xs uppercase tracking-luxury font-semibold hover:bg-vellora-800 transition flex items-center justify-center space-x-2 rounded-none"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/cart"
                  onClick={closeCart}
                  className="w-full block text-center py-2 text-xs uppercase tracking-luxury text-vellora-600 hover:text-vellora-900 transition font-medium"
                >
                  View Full Bag
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
