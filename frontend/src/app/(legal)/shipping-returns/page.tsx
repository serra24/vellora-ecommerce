export default function ShippingReturnsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8 text-xs text-vellora-700 leading-relaxed">
      <div className="border-b border-vellora-200 pb-4">
        <span className="text-[11px] uppercase tracking-luxury text-vellora-400 font-semibold block">Client Services</span>
        <h1 className="font-serif text-3xl text-vellora-900 font-medium mt-1">Shipping & Returns Policy</h1>
      </div>

      <div className="space-y-4">
        <h3 className="font-serif text-base text-vellora-900 font-medium">Complimentary Delivery</h3>
        <p>
          Vellora provides complimentary express courier delivery on all orders over $200. Orders are dispatched from our European fulfillment facility within 24 hours of confirmation.
        </p>
      </div>

      <div className="space-y-4">
        <h3 className="font-serif text-base text-vellora-900 font-medium">Delivery Timelines</h3>
        <ul className="list-disc pl-5 space-y-1 text-vellora-600">
          <li><strong>Standard Courier (3–5 Business Days)</strong>: Complimentary on orders $200+, or $15 flat fee.</li>
          <li><strong>Express Air Courier (1–2 Business Days)</strong>: $25 flat fee worldwide.</li>
        </ul>
      </div>

      <div className="space-y-4 border-t border-vellora-200 pt-6">
        <h3 className="font-serif text-base text-vellora-900 font-medium">30-Day Effortless Returns</h3>
        <p>
          You may return any unworn, unwashed item in its original condition with all designer tags attached within 30 days of receiving your shipment. A prepaid courier collection label is provided upon request.
        </p>
      </div>
    </div>
  );
}
