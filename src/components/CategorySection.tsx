import { motion } from 'motion/react';
import { Laptop, Shirt, Watch, Briefcase, Layers } from 'lucide-react';
import { useNavigation } from '../context/NavigationContext';
import { Category } from '../types';
import { FALLBACK_IMAGE } from '../lib/format';

const ICON_MAP: Record<string, any> = {
  Laptop,
  Shirt,
  Watch,
  Briefcase,
  Layers,
};

export default function CategorySection({ categories }: { categories: Category[] }) {
  const { navigateTo } = useNavigation();

  if (!categories.length) return null;

  return (
    <section className="py-16 bg-neutral-50 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-12">
        <div className="space-y-3 max-w-xl mx-auto text-center">
          <span className="font-mono text-xs font-semibold tracking-widest text-neutral-400 uppercase">
            Curated Collections
          </span>
          <h2 className="text-3xl font-extrabold text-neutral-900 tracking-tight">
            Shop by Category
          </h2>
          <p className="text-sm text-neutral-500 font-light leading-relaxed">
            Explore products organized across electronics, tailored apparel, daily carry, and ergonomic workspace gear.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {categories.slice(0, 4).map((cat, index) => {
            const Icon = ICON_MAP[cat.icon] || Layers;
            const spanClass = index === 0 || index === 3 ? 'md:col-span-2' : 'md:col-span-1';
            return (
              <motion.button
                type="button"
                key={cat.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: index * 0.08 }}
                onClick={() => navigateTo('products', { categorySlug: cat.slug })}
                className={`group relative overflow-hidden rounded-3xl h-72 sm:h-80 shadow-sm border border-neutral-100 cursor-pointer text-left ${spanClass}`}
              >
                <div className="absolute inset-0">
                  <img
                    src={cat.image || FALLBACK_IMAGE}
                    alt={cat.name}
                    loading="lazy"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = FALLBACK_IMAGE;
                    }}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-neutral-950/45 group-hover:bg-neutral-950/55 transition duration-300" />
                </div>

                <div className="absolute inset-0 p-7 sm:p-8 flex flex-col justify-between text-left text-white">
                  <div className="flex items-center justify-between w-full">
                    <div className="bg-white/15 backdrop-blur-md rounded-2xl p-2.5 w-fit border border-white/15">
                      <Icon className="h-5 w-5 text-white" />
                    </div>
                    {typeof cat.productCount === 'number' && (
                      <span className="font-mono text-[11px] bg-black/40 backdrop-blur-sm px-2.5 py-1 rounded-full border border-white/15">
                        {cat.productCount} {cat.productCount === 1 ? 'item' : 'items'}
                      </span>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="text-xl font-bold tracking-tight">{cat.name}</h3>
                    <p className="text-xs text-neutral-200 font-light max-w-sm line-clamp-2">
                      {cat.description}
                    </p>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
