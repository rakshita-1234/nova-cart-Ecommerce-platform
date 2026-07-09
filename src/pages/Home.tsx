import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Award, ShieldCheck, RefreshCw, Star, Quote } from 'lucide-react';
import { api } from '../lib/api';
import { productService } from '../services/product.service';
import { Product } from '../types';
import { useNavigation } from '../context/NavigationContext';

import Hero from '../components/Hero';
import CategorySection from '../components/CategorySection';
import FlashSale from '../components/FlashSale';
import ProductCard from '../components/ProductCard';

const TESTIMONIALS = [
  {
    quote: "The NovaBook Pro 16 is an engineering work of art. The compilation speed and display clarity has completely upgraded my daily workspace. Customer service was incredibly fast.",
    author: "Liam Vance",
    role: "Core Platform Architect, Vercel",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=100&q=80",
    rating: 5,
  },
  {
    quote: "I am extremely selective about materials. The Wool Overcoat is cut beautifully and the cashmere blend feels substantial and dense. This is true quiet luxury at a reasonable cost.",
    author: "Charlotte Dubois",
    role: "Senior Director, Vogue Creative",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=100&q=80",
    rating: 5,
  }
];

export default function Home() {
  const { navigateTo } = useNavigation();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadFeatured() {
      try {
        const data = await productService.getProducts({ limit: 12 });
        setProducts(data.products);
      } catch (err) {
        console.error('Failed to load home products', err);
      } finally {
        setLoading(false);
      }
    }
    loadFeatured();
  }, []);

  // Filter products for different grids
  const featured = products.filter((p) => p.featured).slice(0, 4);
  const newArrivals = products.slice(0, 4);

  return (
    <div className="space-y-0 font-sans">
      {/* 1. HERO SLIDESHOW */}
      <Hero />

      {/* 2. VALUE PROPOSITION TRIPLE RAIL */}
      <section className="bg-white border-b border-neutral-100 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex items-start gap-4 text-left">
            <div className="bg-neutral-50 p-3 rounded-2xl border border-neutral-100">
              <Award className="h-6 w-6 text-neutral-900" />
            </div>
            <div>
              <h3 className="font-semibold text-neutral-900 text-sm">Superlative Quality</h3>
              <p className="text-xs text-neutral-500 font-light mt-1">
                Every single item in our catalog undergoes rigorous quality control and architectural design audits.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4 text-left">
            <div className="bg-neutral-50 p-3 rounded-2xl border border-neutral-100">
              <ShieldCheck className="h-6 w-6 text-neutral-900" />
            </div>
            <div>
              <h3 className="font-semibold text-neutral-900 text-sm">Aerospace Protection</h3>
              <p className="text-xs text-neutral-500 font-light mt-1">
                We use bank-level encrypted checkout protocols and custom heavy-duty protective travel packaging.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4 text-left">
            <div className="bg-neutral-50 p-3 rounded-2xl border border-neutral-100">
              <RefreshCw className="h-6 w-6 text-neutral-900" />
            </div>
            <div>
              <h3 className="font-semibold text-neutral-900 text-sm">Hassle-Free Returns</h3>
              <p className="text-xs text-neutral-500 font-light mt-1">
                Enjoy 30 days of complimentary pre-paid shipping returns if your upgrade doesn't fully focus your mind.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. FLASH SALE PROMOTION */}
      <FlashSale products={products} />

      {/* 4. FEATURED PRODUCTS GRID */}
      <section className="py-16 bg-neutral-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="text-left space-y-2">
              <span className="font-mono text-xs font-semibold tracking-widest text-neutral-400 uppercase">
                Trending Upgrades
              </span>
              <h2 className="text-3xl font-extrabold text-neutral-900 tracking-tight">
                Featured Products
              </h2>
            </div>
            <button
              onClick={() => navigateTo('products')}
              className="text-sm font-semibold text-neutral-900 hover:text-neutral-700 flex items-center gap-1 cursor-pointer"
            >
              Browse Shop All &rarr;
            </button>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div key={idx} className="h-80 bg-neutral-100 animate-pulse rounded-2xl" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {featured.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. CURATED BENTO CATEGORIES */}
      <CategorySection />

      {/* 6. NEW ARRIVALS GRID */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="text-left space-y-2">
              <span className="font-mono text-xs font-semibold tracking-widest text-neutral-400 uppercase">
                Just Arrived
              </span>
              <h2 className="text-3xl font-extrabold text-neutral-900 tracking-tight">
                The New Arrivals
              </h2>
            </div>
            <button
              onClick={() => navigateTo('products')}
              className="text-sm font-semibold text-neutral-900 hover:text-neutral-700 flex items-center gap-1 cursor-pointer"
            >
              Browse Shop All &rarr;
            </button>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div key={idx} className="h-80 bg-neutral-100 animate-pulse rounded-2xl" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {newArrivals.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 7. CUSTOMER TESTIMONIALS */}
      <section className="py-16 bg-neutral-900 text-neutral-100 border-t border-neutral-850">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center space-y-3 max-w-xl mx-auto">
            <span className="font-mono text-xs font-semibold tracking-widest text-neutral-400 uppercase">
              Client Appraisals
            </span>
            <h2 className="text-3xl font-extrabold text-white tracking-tight">
              Trusted by Innovators
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {TESTIMONIALS.map((t, idx) => (
              <div 
                key={idx} 
                className="bg-neutral-950 border border-neutral-800 rounded-3xl p-8 text-left flex flex-col justify-between space-y-6"
              >
                <div className="space-y-4">
                  <Quote className="h-8 w-8 text-neutral-750" />
                  <p className="text-sm text-neutral-300 font-light leading-relaxed italic">"{t.quote}"</p>
                </div>
                
                <div className="flex items-center gap-4 pt-4 border-t border-neutral-850">
                  <img src={t.avatar} alt={t.author} className="h-10 w-10 object-cover rounded-full border border-neutral-800" />
                  <div>
                    <h4 className="text-xs font-bold text-white">{t.author}</h4>
                    <p className="text-[10px] text-neutral-500">{t.role}</p>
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
