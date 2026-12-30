import { AlertTriangle } from 'lucide-react';
import { isSupabaseConfigured } from '../lib/supabase';

export default function SupabaseNotice() {
  if (isSupabaseConfigured) return null;

  return (
    <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-2 text-center">
        <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
        <span>
          <strong>Supabase setup required:</strong> Add{' '}
          <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono text-[11px]">VITE_SUPABASE_URL</code>{' '}
          and{' '}
          <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono text-[11px]">VITE_SUPABASE_ANON_KEY</code>{' '}
          to <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono text-[11px]">.env</code> and apply the migrations in{' '}
          <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono text-[11px]">supabase/</code> to load live catalog data.
        </span>
      </div>
    </div>
  );
}
