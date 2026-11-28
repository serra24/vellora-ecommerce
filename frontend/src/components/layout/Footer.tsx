import React from "react";
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-vellora-900 text-vellora-200 pt-16 pb-12 border-t border-vellora-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          {/* Brand Intro */}
          <div className="space-y-4">
            <span className="font-serif text-2xl tracking-widest text-white font-semibold">VELLORA</span>
            <p className="text-xs text-vellora-400 leading-relaxed max-w-xs">
              Architectural luxury, pure Italian wools, and French silks designed for timeless sartorial expression.
            </p>
          </div>

          {/* Collections */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-luxury text-white mb-4">Collections</h4>
            <ul className="space-y-2 text-xs text-vellora-400">
              <li><Link href="/category/womens-fashion" className="hover:text-white transition">Women&apos;s Ready-to-Wear</Link></li>
              <li><Link href="/category/mens-fashion" className="hover:text-white transition">Men&apos;s Tailoring</Link></li>
              <li><Link href="/category/shoes" className="hover:text-white transition">Tuscan Leather Shoes</Link></li>
              <li><Link href="/category/accessories" className="hover:text-white transition">Vachetta Handbags</Link></li>
              <li><Link href="/shop" className="hover:text-white transition">Seasonal Lookbook</Link></li>
            </ul>
          </div>

          {/* Client Care */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-luxury text-white mb-4">Client Care</h4>
            <ul className="space-y-2 text-xs text-vellora-400">
              <li><Link href="/shipping-returns" className="hover:text-white transition">Shipping & Returns</Link></li>
              <li><Link href="/faq" className="hover:text-white transition">Frequently Asked Questions</Link></li>
              <li><Link href="/contact" className="hover:text-white transition">Contact Concierge</Link></li>
              <li><Link href="/privacy-policy" className="hover:text-white transition">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-white transition">Terms of Service</Link></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-luxury text-white">The Vellora Journal</h4>
            <p className="text-xs text-vellora-400 leading-relaxed">
              Subscribe for private invitations to seasonal collections and bespoke trunk shows.
            </p>
            <div className="flex">
              <input
                type="email"
                placeholder="Enter your email"
                className="bg-vellora-800 border border-vellora-700 text-xs px-3 py-2 text-white placeholder-vellora-500 focus:outline-none focus:border-white w-full rounded-none"
              />
              <button className="bg-white text-vellora-900 text-xs uppercase tracking-wider px-4 font-semibold hover:bg-vellora-200 transition">
                Join
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Line */}
        <div className="border-t border-vellora-800 pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-vellora-500">
          <p>&copy; {new Date().getFullYear()} VELLORA Maison. All rights reserved.</p>
          <div className="flex space-x-6 mt-4 sm:mt-0">
            <span>Paris</span>
            <span>&bull;</span>
            <span>Milan</span>
            <span>&bull;</span>
            <span>New York</span>
            <span>&bull;</span>
            <span>Tokyo</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
