"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { User, Package, Heart, MapPin, LogOut } from "lucide-react";
import { UserProfile } from "@/types";

export default function AccountPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("vellora_access_token");
    if (!token) {
      router.push("/login");
      return;
    }

    fetch("http://127.0.0.1:8000/api/v1/users/me/", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        if (data?.data) {
          setUser(data.data);
        } else {
          router.push("/login");
        }
      })
      .catch(() => router.push("/login"))
      .finally(() => setLoading(false));
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem("vellora_access_token");
    localStorage.removeItem("vellora_refresh_token");
    router.push("/");
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center text-xs text-vellora-400">
        Loading account details...
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="border-b border-vellora-200 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-luxury text-vellora-400 font-semibold">Client Profile</span>
          <h1 className="font-serif text-3xl sm:text-4xl text-vellora-900 font-medium">
            Bonjour, {user?.first_name || "Client"}
          </h1>
          <p className="text-xs text-vellora-500 mt-0.5">{user?.email}</p>
        </div>
        <button
          onClick={handleLogout}
          className="inline-flex items-center text-xs text-vellora-600 hover:text-red-600 transition"
        >
          <LogOut className="w-3.5 h-3.5 mr-1" /> Sign Out
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <Link
          href="/account/orders"
          className="bg-vellora-50 p-6 border border-vellora-200 hover:border-vellora-900 transition space-y-3 group"
        >
          <Package className="w-6 h-6 text-vellora-800 group-hover:text-vellora-accent transition" />
          <h3 className="font-serif text-lg text-vellora-900">Order History</h3>
          <p className="text-xs text-vellora-500">Track shipments, review past invoices, and delivery states.</p>
        </Link>

        <Link
          href="/wishlist"
          className="bg-vellora-50 p-6 border border-vellora-200 hover:border-vellora-900 transition space-y-3 group"
        >
          <Heart className="w-6 h-6 text-vellora-800 group-hover:text-vellora-accent transition" />
          <h3 className="font-serif text-lg text-vellora-900">Wishlist</h3>
          <p className="text-xs text-vellora-500">View saved silhouettes and move favorites directly to your bag.</p>
        </Link>

        <div className="bg-vellora-50 p-6 border border-vellora-200 space-y-3">
          <MapPin className="w-6 h-6 text-vellora-800" />
          <h3 className="font-serif text-lg text-vellora-900">Atelier Concierge</h3>
          <p className="text-xs text-vellora-500">Need personal styling or alterations? Contact your concierge anytime.</p>
        </div>
      </div>
    </div>
  );
}
