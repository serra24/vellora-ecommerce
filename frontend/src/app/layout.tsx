import type { Metadata } from "next";
import "@/styles/globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import CartDrawer from "@/components/cart/CartDrawer";

export const metadata: Metadata = {
  title: "Vellora — Modern Luxury Fashion & Tailoring",
  description: "Discover curated ready-to-wear, Italian wool tailoring, French silk slips, and handcrafted leather footwear at Vellora.",
  keywords: ["luxury fashion", "womens fashion", "mens tailoring", "cashmere trench", "italian leather"],
  openGraph: {
    title: "Vellora — Modern Luxury Fashion",
    description: "Curated ready-to-wear and artisanal luxury fashion.",
    type: "website",
    locale: "en_US",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col font-sans selection:bg-vellora-200 selection:text-vellora-900">
        <Navbar />
        <main className="flex-1">{children}</main>
        <CartDrawer />
        <Footer />
      </body>
    </html>
  );
}
