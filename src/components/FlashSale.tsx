import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Sparkles, ShoppingBag } from 'lucide-react';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import { useNavigation } from '../context/NavigationContext';
import { FALLBACK_IMAGE, formatINR } from '../lib/format';

export default function FlashSale({ products }: { products: Product[] }) {
  const { addToCart } = useCart();
  const { navigateTo } = useNavigation();
  const [isAdding, setIsAdding] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(4 * 3600 + 15 * 60 + 30);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const hrs = Math.floor(timeLeft / 3600).toString().padStart(2, '0');
  const mins = Math.floor((timeLeft % 3600) / 60).toString().padStart(2, '0');
  const secs = (timeLeft % 60).toString().padStart(2, '0');

  const dealProducts = products.filter((p) => p.deal && p.stock > 0).slice(0, 3);
  if (!dealProducts.length) return null;

  const handleQuickAdd = async (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();
    setIsAdding(product.id);
    await addToCart(product, 1, product.colors?.[0], product.sizes?.[0]);
    setTimeout(() => setIsAdding(null), 900);
  };

  return (
    <section className="py-16 bg-white font-sans border-b border-neutral-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div className="text-left space-y-2.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-100 uppercase tracking-wider">
              <Sparkles className="h-3 w-3" /> Limited Offers
            </span>
            <h2 className="text-3xl font-extrabold text-neutral-900 tracking-tight">
              Today&apos;s Best Deals
            </h2>
            <p className="text-sm text-neutral-500 font-light max-w-lg">
              Selected markdowns from our active catalog. Inventory updates in real time.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Ends in:
            </span>
            <div className="flex items-center gap-1.5 font-mono">
              <div className="bg-neutral-900 text-white font-bold text-sm px-2.5 py-1.5 rounded-xl">{hrs}</div>
              <span className="text-neutral-400 font-bold">:</span>
              <div className="bg-neutral-900 text-white font-bold text-sm px-2.5 py-1.5 rounded-xl">{mins}</div>
              <span className="text-neutral-400 font-bold">:</span>
              <div className="bg-neutral-900 text-white font-bold text-sm px-2.5 py-1.5 rounded-xl">{secs}</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {dealProducts.map((p, index) => {
            const savings = p.originalPrice && p.originalPrice > p.price ? p.originalPrice - p.price : 0;
            return (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: index * 0.08 }}
                onClick={() => navigateTo('product-details', { productId: p.slug || p.id })}
                className="group border border-neutral-100 rounded-3xl p-5 flex flex-col justify-between bg-neutral-50 hover:bg-white hover:shadow-xl hover:border-neutral-200 cursor-pointer transition duration-300"
              >
                <div className="space-y-4">
                  <div className="relative aspect-square rounded-2xl overflow-hidden bg-white border border-neutral-100">
                    <img
                      src={p.images?.[0] || FALLBACK_IMAGE}
                      alt={p.name}
                      loading="lazy"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = FALLBACK_IMAGE;
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    {p.discountPercentage && p.discountPercentage > 0 && (
                      <div className="absolute top-3 left-3 bg-red-600 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                        {p.discountPercentage}% Off
                      </div>
                    )}
                  </div>

                  <div className="space-y-1 text-left">
                    <span className="text-[10px] font-semibold text-neutral-400 uppercase tracking-widest">
                      {p.brand}
                    </span>
                    <h3 className="font-bold text-neutral-900 text-sm truncate">{p.name}</h3>
                    <p className="text-xs text-neutral-500">
                      {p.stock <= 10 ? (
                        <span className="text-red-600 font-semibold">Only {p.stock} left in stock</span>
                      ) : (
                        <span className="text-green-700 font-medium">In stock &amp; ready to ship</span>
                      )}
                    </p>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-neutral-100 flex items-center justify-between gap-3">
                  <div className="text-left">
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <span className="text-lg font-bold text-neutral-900 font-mono">{formatINR(p.price)}</span>
                      {p.originalPrice && p.originalPrice > p.price && (
                        <span className="text-xs text-neutral-400 line-through font-mono">
                          {formatINR(p.originalPrice)}
                        </span>
                      )}
                    </div>
                    {savings > 0 && (
                      <span className="text-[10px] text-green-700 font-semibold uppercase">
                        Save {formatINR(savings)}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={(e) => handleQuickAdd(e, p)}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer border shrink-0 ${
                      isAdding === p.id
                        ? 'bg-green-50 text-green-700 border-green-200'
                        : 'bg-neutral-900 text-white border-neutral-900 hover:bg-neutral-800'
                    }`}
                  >
                    <ShoppingBag className="h-3.5 w-3.5" />
                    {isAdding === p.id ? 'Added' : 'Add to Cart'}
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
