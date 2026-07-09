import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Sparkles, ShoppingBag } from 'lucide-react';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import { useNavigation } from '../context/NavigationContext';

export default function FlashSale({ products }: { products: Product[] }) {
  const { addToCart } = useCart();
  const { navigateTo } = useNavigation();
  const [isAdding, setIsAdding] = useState<string | null>(null);

  // Countdown timers state: 4 hours, 15 minutes, 30 seconds
  const [timeLeft, setTimeLeft] = useState(4 * 3600 + 15 * 60 + 30);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (totalSeconds: number) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return {
      hours: hrs.toString().padStart(2, '0'),
      minutes: mins.toString().padStart(2, '0'),
      seconds: secs.toString().padStart(2, '0'),
    };
  };

  const handleQuickAdd = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();
    setIsAdding(product.id);
    addToCart(product, 1);
    setTimeout(() => {
      setIsAdding(null);
    }, 1000);
  };

  const { hours, minutes, seconds } = formatTime(timeLeft);

  // Filter products that represent special deals
  const dealProducts = products.filter((p) => p.deal).slice(0, 3);

  if (!dealProducts.length) return null;

  return (
    <section className="py-16 bg-white font-sans border-b border-neutral-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* HEADER SECTION WITH COUNTDOWN */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div className="text-left space-y-3">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-50 text-red-600 border border-red-100 uppercase tracking-wider">
              <Sparkles className="h-3 w-3" /> Limited Offers
            </span>
            <h2 className="text-3xl font-extrabold text-neutral-900 tracking-tight">
              Today's Deal Drops
            </h2>
            <p className="text-sm text-neutral-500 font-light max-w-lg">
              Premium upgrades on limited-run drops. Stock is highly limited and prices revert when the timer expires.
            </p>
          </div>

          {/* TIMER BOX */}
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">Offer expires in:</span>
            <div className="flex items-center gap-1.5 font-mono">
              <div className="bg-neutral-900 text-white font-bold text-sm px-2.5 py-1.5 rounded-xl border border-neutral-800">
                {hours}
              </div>
              <span className="text-neutral-400 font-bold">:</span>
              <div className="bg-neutral-900 text-white font-bold text-sm px-2.5 py-1.5 rounded-xl border border-neutral-800">
                {minutes}
              </div>
              <span className="text-neutral-400 font-bold">:</span>
              <div className="bg-neutral-900 text-white font-bold text-sm px-2.5 py-1.5 rounded-xl border border-neutral-800">
                {seconds}
              </div>
            </div>
          </div>
        </div>

        {/* PROMOTIONAL GRID */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {dealProducts.map((p, index) => {
            const pctSold = Math.round(((p.stock + 5) / (p.stock + 20)) * 100);
            return (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                onClick={() => navigateTo('product-details', { productId: p.id })}
                className="group border border-neutral-100 rounded-3xl p-5 flex flex-col justify-between bg-neutral-50 hover:bg-white hover:shadow-xl hover:border-neutral-200 cursor-pointer transition duration-300"
              >
                <div className="space-y-4">
                  {/* IMAGE */}
                  <div className="relative aspect-square rounded-2xl overflow-hidden bg-white border border-neutral-100 flex items-center justify-center">
                    <img
                      src={p.images?.[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80'}
                      alt={p.name}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80';
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    <div className="absolute top-3 left-3 bg-red-500 text-white text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                      Save {p.discountPercentage}%
                    </div>
                  </div>

                  {/* INFO */}
                  <div className="space-y-1.5 text-left">
                    <span className="text-[9px] font-semibold text-neutral-400 uppercase tracking-widest">{p.brand}</span>
                    <h3 className="font-bold text-neutral-900 text-sm truncate">{p.name}</h3>
                    
                    {/* SCARCITY INDICATOR */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] font-medium text-neutral-500">
                        <span>Already claimed: {pctSold}%</span>
                        <span className="font-mono text-red-600 font-semibold">{p.stock} left</span>
                      </div>
                      <div className="w-full h-1 bg-neutral-200 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-red-500 transition-all duration-1000"
                          style={{ width: `${pctSold}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* PRICE / BUTTON */}
                <div className="mt-5 pt-4 border-t border-neutral-100 flex items-center justify-between">
                  <div className="text-left">
                    <div className="flex items-baseline gap-2">
                      <span className="text-lg font-bold text-neutral-900 font-mono">${p.price}</span>
                      <span className="text-xs text-neutral-400 line-through font-mono">${p.originalPrice}</span>
                    </div>
                    <span className="text-[10px] text-green-600 font-semibold uppercase">Save ${(p.originalPrice || 0) - p.price}</span>
                  </div>

                  <button
                    onClick={(e) => handleQuickAdd(e, p)}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer select-none border ${
                      isAdding === p.id
                        ? 'bg-green-50 text-green-700 border-green-200'
                        : 'bg-neutral-900 text-white border-neutral-900 hover:bg-neutral-800'
                    }`}
                  >
                    <ShoppingBag className="h-3.5 w-3.5" />
                    {isAdding === p.id ? 'Added!' : 'Secure Deal'}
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
