"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Search, ShoppingBag, Heart, User, Menu, X, ArrowRight } from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import { useUIStore } from "@/store/useUIStore";
import { api } from "@/lib/api";
import { formatPrice } from "@/lib/utils";

export default function Navbar() {
  const { cart, toggleCart, fetchCart } = useCartStore();
  const { isMobileMenuOpen, toggleMobileMenu, closeMobileMenu } = useUIStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<{ products: any[]; categories: any[] }>({ products: [], categories: [] });
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  useEffect(() => {
    if (searchQuery.trim().length >= 2) {
      const timer = setTimeout(async () => {
        try {
          const res = await api.getAutocomplete(searchQuery.trim());
          if (res?.data) {
            setSearchResults(res.data);
          }
        } catch {
          // ignore error
        }
      }, 250);
      return () => clearTimeout(timer);
    } else {
      setSearchResults({ products: [], categories: [] });
    }
  }, [searchQuery]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setIsSearchFocused(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-vellora-200">
      {/* Announcement Bar */}
      <div className="bg-vellora-900 text-vellora-100 text-xs tracking-luxury py-2 text-center uppercase font-medium">
        Complimentary express delivery on orders over $200 &bull; Sustainable luxury packaging
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Mobile Menu Button */}
          <button
            onClick={toggleMobileMenu}
            className="md:hidden p-2 text-vellora-900 hover:text-vellora-600 transition"
            aria-label="Toggle Navigation Menu"
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>

          {/* Brand Logo */}
          <div className="flex-shrink-0">
            <Link href="/" className="font-serif text-2xl sm:text-3xl tracking-widest text-vellora-900 font-semibold">
              VELLORA
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex space-x-8 text-xs tracking-luxury uppercase font-medium text-vellora-800">
            <Link href="/shop" className="hover:text-vellora-accent transition pb-1">All Collections</Link>
            <Link href="/category/womens-fashion" className="hover:text-vellora-accent transition pb-1">Women</Link>
            <Link href="/category/mens-fashion" className="hover:text-vellora-accent transition pb-1">Men</Link>
            <Link href="/category/shoes" className="hover:text-vellora-accent transition pb-1">Shoes</Link>
            <Link href="/category/accessories" className="hover:text-vellora-accent transition pb-1">Accessories</Link>
            <Link href="/about" className="hover:text-vellora-accent transition pb-1 text-vellora-500">Maison</Link>
          </nav>

          {/* Right Action Icons & Search */}
          <div className="flex items-center space-x-4 sm:space-x-6">
            {/* Search Typeahead */}
            <div className="relative hidden lg:block w-64" ref={searchContainerRef}>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search silhouettes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setIsSearchFocused(true)}
                  className="w-full bg-vellora-50 border border-vellora-200 text-xs py-2 pl-9 pr-4 rounded-none focus:outline-none focus:border-vellora-900 transition"
                />
                <Search className="w-4 h-4 text-vellora-500 absolute left-3 top-2.5" />
              </div>

              {/* Autocomplete Dropdown */}
              {isSearchFocused && (searchResults.products.length > 0 || searchResults.categories.length > 0) && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-vellora-200 shadow-xl rounded-none p-4 z-50">
                  {searchResults.categories.length > 0 && (
                    <div className="mb-3">
                      <span className="text-[10px] tracking-wider uppercase text-vellora-400 font-semibold block mb-1">Categories</span>
                      <div className="space-y-1">
                        {searchResults.categories.map((c) => (
                          <Link
                            key={c.slug}
                            href={`/category/${c.slug}`}
                            onClick={() => setIsSearchFocused(false)}
                            className="block text-xs text-vellora-800 hover:text-vellora-accent py-1"
                          >
                            {c.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {searchResults.products.length > 0 && (
                    <div>
                      <span className="text-[10px] tracking-wider uppercase text-vellora-400 font-semibold block mb-1">Products</span>
                      <div className="space-y-2">
                        {searchResults.products.map((p) => (
                          <Link
                            key={p.slug}
                            href={`/product/${p.slug}`}
                            onClick={() => setIsSearchFocused(false)}
                            className="flex items-center justify-between text-xs text-vellora-900 hover:text-vellora-accent py-1"
                          >
                            <span className="truncate pr-2">{p.name}</span>
                            <span className="text-vellora-500 font-mono">{formatPrice(p.base_price)}</span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Account Link */}
            <Link href="/account" className="text-vellora-800 hover:text-vellora-accent transition p-1" title="Account">
              <User className="w-5 h-5" />
            </Link>

            {/* Wishlist Link */}
            <Link href="/wishlist" className="text-vellora-800 hover:text-vellora-accent transition p-1 hidden sm:block" title="Wishlist">
              <Heart className="w-5 h-5" />
            </Link>

            {/* Cart Trigger */}
            <button
              onClick={toggleCart}
              className="text-vellora-900 hover:text-vellora-accent transition p-1 relative"
              title="Shopping Bag"
              aria-label="Shopping Bag"
            >
              <ShoppingBag className="w-5 h-5" />
              {cart && cart.total_items > 0 && (
                <span className="absolute -top-1 -right-1 bg-vellora-900 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                  {cart.total_items}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-vellora-200 bg-white px-6 py-6 space-y-4">
          <Link href="/shop" onClick={closeMobileMenu} className="block text-sm uppercase tracking-wider text-vellora-900 font-medium">All Collections</Link>
          <Link href="/category/womens-fashion" onClick={closeMobileMenu} className="block text-sm uppercase tracking-wider text-vellora-800">Women</Link>
          <Link href="/category/mens-fashion" onClick={closeMobileMenu} className="block text-sm uppercase tracking-wider text-vellora-800">Men</Link>
          <Link href="/category/shoes" onClick={closeMobileMenu} className="block text-sm uppercase tracking-wider text-vellora-800">Shoes</Link>
          <Link href="/category/accessories" onClick={closeMobileMenu} className="block text-sm uppercase tracking-wider text-vellora-800">Accessories</Link>
          <Link href="/about" onClick={closeMobileMenu} className="block text-sm uppercase tracking-wider text-vellora-500">Maison & Craftsmanship</Link>
        </div>
      )}
    </header>
  );
}
