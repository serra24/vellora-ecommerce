import Link from "next/link";
import { CheckCircle2, ArrowRight, Package, Truck, Calendar } from "lucide-react";
import { formatPrice } from "@/lib/utils";

interface OrderConfirmationProps {
  params: Promise<{ orderNumber: string }>;
}

async function getOrderDetails(orderNumber: string) {
  try {
    const res = await fetch(`http://127.0.0.1:8000/api/v1/orders/${orderNumber}/`, {
      cache: "no-store",
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export default async function OrderConfirmationPage({ params }: OrderConfirmationProps) {
  const { orderNumber } = await params;
  const order = await getOrderDetails(orderNumber);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-10">
      {/* Success Badge */}
      <div className="text-center space-y-4">
        <CheckCircle2 className="w-16 h-16 text-emerald-700 mx-auto" />
        <span className="text-xs uppercase tracking-luxury text-emerald-800 font-semibold">
          Order Confirmed
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl text-vellora-900 font-medium">
          Thank you for your order
        </h1>
        <p className="text-xs sm:text-sm text-vellora-600 max-w-md mx-auto">
          We are preparing your garments with meticulous care in our atelier. Confirmation details have been emailed to you.
        </p>
      </div>

      {/* Order Info Card */}
      <div className="bg-vellora-50 border border-vellora-200 p-6 sm:p-8 space-y-8">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs border-b border-vellora-200 pb-6">
          <div>
            <span className="text-vellora-400 uppercase tracking-wider block">Order Number</span>
            <span className="font-mono font-semibold text-vellora-900 mt-1 block">{orderNumber}</span>
          </div>
          <div>
            <span className="text-vellora-400 uppercase tracking-wider block">Status</span>
            <span className="font-semibold text-emerald-700 mt-1 block capitalize">
              {order?.status || "Processing"}
            </span>
          </div>
          <div>
            <span className="text-vellora-400 uppercase tracking-wider block">Payment</span>
            <span className="font-semibold text-vellora-900 mt-1 block">
              {order?.payment?.payment_method || "Paid"}
            </span>
          </div>
          <div>
            <span className="text-vellora-400 uppercase tracking-wider block">Total Amount</span>
            <span className="font-mono font-semibold text-vellora-900 mt-1 block">
              {formatPrice(order?.total_amount || "0")}
            </span>
          </div>
        </div>

        {/* Itemized list if available */}
        {order?.items && order.items.length > 0 && (
          <div className="space-y-4">
            <h3 className="font-serif text-base text-vellora-900 font-medium">Items in Shipment</h3>
            <div className="divide-y divide-vellora-200">
              {order.items.map((item: any) => (
                <div key={item.id} className="py-3 flex justify-between items-center text-xs">
                  <div>
                    <h4 className="font-semibold text-vellora-900">{item.product_name}</h4>
                    <p className="text-[11px] text-vellora-500">
                      {item.color} &bull; Size {item.size} &bull; Qty: {item.quantity}
                    </p>
                  </div>
                  <span className="font-mono font-semibold text-vellora-900">
                    {formatPrice(item.line_total)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Shipping address summary */}
        {order?.shipping_address && (
          <div className="border-t border-vellora-200 pt-6 text-xs space-y-1">
            <h4 className="font-semibold text-vellora-900 uppercase tracking-wider">Shipping Destination</h4>
            <p className="text-vellora-700">{order.shipping_address.full_name}</p>
            <p className="text-vellora-600">{order.shipping_address.street_line_1}</p>
            <p className="text-vellora-600">
              {order.shipping_address.city}, {order.shipping_address.state} {order.shipping_address.postal_code}
            </p>
          </div>
        )}
      </div>

      {/* Action CTA */}
      <div className="text-center pt-4">
        <Link
          href="/shop"
          className="inline-flex items-center text-xs uppercase tracking-luxury text-white bg-vellora-900 px-8 py-4 font-semibold hover:bg-vellora-800 transition"
        >
          <span>Continue Browsing Collections</span>
          <ArrowRight className="w-4 h-4 ml-2" />
        </Link>
      </div>
    </div>
  );
}
