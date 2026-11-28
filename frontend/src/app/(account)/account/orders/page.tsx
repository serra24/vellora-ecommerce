"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { formatPrice } from "@/lib/utils";
import { Package, ArrowLeft, ArrowRight } from "lucide-react";

export default function MyOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("vellora_access_token");
    if (!token) return;

    fetch("http://127.0.0.1:8000/api/v1/orders/", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        if (data?.results) {
          setOrders(data.results);
        } else if (Array.isArray(data)) {
          setOrders(data);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <Link
        href="/account"
        className="inline-flex items-center text-xs text-vellora-500 hover:text-vellora-900 transition"
      >
        <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Return to Account
      </Link>

      <div className="border-b border-vellora-200 pb-4">
        <h1 className="font-serif text-3xl text-vellora-900 font-medium">Order History</h1>
        <p className="text-xs text-vellora-500 mt-1">Review the status of your past and current acquisitions.</p>
      </div>

      {loading ? (
        <div className="text-center py-16 text-xs text-vellora-400">Loading orders...</div>
      ) : orders.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-vellora-200 space-y-3">
          <Package className="w-8 h-8 text-vellora-400 mx-auto" />
          <p className="font-serif text-lg text-vellora-800">You have no order history yet.</p>
          <Link
            href="/shop"
            className="inline-block text-xs uppercase tracking-luxury text-vellora-900 font-semibold underline"
          >
            Explore Collections
          </Link>
        </div>
      ) : (
        <div className="divide-y divide-vellora-200 border border-vellora-200 bg-vellora-50">
          {orders.map((ord) => (
            <div key={ord.id} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
              <div className="space-y-1">
                <span className="font-mono font-semibold text-vellora-900 block text-sm">
                  #{ord.order_number}
                </span>
                <p className="text-vellora-500">
                  {new Date(ord.created_at).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}{" "}
                  &bull; {ord.total_items} item(s)
                </p>
              </div>

              <div className="flex items-center space-x-6">
                <span className="px-2.5 py-1 text-[11px] uppercase tracking-wider font-semibold rounded-none bg-emerald-100 text-emerald-800">
                  {ord.status}
                </span>
                <span className="font-mono font-semibold text-vellora-900 text-sm">
                  {formatPrice(ord.total_amount)}
                </span>
                <Link
                  href={`/order-confirmation/${ord.order_number}`}
                  className="text-vellora-900 hover:text-vellora-accent font-semibold flex items-center"
                >
                  View Details <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
