import { CheckCircle, ArrowRight, ShieldCheck, Printer } from 'lucide-react';
import { useNavigation } from '../context/NavigationContext';

export default function OrderSuccess() {
  const { activeProductId, navigateTo } = useNavigation();

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center font-sans min-h-[80vh] flex flex-col justify-center items-center space-y-6">
      
      {/* ANIMATED CELEBRATORY CHECKBOX */}
      <div className="h-16 w-16 bg-green-50 rounded-full border border-green-200 text-green-600 flex items-center justify-center animate-bounce">
        <CheckCircle className="h-10 w-10" />
      </div>

      <div className="space-y-2">
        <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-green-600">Transaction validated</span>
        <h1 className="text-3xl font-extrabold text-neutral-900 tracking-tight">Order Compiled Successfully</h1>
        <p className="text-sm text-neutral-500 font-light max-w-md mx-auto">
          Your payment was approved, stocks reserved, and transit labels compiled. Your order reference token is:
        </p>
        <p className="font-mono text-sm font-bold bg-neutral-50 border border-neutral-100 rounded-xl py-2 px-4 w-fit mx-auto text-neutral-800">
          {activeProductId || 'ORD-' + Math.floor(1000 + Math.random() * 9000)}
        </p>
      </div>

      <div className="border border-neutral-100 bg-neutral-50 rounded-3xl p-6 text-left max-w-md w-full space-y-4 text-xs">
        <div className="flex gap-2.5 items-start">
          <ShieldCheck className="h-4 w-4 text-neutral-900 flex-shrink-0" />
          <div>
            <p className="font-bold text-neutral-900">Protected Transit Guarantee</p>
            <p className="text-neutral-500 leading-relaxed mt-0.5">Your package is insured against physical damage and theft. Tracking credentials will arrive via email within 12 hours.</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 pt-4 w-full justify-center">
        <button
          onClick={() => navigateTo('order-history')}
          className="bg-neutral-900 text-white rounded-xl py-3 px-6 text-xs font-bold hover:bg-neutral-800 cursor-pointer flex items-center justify-center gap-1.5 transition"
        >
          View Order History <ArrowRight className="h-3.5 w-3.5" />
        </button>
        <button
          onClick={handlePrint}
          className="bg-white border border-neutral-200 text-neutral-700 rounded-xl py-3 px-6 text-xs font-semibold hover:bg-neutral-50 cursor-pointer flex items-center justify-center gap-1.5 transition"
        >
          <Printer className="h-3.5 w-3.5" /> Print Receipt
        </button>
      </div>

    </div>
  );
}
