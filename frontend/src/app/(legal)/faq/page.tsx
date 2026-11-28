import React from "react";

export default function FAQPage() {
  const faqs = [
    {
      q: "Where are Vellora garments manufactured?",
      a: "Our tailoring is handcrafted in Porto, Portugal and Florence, Italy. Our virgin wools are spun in Biella, and our 22-momme silk slips are constructed in Paris ateliers.",
    },
    {
      q: "What is your complimentary shipping policy?",
      a: "All domestic and international orders over $200 receive complimentary express courier shipping with signature confirmation. Standard orders under $200 ship for a flat $15 rate.",
    },
    {
      q: "How do I process a return or size exchange?",
      a: "We offer 30-day effortless returns. Items must be unworn with all security tags intact in original garment bags. Initiate a return by contacting concierge@vellora-fashion.com to receive a prepaid courier label.",
    },
    {
      q: "How can I determine my size?",
      a: "Vellora pieces are tailored in European standard sizing (38R, 40R, 42R for men; XS through XL for women). Please refer to the detailed garment dimension tables on each product page or contact our stylist for personal guidance.",
    },
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10">
      <div className="text-center space-y-2">
        <span className="text-xs uppercase tracking-luxury text-vellora-400 font-semibold">Assistance</span>
        <h1 className="font-serif text-3xl sm:text-4xl text-vellora-900 font-medium">Frequently Asked Questions</h1>
      </div>

      <div className="divide-y divide-vellora-200 border-y border-vellora-200">
        {faqs.map((faq, idx) => (
          <div key={idx} className="py-6 space-y-2">
            <h3 className="font-serif text-base text-vellora-900 font-medium">{faq.q}</h3>
            <p className="text-xs text-vellora-600 leading-relaxed font-light">{faq.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
