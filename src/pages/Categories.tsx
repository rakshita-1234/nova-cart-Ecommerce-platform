import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { productService } from '../services/product.service';
import { Category } from '../types';
import { useNavigation } from '../context/NavigationContext';

export default function Categories() {
  const { navigateTo } = useNavigation();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCats() {
      try {
        const data = await productService.getCategories();
        setCategories(data);
      } catch (err) {
        console.error('Failed to load categories', err);
      } finally {
        setLoading(false);
      }
    }
    loadCats();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 min-h-screen font-sans">
      
      {/* HEADER SECTION */}
      <div className="text-left space-y-3 max-w-xl border-b border-neutral-100 pb-8 mb-12">
        <span className="font-mono text-xs font-semibold tracking-widest text-neutral-450 uppercase">Explore Catalog</span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight">Browse Collections</h1>
        <p className="text-sm text-neutral-500 font-light leading-relaxed">
          Select an architectural collection to refine your upgrade selection. Engineered with premium materials, luxury finishes, and meticulous standards.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="h-64 bg-neutral-100 animate-pulse rounded-3xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {categories.map((c, idx) => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: idx * 0.1 }}
              onClick={() => navigateTo('products', { categorySlug: c.slug })}
              className="group relative overflow-hidden rounded-3xl h-64 border border-neutral-100 cursor-pointer shadow-sm hover:shadow-lg transition duration-500"
            >
              {/* BACKDROP */}
              <div className="absolute inset-0">
                <img 
                  src={c.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80'} 
                  alt={c.name} 
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80';
                  }}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                />
                <div className="absolute inset-0 bg-gradient-to-r from-neutral-950/80 via-neutral-950/50 to-transparent group-hover:via-neutral-950/65 transition" />
              </div>

              {/* CONTENT */}
              <div className="absolute inset-0 p-8 flex flex-col justify-between text-left text-white">
                <div className="flex justify-end">
                  <div className="bg-white/10 backdrop-blur-md rounded-full p-2.5 border border-white/10 opacity-0 group-hover:opacity-100 transition transform translate-x-2 group-hover:translate-x-0 duration-300">
                    <ArrowUpRight className="h-4 w-4" />
                  </div>
                </div>

                <div className="space-y-2">
                  <h2 className="text-2xl font-bold tracking-tight">{c.name}</h2>
                  <p className="text-xs text-neutral-250 font-light leading-relaxed max-w-sm">{c.description}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

    </div>
  );
}
