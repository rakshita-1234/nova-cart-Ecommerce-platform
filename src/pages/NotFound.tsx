import { Compass, ArrowRight } from 'lucide-react';
import { useNavigation } from '../context/NavigationContext';

export default function NotFound() {
  const { navigateTo } = useNavigation();

  return (
    <div className="max-w-md mx-auto px-4 py-24 min-h-[70vh] flex flex-col justify-center items-center text-center font-sans text-neutral-800 space-y-6">
      <div className="h-14 w-14 bg-neutral-50 rounded-full border border-neutral-200 flex items-center justify-center">
        <Compass className="h-7 w-7 text-neutral-400" />
      </div>

      <div className="space-y-1.5">
        <span className="font-mono text-[11px] font-bold text-red-600 uppercase tracking-widest block">
          Error 404
        </span>
        <h1 className="text-3xl font-extrabold text-neutral-900 tracking-tight">Page Not Found</h1>
        <p className="text-xs text-neutral-500 leading-relaxed max-w-xs mx-auto">
          The page you requested does not exist or may have moved.
        </p>
      </div>

      <div className="flex flex-wrap gap-3 justify-center">
        <button
          type="button"
          onClick={() => navigateTo('home')}
          className="bg-neutral-900 text-white hover:bg-neutral-800 px-5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition flex items-center gap-1.5 shadow-sm"
        >
          Back to Home <ArrowRight className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => navigateTo('products')}
          className="bg-white border border-neutral-200 text-neutral-800 hover:bg-neutral-50 px-5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition"
        >
          Shop All
        </button>
      </div>
    </div>
  );
}
