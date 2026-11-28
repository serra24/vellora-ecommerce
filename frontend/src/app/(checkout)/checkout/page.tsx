"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ShieldCheck, Truck, CreditCard, Lock, ArrowLeft } from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import { useUIStore } from "@/store/useUIStore";
import { formatPrice } from "@/lib/utils";

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, fetchCart } = useCartStore();
  const { addToast } = useUIStore();

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    streetLine1: "",
    streetLine2: "",
    city: "",
    state: "",
    postalCode: "",
    country: "United States",
    shippingMethod: "Standard Delivery",
    paymentMethod: "STRIPE",
    notes: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cart || cart.items.length === 0) {
      addToast("Your shopping cart is empty.", "error");
      return;
    }

    try {
      setIsSubmitting(true);
      const token = typeof window !== "undefined" ? localStorage.getItem("vellora_access_token") : null;
      const sessionId = typeof window !== "undefined" ? localStorage.getItem("vellora_session_id") : null;

      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;
      if (sessionId) headers["X-Session-ID"] = sessionId;

      const res = await fetch("http://127.0.0.1:8000/api/v1/checkout/", {
        method: "POST",
        headers,
        body: JSON.stringify({
          full_name: formData.fullName,
          email: formData.email,
          phone: formData.phone,
          street_line_1: formData.streetLine1,
          street_line_2: formData.streetLine2,
          city: formData.city,
          state: formData.state,
          postal_code: formData.postalCode,
          country: formData.country,
          shipping_method: formData.shippingMethod,
          payment_method: formData.paymentMethod,
          notes: formData.notes,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error?.message || "Checkout failed. Please verify your details.");
      }

      await fetchCart();
      addToast("Order placed successfully! Thank you.", "success");
      router.push(`/order-confirmation/${data.data.order_number}`);
    } catch (err: any) {
      addToast(err.message, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!cart || cart.items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="font-serif text-2xl text-vellora-900">Your shopping bag is empty</h1>
        <p className="text-xs text-vellora-500">Please add items to your cart before proceeding to checkout.</p>
        <Link
          href="/shop"
          className="inline-block bg-vellora-900 text-white px-6 py-3 text-xs uppercase tracking-luxury font-semibold"
        >
          Explore Collections
        </Link>
      </div>
    );
  }

  const shippingCost = formData.shippingMethod === "Express Courier" ? 25 : parseFloat(cart.shipping_amount);
  const totalAmount = parseFloat(cart.subtotal) - parseFloat(cart.discount_amount) + shippingCost;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <Link
        href="/cart"
        className="inline-flex items-center text-xs text-vellora-500 hover:text-vellora-900 transition"
      >
        <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Return to shopping bag
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Checkout Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-8">
          {/* Customer Details */}
          <div className="space-y-4">
            <h2 className="font-serif text-xl text-vellora-900 border-b border-vellora-200 pb-2">
              1. Contact & Shipping Address
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="sm:col-span-2">
                <label className="block text-vellora-700 font-medium mb-1">Full Name *</label>
                <input
                  type="text"
                  name="fullName"
                  required
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder="e.g. Eleanor Vance"
                  className="w-full bg-vellora-50 border border-vellora-200 px-3 py-2.5 text-xs text-vellora-900 focus:outline-none focus:border-vellora-900"
                />
              </div>

              <div>
                <label className="block text-vellora-700 font-medium mb-1">Email Address *</label>
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="eleanor@example.com"
                  className="w-full bg-vellora-50 border border-vellora-200 px-3 py-2.5 text-xs text-vellora-900 focus:outline-none focus:border-vellora-900"
                />
              </div>

              <div>
                <label className="block text-vellora-700 font-medium mb-1">Phone Number *</label>
                <input
                  type="tel"
                  name="phone"
                  required
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+1 (555) 000-0000"
                  className="w-full bg-vellora-50 border border-vellora-200 px-3 py-2.5 text-xs text-vellora-900 focus:outline-none focus:border-vellora-900"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-vellora-700 font-medium mb-1">Street Address *</label>
                <input
                  type="text"
                  name="streetLine1"
                  required
                  value={formData.streetLine1}
                  onChange={handleChange}
                  placeholder="742 Evergreen Terrace"
                  className="w-full bg-vellora-50 border border-vellora-200 px-3 py-2.5 text-xs text-vellora-900 focus:outline-none focus:border-vellora-900"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-vellora-700 font-medium mb-1">Apartment, Suite, Unit (Optional)</label>
                <input
                  type="text"
                  name="streetLine2"
                  value={formData.streetLine2}
                  onChange={handleChange}
                  placeholder="Apt 4B"
                  className="w-full bg-vellora-50 border border-vellora-200 px-3 py-2.5 text-xs text-vellora-900 focus:outline-none focus:border-vellora-900"
                />
              </div>

              <div>
                <label className="block text-vellora-700 font-medium mb-1">City *</label>
                <input
                  type="text"
                  name="city"
                  required
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="New York"
                  className="w-full bg-vellora-50 border border-vellora-200 px-3 py-2.5 text-xs text-vellora-900 focus:outline-none focus:border-vellora-900"
                />
              </div>

              <div>
                <label className="block text-vellora-700 font-medium mb-1">State / Province *</label>
                <input
                  type="text"
                  name="state"
                  required
                  value={formData.state}
                  onChange={handleChange}
                  placeholder="NY"
                  className="w-full bg-vellora-50 border border-vellora-200 px-3 py-2.5 text-xs text-vellora-900 focus:outline-none focus:border-vellora-900"
                />
              </div>

              <div>
                <label className="block text-vellora-700 font-medium mb-1">Postal Code *</label>
                <input
                  type="text"
                  name="postalCode"
                  required
                  value={formData.postalCode}
                  onChange={handleChange}
                  placeholder="10001"
                  className="w-full bg-vellora-50 border border-vellora-200 px-3 py-2.5 text-xs text-vellora-900 focus:outline-none focus:border-vellora-900"
                />
              </div>

              <div>
                <label className="block text-vellora-700 font-medium mb-1">Country *</label>
                <input
                  type="text"
                  name="country"
                  required
                  value={formData.country}
                  onChange={handleChange}
                  className="w-full bg-vellora-50 border border-vellora-200 px-3 py-2.5 text-xs text-vellora-900 focus:outline-none focus:border-vellora-900"
                />
              </div>
            </div>
          </div>

          {/* Delivery Method */}
          <div className="space-y-3">
            <h2 className="font-serif text-xl text-vellora-900 border-b border-vellora-200 pb-2">
              2. Delivery Method
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <label
                className={`p-4 border cursor-pointer transition flex justify-between items-center ${
                  formData.shippingMethod === "Standard Delivery"
                    ? "border-vellora-900 bg-vellora-50"
                    : "border-vellora-200 hover:border-vellora-400"
                }`}
              >
                <div className="space-y-0.5">
                  <div className="flex items-center space-x-2">
                    <input
                      type="radio"
                      name="shippingMethod"
                      value="Standard Delivery"
                      checked={formData.shippingMethod === "Standard Delivery"}
                      onChange={handleChange}
                    />
                    <span className="font-semibold text-vellora-900">Standard Delivery</span>
                  </div>
                  <p className="text-[11px] text-vellora-500 pl-5">3–5 business days</p>
                </div>
                <span className="font-mono font-medium text-vellora-900">
                  {parseFloat(cart.shipping_amount) === 0 ? "FREE" : "$15.00"}
                </span>
              </label>

              <label
                className={`p-4 border cursor-pointer transition flex justify-between items-center ${
                  formData.shippingMethod === "Express Courier"
                    ? "border-vellora-900 bg-vellora-50"
                    : "border-vellora-200 hover:border-vellora-400"
                }`}
              >
                <div className="space-y-0.5">
                  <div className="flex items-center space-x-2">
                    <input
                      type="radio"
                      name="shippingMethod"
                      value="Express Courier"
                      checked={formData.shippingMethod === "Express Courier"}
                      onChange={handleChange}
                    />
                    <span className="font-semibold text-vellora-900">Express Courier</span>
                  </div>
                  <p className="text-[11px] text-vellora-500 pl-5">1–2 business days</p>
                </div>
                <span className="font-mono font-medium text-vellora-900">$25.00</span>
              </label>
            </div>
          </div>

          {/* Payment Method */}
          <div className="space-y-3">
            <h2 className="font-serif text-xl text-vellora-900 border-b border-vellora-200 pb-2">
              3. Payment Selection
            </h2>
            <div className="space-y-3 text-xs">
              <label
                className={`p-4 border block cursor-pointer transition ${
                  formData.paymentMethod === "STRIPE"
                    ? "border-vellora-900 bg-vellora-50"
                    : "border-vellora-200 hover:border-vellora-400"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="STRIPE"
                      checked={formData.paymentMethod === "STRIPE"}
                      onChange={handleChange}
                    />
                    <span className="font-semibold text-vellora-900">Credit / Debit Card (Stripe Verified)</span>
                  </div>
                  <CreditCard className="w-4 h-4 text-vellora-700" />
                </div>
                <p className="text-[11px] text-vellora-500 mt-2 pl-5">
                  Safe & encrypted 256-bit payment gateway. Major cards accepted.
                </p>
              </label>

              <label
                className={`p-4 border block cursor-pointer transition ${
                  formData.paymentMethod === "COD"
                    ? "border-vellora-900 bg-vellora-50"
                    : "border-vellora-200 hover:border-vellora-400"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="COD"
                      checked={formData.paymentMethod === "COD"}
                      onChange={handleChange}
                    />
                    <span className="font-semibold text-vellora-900">Cash on Delivery</span>
                  </div>
                  <Truck className="w-4 h-4 text-vellora-700" />
                </div>
                <p className="text-[11px] text-vellora-500 mt-2 pl-5">
                  Pay with cash upon package handoff at your doorstep.
                </p>
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-vellora-900 text-white py-4 px-6 text-xs uppercase tracking-luxury font-semibold hover:bg-vellora-800 transition flex items-center justify-center space-x-2 disabled:opacity-50"
          >
            <Lock className="w-4 h-4" />
            <span>{isSubmitting ? "Processing Order..." : `Place Order — ${formatPrice(totalAmount)}`}</span>
          </button>
        </form>

        {/* Order Items Review Sidebar */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-vellora-50 p-6 border border-vellora-200 space-y-6">
            <h3 className="font-serif text-lg text-vellora-900 font-medium pb-2 border-b border-vellora-200">
              Order Summary ({cart.total_items} items)
            </h3>

            <div className="max-h-80 overflow-y-auto divide-y divide-vellora-200 pr-1">
              {cart.items.map((item) => (
                <div key={item.id} className="py-3 flex space-x-3 text-xs">
                  {item.variant.image_url && (
                    <div className="relative w-14 h-18 bg-vellora-200 flex-shrink-0 overflow-hidden">
                      <Image
                        src={item.variant.image_url}
                        alt={item.variant.product_name}
                        fill
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-vellora-900 truncate">{item.variant.product_name}</h4>
                    <p className="text-[11px] text-vellora-500">
                      {item.variant.color_name} &bull; Size {item.variant.size}
                    </p>
                    <p className="text-[11px] text-vellora-500 mt-0.5">Qty: {item.quantity}</p>
                  </div>
                  <span className="font-mono text-xs font-semibold text-vellora-900">
                    {formatPrice(item.line_total)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2 pt-4 border-t border-vellora-200 text-xs">
              <div className="flex justify-between text-vellora-600">
                <span>Subtotal</span>
                <span className="font-mono">{formatPrice(cart.subtotal)}</span>
              </div>
              {parseFloat(cart.discount_amount) > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>Discount ({cart.coupon_code})</span>
                  <span className="font-mono">-{formatPrice(cart.discount_amount)}</span>
                </div>
              )}
              <div className="flex justify-between text-vellora-600">
                <span>Shipping ({formData.shippingMethod})</span>
                <span className="font-mono">{shippingCost === 0 ? "FREE" : formatPrice(shippingCost)}</span>
              </div>
              <div className="flex justify-between text-sm font-semibold text-vellora-900 pt-3 border-t border-vellora-200">
                <span>Total Amount</span>
                <span className="font-mono text-base">{formatPrice(totalAmount)}</span>
              </div>
            </div>

            <div className="flex items-center space-x-2 text-[11px] text-vellora-500 pt-2 border-t border-vellora-200">
              <ShieldCheck className="w-4 h-4 text-emerald-700 flex-shrink-0" />
              <span>Full buyer protection guarantee with guaranteed authenticity.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
