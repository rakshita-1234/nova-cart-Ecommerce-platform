import { useState, useEffect, useCallback } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, AlertCircle } from 'lucide-react';
import { productService } from '../services/product.service';
import { isSupabaseConfigured } from '../lib/supabase';
import { FALLBACK_IMAGE } from '../lib/format';
import { Category } from '../types';
import { useNavigation } from '../context/NavigationContext';

export default function Categories() {
  const { navigateTo } = useNavigation();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCategories = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      setError('Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await productService.getCategories();
      setCategories(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load categories.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 min-h-screen font-sans">
      <div className="text-left space-y-3 max-w-xl border-b border-neutral-100 pb-8 mb-12">
        <span className="font-mono text-xs font-semibold tracking-widest text-neutral-400 uppercase">
          Explore Catalog
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight">
          Shop by Category
        </h1>
        <p className="text-sm text-neutral-500 font-light leading-relaxed">
          Browse our full catalog organized into focused collections across technology, apparel, everyday carry, and workspace essentials.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="h-64 bg-neutral-100 animate-pulse rounded-3xl" />
          ))}
        </div>
      ) : error ? (
        <div className="bg-neutral-50 border border-neutral-200 rounded-3xl p-10 text-center space-y-4">
          <AlertCircle className="h-7 w-7 text-amber-600 mx-auto" />
          <p className="text-xs text-neutral-600 max-w-md mx-auto">{error}</p>
          <button
            type="button"
            onClick={loadCategories}
            className="bg-neutral-900 text-white px-5 py-2 rounded-xl text-xs font-semibold hover:bg-neutral-800 cursor-pointer"
          >
            Retry
          </button>
        </div>
      ) : categories.length === 0 ? (
        <div className="bg-neutral-50 border border-neutral-100 rounded-3xl p-12 text-center text-sm text-neutral-500">
          No categories found. Seed the database using <code className="font-mono text-xs bg-neutral-200 px-1.5 py-0.5 rounded">supabase/seed.sql</code>.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {categories.map((c, idx) => (
            <motion.button
              type="button"
              key={c.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: idx * 0.08 }}
              onClick={() => navigateTo('products', { categorySlug: c.slug })}
              className="group relative overflow-hidden rounded-3xl h-64 border border-neutral-100 cursor-pointer shadow-sm hover:shadow-lg transition duration-500 text-left w-full"
            >
              <div className="absolute inset-0">
                <img
                  src={c.image || FALLBACK_IMAGE}
                  alt={c.name}
                  loading="lazy"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = FALLBACK_IMAGE;
                  }}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-neutral-950/85 via-neutral-950/55 to-neutral-950/20 group-hover:via-neutral-950/65 transition" />
              </div>

              <div className="absolute inset-0 p-8 flex flex-col justify-between text-left text-white">
                <div className="flex justify-between items-center w-full">
                  <span className="font-mono text-[11px] bg-white/15 backdrop-blur-md px-3 py-1 rounded-full border border-white/15">
                    {c.productCount ?? 0} {(c.productCount ?? 0) === 1 ? 'Product' : 'Products'}
                  </span>
                  <div className="bg-white/15 backdrop-blur-md rounded-full p-2 border border-white/15 opacity-80 group-hover:opacity-100 transition transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                    <ArrowUpRight className="h-4 w-4" />
                  </div>
                </div>

                <div className="space-y-2">
                  <h2 className="text-2xl font-bold tracking-tight">{c.name}</h2>
                  <p className="text-xs text-neutral-200 font-light leading-relaxed max-w-sm">
                    {c.description}
                  </p>
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      )}
    </div>
  );
}
