import { Compass, ArrowRight } from 'lucide-react';
import { useNavigation } from '../context/NavigationContext';

export default function NotFound() {
  const { navigateTo } = useNavigation();

  return (
    <div className="max-w-md mx-auto px-4 py-24 min-h-[85vh] flex flex-col justify-center items-center text-center font-sans text-neutral-800 space-y-6">
      
      <div className="h-14 w-14 bg-neutral-50 rounded-full border border-neutral-100 flex items-center justify-center animate-pulse">
        <Compass className="h-7 w-7 text-neutral-400" />
      </div>

      <div className="space-y-1">
        <span className="font-mono text-[10px] font-bold text-red-500 uppercase tracking-widest block">Collection Unregistered</span>
        <h1 className="text-3xl font-extrabold text-neutral-900 tracking-tight">404 - Node Not Found</h1>
        <p className="text-xs text-neutral-400 font-light font-mono leading-relaxed max-w-xs mx-auto">
          The coordinate parameter you requested is outside of the active catalog grid map.
        </p>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => navigateTo('home')}
          className="bg-neutral-900 text-white hover:bg-neutral-850 px-5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition flex items-center gap-1.5 shadow-md"
        >
          Return Home <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

    </div>
  );
}
