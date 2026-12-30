import { CheckCircle, ArrowRight, ShieldCheck, Printer } from 'lucide-react';
import { useNavigation } from '../context/NavigationContext';

export default function OrderSuccess() {
  const { activeOrderId, navigateTo } = useNavigation();

  return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center font-sans min-h-[75vh] flex flex-col justify-center items-center space-y-6">
      <div className="h-16 w-16 bg-green-50 rounded-full border border-green-200 text-green-600 flex items-center justify-center">
        <CheckCircle className="h-10 w-10" />
      </div>

      <div className="space-y-2">
        <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-green-700">
          Order Recorded
        </span>
        <h1 className="text-3xl font-extrabold text-neutral-900 tracking-tight">
          Thank you for your order
        </h1>
        <p className="text-sm text-neutral-500 font-light max-w-md mx-auto">
          Your order has been validated and saved securely. Keep this reference number for tracking or support inquiries:
        </p>
        <p className="font-mono text-sm font-bold bg-neutral-50 border border-neutral-200 rounded-xl py-2.5 px-5 w-fit mx-auto text-neutral-900">
          {activeOrderId || 'Available in Order History'}
        </p>
      </div>

      <div className="border border-neutral-150 bg-neutral-50 rounded-3xl p-6 text-left max-w-md w-full space-y-3 text-xs">
        <div className="flex gap-2.5 items-start">
          <ShieldCheck className="h-4 w-4 text-neutral-900 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-neutral-900">Payment &amp; Fulfillment Status</p>
            <p className="text-neutral-600 leading-relaxed mt-0.5">
              Cash on Delivery orders are confirmed and queued for dispatch. If you selected an online payment method while Razorpay is pending configuration, your order will show as <strong>Payment Pending</strong> in Order History.
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 pt-2 w-full justify-center max-w-md">
        <button
          type="button"
          onClick={() => navigateTo('order-history')}
          className="flex-1 bg-neutral-900 text-white rounded-xl py-3 px-6 text-xs font-bold hover:bg-neutral-800 cursor-pointer flex items-center justify-center gap-1.5 transition"
        >
          View Order History <ArrowRight className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="flex-1 bg-white border border-neutral-200 text-neutral-700 rounded-xl py-3 px-6 text-xs font-semibold hover:bg-neutral-50 cursor-pointer flex items-center justify-center gap-1.5 transition"
        >
          <Printer className="h-3.5 w-3.5" /> Print Summary
        </button>
      </div>
    </div>
  );
}
