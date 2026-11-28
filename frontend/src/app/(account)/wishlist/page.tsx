"use client";

import React from "react";
import Link from "next/link";
import { Heart, ArrowRight } from "lucide-react";

export default function WishlistPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="border-b border-vellora-200 pb-6">
        <span className="text-xs uppercase tracking-luxury text-vellora-400 font-semibold">Saved Pieces</span>
        <h1 className="font-serif text-3xl sm:text-4xl text-vellora-900 font-medium">Your Wishlist</h1>
        <p className="text-xs text-vellora-500 mt-1">Curate your personal seasonal lookbook for upcoming acquisitions.</p>
      </div>

      <div className="text-center py-24 border border-dashed border-vellora-200 space-y-4">
        <Heart className="w-10 h-10 text-vellora-300 mx-auto" />
        <p className="font-serif text-lg text-vellora-800">Your wishlist is currently empty.</p>
        <p className="text-xs text-vellora-500">Save pieces as you browse to keep track of items you love.</p>
        <div className="pt-2">
          <Link
            href="/shop"
            className="inline-flex items-center text-xs uppercase tracking-luxury text-white bg-vellora-900 px-6 py-3.5 font-semibold hover:bg-vellora-800 transition"
          >
            Explore Collections <ArrowRight className="w-3.5 h-3.5 ml-2" />
          </Link>
        </div>
      </div>
    </div>
  );
}
