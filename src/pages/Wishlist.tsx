import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Trash2, ShoppingBag, Eye, HeartOff } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useNavigation } from '../context/NavigationContext';
import { productService } from '../services/product.service';
import { isSupabaseConfigured } from '../lib/supabase';
import { FALLBACK_IMAGE, formatINR } from '../lib/format';
import { Product } from '../types';
import ProductCard from '../components/ProductCard';

export default function Wishlist() {
  const { wishlistItems, toggleWishlist, addToCart } = useCart();
  const { navigateTo } = useNavigation();
  const [recommended, setRecommended] = useState<Product[]>([]);

  useEffect(() => {
    if (wishlistItems.length === 0 && isSupabaseConfigured) {
      productService
        .getProducts({ isNew: true, limit: 4 })
        .then((res) => setRecommended(res.products))
        .catch(() => {});
    }
  }, [wishlistItems.length]);

  const handleMoveToCart = async (e: React.MouseEvent, p: Product) => {
    e.stopPropagation();
    await addToCart(p, 1, p.colors?.[0], p.sizes?.[0]);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 min-h-screen font-sans">
      <div className="text-left border-b border-neutral-100 pb-6 mb-10">
        <h1 className="text-3xl font-extrabold text-neutral-900 tracking-tight">Wishlist</h1>
        <p className="text-xs text-neutral-500 font-light mt-1 font-mono uppercase">
          {wishlistItems.length} {wishlistItems.length === 1 ? 'item' : 'items'} saved
        </p>
      </div>

      {wishlistItems.length === 0 ? (
        <div className="space-y-14">
          <div className="bg-neutral-50 border border-neutral-100 rounded-3xl py-14 px-6 text-center max-w-md mx-auto space-y-4">
            <div className="bg-white p-3.5 rounded-full border border-neutral-200 w-fit mx-auto">
              <HeartOff className="h-6 w-6 text-neutral-400" />
            </div>
            <h2 className="text-base font-bold text-neutral-900">No saved items yet</h2>
            <p className="text-sm text-neutral-500 font-light">
              Save products while browsing to compare options or purchase later.
            </p>
            <button
              type="button"
              onClick={() => navigateTo('products')}
              className="bg-neutral-900 text-white rounded-xl py-2.5 px-6 text-xs font-semibold hover:bg-neutral-800 cursor-pointer transition"
            >
              Explore Products
            </button>
          </div>

          {recommended.length > 0 && (
            <div className="space-y-6 text-left">
              <h2 className="text-xl font-extrabold text-neutral-900 tracking-tight">
                Popular Right Now
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
                {recommended.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {wishlistItems.map((p) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              onClick={() => navigateTo('product-details', { productId: p.slug || p.id })}
              className="group border border-neutral-100 rounded-2xl overflow-hidden bg-white hover:shadow-md transition flex flex-col justify-between h-full cursor-pointer relative"
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleWishlist(p);
                }}
                className="absolute top-3 right-3 p-1.5 rounded-full bg-white/90 backdrop-blur-sm border border-neutral-150 text-neutral-400 hover:text-red-500 transition cursor-pointer shadow-sm z-10"
                aria-label={`Remove ${p.name} from wishlist`}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>

              <div>
                <div className="aspect-square bg-neutral-50 overflow-hidden">
                  <img
                    src={p.images?.[0] || FALLBACK_IMAGE}
                    alt={p.name}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = FALLBACK_IMAGE;
                    }}
                    className="h-full w-full object-cover group-hover:scale-105 transition duration-500"
                  />
                </div>

                <div className="p-4 space-y-1 text-left">
                  <span className="text-[10px] font-semibold text-neutral-400 uppercase tracking-widest">
                    {p.brand}
                  </span>
                  <h3 className="font-bold text-neutral-900 text-sm truncate">{p.name}</h3>
                  <div className="flex items-baseline gap-2">
                    <span className="text-xs font-bold font-mono text-neutral-950">{formatINR(p.price)}</span>
                    {p.originalPrice && p.originalPrice > p.price && (
                      <span className="text-[10px] text-neutral-400 line-through font-mono">
                        {formatINR(p.originalPrice)}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="p-4 pt-0 flex gap-2">
                <button
                  type="button"
                  disabled={p.stock === 0}
                  onClick={(e) => handleMoveToCart(e, p)}
                  className="flex-1 bg-neutral-900 hover:bg-neutral-800 disabled:bg-neutral-200 disabled:text-neutral-500 text-white py-2 px-3 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  {p.stock === 0 ? 'Sold Out' : 'Move to Cart'}
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigateTo('product-details', { productId: p.slug || p.id });
                  }}
                  className="bg-neutral-50 hover:bg-neutral-100 border border-neutral-150 text-neutral-700 p-2 rounded-xl cursor-pointer"
                  aria-label="View product details"
                >
                  <Eye className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
