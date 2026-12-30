import { useState, useEffect, useCallback } from 'react';
import { Award, ShieldCheck, RefreshCw, Star, Quote, AlertCircle } from 'lucide-react';
import { productService } from '../services/product.service';
import { isSupabaseConfigured } from '../lib/supabase';
import { Product, Category } from '../types';
import { useNavigation } from '../context/NavigationContext';

import Hero from '../components/Hero';
import CategorySection from '../components/CategorySection';
import FlashSale from '../components/FlashSale';
import ProductCard from '../components/ProductCard';

const TESTIMONIALS = [
  {
    quote:
      'The NovaCore Arc 15 handles heavy design builds quietly and the OLED screen stays sharp even in bright daylight. Delivery reached Bengaluru right on schedule.',
    author: 'Rohan Kulkarni',
    role: 'Independent Product Designer, Bengaluru',
    avatar:
      'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=100&q=80',
    rating: 5,
  },
  {
    quote:
      'The linen shirt and wool overcoat both fit accurately to the size guide. Packaging was neat, GST invoice was clear, and quality exceeded what I expected at this price.',
    author: 'Meera Nair',
    role: 'Architect & Studio Founder, Kochi',
    avatar:
      'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=100&q=80',
    rating: 5,
  },
];

export default function Home() {
  const { navigateTo } = useNavigation();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadHomeData = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      setError('Supabase is not configured yet. Add your project credentials in .env to load the live catalog.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const [prodRes, cats] = await Promise.all([
        productService.getProducts({ limit: 24, sort: 'newest' }),
        productService.getCategories(),
      ]);
      setProducts(prodRes.products);
      setCategories(cats);
    } catch (err: any) {
      setError(err.message || 'Could not load products from the database.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHomeData();
  }, [loadHomeData]);

  const featured = products.filter((p) => p.featured).slice(0, 4);
  const featuredList = featured.length > 0 ? featured : products.slice(0, 4);

  const newArrivals = products.filter((p) => p.isNew).slice(0, 4);
  const newArrivalsList = newArrivals.length > 0 ? newArrivals : products.slice(0, 4);

  return (
    <div className="space-y-0 font-sans">
      <Hero />

      {/* VALUE PROPOSITION BAR */}
      <section className="bg-white border-b border-neutral-100 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex items-start gap-4 text-left">
            <div className="bg-neutral-50 p-3 rounded-2xl border border-neutral-100 shrink-0">
              <Award className="h-6 w-6 text-neutral-900" />
            </div>
            <div>
              <h3 className="font-semibold text-neutral-900 text-sm">Curated Quality</h3>
              <p className="text-xs text-neutral-500 font-light mt-1">
                Reliable materials and clear technical specifications across every product category.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4 text-left">
            <div className="bg-neutral-50 p-3 rounded-2xl border border-neutral-100 shrink-0">
              <ShieldCheck className="h-6 w-6 text-neutral-900" />
            </div>
            <div>
              <h3 className="font-semibold text-neutral-900 text-sm">GST Invoicing &amp; Warranty</h3>
              <p className="text-xs text-neutral-500 font-light mt-1">
                Transparent INR pricing with tax breakdown, invoice downloads, and documented warranty terms.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4 text-left">
            <div className="bg-neutral-50 p-3 rounded-2xl border border-neutral-100 shrink-0">
              <RefreshCw className="h-6 w-6 text-neutral-900" />
            </div>
            <div>
              <h3 className="font-semibold text-neutral-900 text-sm">Simple Returns Policy</h3>
              <p className="text-xs text-neutral-500 font-light mt-1">
                Request returns or exchanges directly from your order history page for eligible delivered orders.
              </p>
            </div>
          </div>
        </div>
      </section>

      {error && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
          <div className="bg-neutral-50 border border-neutral-200 rounded-3xl p-8 flex flex-col items-center text-center gap-4">
            <AlertCircle className="h-7 w-7 text-amber-600" />
            <div className="space-y-1 max-w-lg">
              <h3 className="font-bold text-neutral-900 text-sm">Unable to load live catalog</h3>
              <p className="text-xs text-neutral-500">{error}</p>
            </div>
            <button
              type="button"
              onClick={loadHomeData}
              className="bg-neutral-900 text-white px-5 py-2 rounded-xl text-xs font-semibold hover:bg-neutral-800 cursor-pointer"
            >
              Retry
            </button>
          </div>
        </section>
      )}

      {/* FLASH DEALS */}
      {!loading && !error && <FlashSale products={products} />}

      {/* FEATURED PRODUCTS */}
      <section className="py-16 bg-neutral-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="text-left space-y-2">
              <span className="font-mono text-xs font-semibold tracking-widest text-neutral-400 uppercase">
                Selected Highlights
              </span>
              <h2 className="text-3xl font-extrabold text-neutral-900 tracking-tight">
                Featured Products
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('products')}
              className="text-sm font-semibold text-neutral-900 hover:text-neutral-700 cursor-pointer text-left md:text-right"
            >
              Browse Shop All &rarr;
            </button>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div key={idx} className="h-80 bg-neutral-100 animate-pulse rounded-2xl" />
              ))}
            </div>
          ) : featuredList.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {featuredList.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            !error && (
              <div className="bg-white border border-neutral-100 rounded-2xl p-10 text-center text-xs text-neutral-500">
                No featured products are available yet. Run the catalog seed script in Supabase to populate items.
              </div>
            )
          )}
        </div>
      </section>

      {/* CATEGORIES */}
      <CategorySection categories={categories} />

      {/* NEW ARRIVALS */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="text-left space-y-2">
              <span className="font-mono text-xs font-semibold tracking-widest text-neutral-400 uppercase">
                Latest Additions
              </span>
              <h2 className="text-3xl font-extrabold text-neutral-900 tracking-tight">
                New Arrivals
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('products', { sort: 'newest' })}
              className="text-sm font-semibold text-neutral-900 hover:text-neutral-700 cursor-pointer text-left md:text-right"
            >
              View All Arrivals &rarr;
            </button>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div key={idx} className="h-80 bg-neutral-100 animate-pulse rounded-2xl" />
              ))}
            </div>
          ) : newArrivalsList.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {newArrivalsList.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            !error && (
              <div className="bg-neutral-50 border border-neutral-100 rounded-2xl p-10 text-center text-xs text-neutral-500">
                No new arrivals published yet.
              </div>
            )
          )}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-16 bg-neutral-900 text-neutral-100 border-t border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center space-y-3 max-w-xl mx-auto">
            <span className="font-mono text-xs font-semibold tracking-widest text-neutral-400 uppercase">
              Customer Notes
            </span>
            <h2 className="text-3xl font-extrabold text-white tracking-tight">
              What Shoppers Say
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {TESTIMONIALS.map((t, idx) => (
              <div
                key={idx}
                className="bg-neutral-950 border border-neutral-800 rounded-3xl p-8 text-left flex flex-col justify-between space-y-6"
              >
                <div className="space-y-4">
                  <Quote className="h-8 w-8 text-neutral-700" />
                  <p className="text-sm text-neutral-300 font-light leading-relaxed italic">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>

                <div className="flex items-center gap-4 pt-4 border-t border-neutral-800">
                  <img
                    src={t.avatar}
                    alt={t.author}
                    className="h-10 w-10 object-cover rounded-full border border-neutral-700"
                  />
                  <div>
                    <h4 className="text-xs font-bold text-white">{t.author}</h4>
                    <p className="text-[11px] text-neutral-400">{t.role}</p>
                    <div className="flex text-amber-400 mt-1">
                      {Array.from({ length: t.rating }).map((_, i) => (
                        <Star key={i} className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
