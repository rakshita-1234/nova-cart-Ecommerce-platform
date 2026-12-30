import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Star, Heart, ShoppingBag, Eye } from 'lucide-react';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import { useNavigation } from '../context/NavigationContext';
import { FALLBACK_IMAGE, formatINR } from '../lib/format';

export default function ProductCard({ product }: { product: Product }) {
  const { addToCart, toggleWishlist, isInWishlist } = useCart();
  const { navigateTo } = useNavigation();
  const [isAdding, setIsAdding] = useState(false);

  const loved = isInWishlist(product.id);

  const handleAdd = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (product.stock <= 0 || isAdding) return;
    setIsAdding(true);
    await addToCart(
      product,
      1,
      product.colors?.[0],
      product.sizes?.[0]
    );
    setTimeout(() => setIsAdding(false), 900);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleWishlist(product);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3 }}
      transition={{ duration: 0.25 }}
      onClick={() => navigateTo('product-details', { productId: product.slug || product.id })}
      className="group relative bg-white border border-neutral-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition duration-300 flex flex-col justify-between h-full cursor-pointer font-sans"
    >
      <div>
        {/* BADGES & WISHLIST */}
        <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5 pointer-events-none">
          {product.isNew && (
            <span className="bg-neutral-900 text-white text-[9px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider">
              New
            </span>
          )}
          {product.discountPercentage && product.discountPercentage > 0 && (
            <span className="bg-red-600 text-white text-[9px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider">
              -{product.discountPercentage}%
            </span>
          )}
          {product.stock === 0 && (
            <span className="bg-neutral-700 text-white text-[9px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider">
              Out of Stock
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleWishlist}
          className="absolute top-3 right-3 z-10 p-1.5 rounded-full bg-white/90 backdrop-blur-sm border border-neutral-150 text-neutral-500 hover:text-red-500 hover:scale-105 transition cursor-pointer shadow-sm"
          aria-label={loved ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
        >
          <Heart className={`h-4 w-4 ${loved ? 'fill-red-500 text-red-500' : ''}`} />
        </button>

        {/* IMAGE */}
        <div className="relative aspect-square overflow-hidden bg-neutral-50 border-b border-neutral-50">
          <img
            src={product.images?.[0] || FALLBACK_IMAGE}
            alt={product.name}
            loading="lazy"
            onError={(e) => {
              (e.target as HTMLImageElement).src = FALLBACK_IMAGE;
            }}
            className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
          />
          <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
            <span className="bg-white/95 text-neutral-900 text-xs font-semibold px-3 py-1.5 rounded-xl flex items-center gap-1 shadow-sm transition transform translate-y-2 group-hover:translate-y-0">
              <Eye className="h-3.5 w-3.5" /> View Details
            </span>
          </div>
        </div>

        {/* CONTENT */}
        <div className="p-4 space-y-1 text-left">
          <div className="flex justify-between items-center text-[10px] font-medium text-neutral-500 uppercase tracking-wider gap-2">
            <span className="truncate">{product.brand}</span>
            <span className="truncate shrink-0 text-neutral-400">{product.category}</span>
          </div>

          <h3 className="font-semibold text-neutral-900 text-sm line-clamp-1 group-hover:text-neutral-700">
            {product.name}
          </h3>

          {/* RATING */}
          <div className="flex items-center gap-1 pt-0.5">
            <div className="flex text-amber-400" aria-label={`Rated ${product.rating} out of 5`}>
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`h-3 w-3 ${
                    i < Math.floor(product.rating) ? 'fill-amber-400 text-amber-400' : 'text-neutral-200'
                  }`}
                />
              ))}
            </div>
            <span className="text-[10px] text-neutral-500 font-mono font-medium">
              {product.rating > 0 ? product.rating.toFixed(1) : 'New'}
              {product.reviewCount > 0 ? ` (${product.reviewCount})` : ''}
            </span>
          </div>
        </div>
      </div>

      {/* FOOTER & ADD TO CART */}
      <div className="p-4 pt-0 text-left flex items-center justify-between gap-2">
        <div className="flex flex-col min-w-0">
          <span className="text-sm font-bold text-neutral-950 font-mono">{formatINR(product.price)}</span>
          {product.originalPrice && product.originalPrice > product.price && (
            <span className="text-[11px] text-neutral-400 line-through font-mono">
              {formatINR(product.originalPrice)}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleAdd}
          disabled={product.stock === 0}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer border shrink-0 ${
            product.stock === 0
              ? 'bg-neutral-50 text-neutral-400 border-neutral-150 cursor-not-allowed'
              : isAdding
              ? 'bg-green-50 text-green-700 border-green-200'
              : 'bg-neutral-900 text-white border-neutral-900 hover:bg-neutral-800'
          }`}
        >
          <ShoppingBag className="h-3.5 w-3.5" />
          {product.stock === 0 ? 'Sold Out' : isAdding ? 'Added' : 'Add'}
        </button>
      </div>
    </motion.div>
  );
}
