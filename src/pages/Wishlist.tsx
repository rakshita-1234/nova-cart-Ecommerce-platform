import React from 'react';
import { motion } from 'motion/react';
import { Heart, Trash2, ShoppingBag, Eye, HeartOff } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useNavigation } from '../context/NavigationContext';

export default function Wishlist() {
  const { wishlistItems, toggleWishlist, addToCart } = useCart();
  const { navigateTo } = useNavigation();

  const handleAddBag = (e: React.MouseEvent, p: any) => {
    e.stopPropagation();
    addToCart(p, 1);
    // Visual feedback
    const btn = e.currentTarget as HTMLButtonElement;
    const originalText = btn.innerHTML;
    btn.innerHTML = '✓ Added';
    btn.classList.add('bg-green-700', 'border-green-700');
    setTimeout(() => {
      btn.innerHTML = originalText;
      btn.classList.remove('bg-green-700', 'border-green-700');
    }, 1000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 min-h-screen font-sans">
      
      {/* HEADER ROW */}
      <div className="text-left border-b border-neutral-100 pb-6 mb-10">
        <h1 className="text-3xl font-extrabold text-neutral-900 tracking-tight">Wishlist Collection</h1>
        <p className="text-xs text-neutral-400 font-light mt-1 font-mono uppercase">
          {wishlistItems.length} items currently saved to list
        </p>
      </div>

      {wishlistItems.length === 0 ? (
        <div className="bg-neutral-50 border border-neutral-100 rounded-3xl py-16 px-4 text-center max-w-md mx-auto space-y-4">
          <div className="bg-white/80 p-3.5 rounded-full border border-neutral-150 w-fit mx-auto">
            <HeartOff className="h-6 w-6 text-neutral-400" />
          </div>
          <p className="text-sm text-neutral-500 font-light">Your wishlist is empty. Browse the shop to save items.</p>
          <button 
            onClick={() => navigateTo('products')} 
            className="bg-neutral-900 text-white rounded-xl py-2 px-6 text-xs font-semibold hover:bg-neutral-800 cursor-pointer transition"
          >
            Explore Upgrades
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {wishlistItems.map((p) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={() => navigateTo('product-details', { productId: p.id })}
              className="group border border-neutral-100 rounded-2xl overflow-hidden bg-white hover:shadow-md transition flex flex-col justify-between h-full cursor-pointer relative"
            >
              {/* REMOVE QUICK ICON */}
              <button
                onClick={(e) => { e.stopPropagation(); toggleWishlist(p); }}
                className="absolute top-3 right-3 p-1.5 rounded-full bg-white/90 backdrop-blur-sm border border-neutral-150 text-neutral-400 hover:text-red-500 transition cursor-pointer shadow-sm z-10"
                aria-label="Remove from Wishlist"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>

              <div>
                <div className="aspect-square bg-neutral-50 overflow-hidden relative">
                  <img 
                    src={p.images?.[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80'} 
                    alt={p.name} 
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80';
                    }}
                    className="h-full w-full object-cover group-hover:scale-105 transition duration-500" 
                  />
                </div>

                <div className="p-4 space-y-1 text-left">
                  <span className="text-[9px] font-semibold text-neutral-400 uppercase tracking-widest">{p.brand}</span>
                  <h3 className="font-bold text-neutral-900 text-sm truncate">{p.name}</h3>
                  <div className="text-xs font-bold font-mono text-neutral-950">${p.price}</div>
                </div>
              </div>

              {/* ACTIONS */}
              <div className="p-4 pt-0 text-left flex gap-2">
                <button
                  onClick={(e) => handleAddBag(e, p)}
                  className="flex-1 bg-neutral-900 hover:bg-neutral-800 text-white py-2 px-3 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <ShoppingBag className="h-3.5 w-3.5" /> Bag
                </button>
                <button
                  onClick={() => navigateTo('product-details', { productId: p.id })}
                  className="bg-neutral-50 hover:bg-neutral-100 border border-neutral-100 text-neutral-700 p-2 rounded-xl text-xs cursor-pointer"
                  aria-label="View Details"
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
