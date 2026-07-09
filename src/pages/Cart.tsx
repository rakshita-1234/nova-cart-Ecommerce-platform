import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShoppingBag, Trash2, Plus, Minus, ArrowRight, Tag, HelpCircle, AlertCircle, X, ShoppingCart
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useNavigation } from '../context/NavigationContext';
import { useAuth } from '../context/AuthContext';

export default function Cart() {
  const { 
    cartItems, removeFromCart, updateQuantity, subtotal, discountAmount, tax, shippingFee, total,
    appliedCoupon, couponError, applyCoupon, removeCoupon
  } = useCart();
  const { navigateTo } = useNavigation();
  const { user } = useAuth();

  const [couponInput, setCouponInput] = useState('');
  const [applying, setApplying] = useState(false);

  const handleCouponSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;

    setApplying(true);
    const success = await applyCoupon(couponInput.trim());
    if (success) {
      setCouponInput('');
    }
    setApplying(false);
  };

  const handleCheckoutClick = () => {
    if (!user) {
      // Unauthenticated -> redirect to login with a memo of intention
      navigateTo('login', { productId: 'checkout' });
    } else {
      navigateTo('checkout');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 min-h-screen font-sans">
      
      {/* HEADER SECTION */}
      <div className="text-left border-b border-neutral-100 pb-6 mb-10">
        <h1 className="text-3xl font-extrabold text-neutral-900 tracking-tight">Shopping Cart</h1>
        <p className="text-xs text-neutral-400 font-light mt-1 font-mono uppercase">
          Review your selection prior to checking out
        </p>
      </div>

      {cartItems.length === 0 ? (
        <div className="bg-neutral-50 border border-neutral-100 rounded-3xl py-16 px-4 text-center max-w-md mx-auto space-y-4">
          <div className="bg-white/80 p-3.5 rounded-full border border-neutral-150 w-fit mx-auto">
            <ShoppingCart className="h-6 w-6 text-neutral-400" />
          </div>
          <p className="text-sm text-neutral-500 font-light">Your shopping cart is empty. Browse products to get started.</p>
          <button 
            onClick={() => navigateTo('products')} 
            className="bg-neutral-900 text-white rounded-xl py-2 px-6 text-xs font-semibold hover:bg-neutral-800 cursor-pointer transition"
          >
            Go Shop
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* ITEMS LISTING TABLE */}
          <div className="lg:col-span-2 space-y-4">
            <AnimatePresence>
              {cartItems.map((item) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-white border border-neutral-100 rounded-2xl p-4 flex gap-4 items-center text-left hover:shadow-sm transition"
                >
                  {/* PRODUCT PREVIEW */}
                  <div 
                    onClick={() => navigateTo('product-details', { productId: item.productId })}
                    className="h-20 w-20 bg-neutral-50 border border-neutral-50 rounded-xl overflow-hidden flex-shrink-0 cursor-pointer"
                  >
                    <img 
                      src={item.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80'} 
                      alt={item.name} 
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80';
                      }}
                      className="h-full w-full object-cover" 
                    />
                  </div>

                  {/* DETAILS */}
                  <div className="flex-1 space-y-1 min-w-0">
                    <h3 
                      onClick={() => navigateTo('product-details', { productId: item.productId })}
                      className="font-bold text-neutral-900 text-sm truncate hover:text-neutral-700 cursor-pointer"
                    >
                      {item.name}
                    </h3>
                    
                    <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-neutral-450 font-mono uppercase font-semibold">
                      {item.color && <span>Color: {item.color}</span>}
                      {item.size && <span>Size: {item.size}</span>}
                      <span>Unit Price: ${item.price}</span>
                    </div>
                  </div>

                  {/* CONTROLS */}
                  <div className="flex flex-col sm:flex-row items-center gap-4 flex-shrink-0">
                    {/* QUANTITY TOGGLER */}
                    <div className="flex items-center border border-neutral-200 rounded-lg bg-neutral-50 px-2 py-1">
                      <button 
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="text-neutral-500 hover:text-neutral-900 p-0.5 cursor-pointer disabled:opacity-30"
                        disabled={item.quantity <= 1}
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="font-mono text-xs font-bold text-neutral-900 px-2">{item.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="text-neutral-500 hover:text-neutral-900 p-0.5 cursor-pointer"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>

                    <div className="text-right min-w-[70px]">
                      <div className="text-sm font-bold font-mono text-neutral-950">${item.price * item.quantity}</div>
                    </div>

                    {/* DELETE */}
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="p-1.5 rounded-lg border border-neutral-100 text-neutral-400 hover:text-red-500 hover:bg-neutral-50 cursor-pointer transition"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* CHECKOUT SIDEBAR SUMMARY */}
          <div className="space-y-6">
            
            {/* COUPON CARD */}
            <div className="border border-neutral-100 bg-neutral-50 rounded-2xl p-5 text-left space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900 flex items-center gap-1.5">
                <Tag className="h-4 w-4" /> Coupon / Discount Codes
              </h3>
              
              {appliedCoupon ? (
                <div className="bg-green-50 border border-green-100 rounded-xl p-3 flex justify-between items-center text-xs text-green-800 font-semibold">
                  <div className="flex items-center gap-1.5">
                    <Tag className="h-3.5 w-3.5" />
                    <span>Applied: <strong className="font-mono">{appliedCoupon.code}</strong> (-{appliedCoupon.discountType === 'percentage' ? `${appliedCoupon.value}%` : `$${appliedCoupon.value}`})</span>
                  </div>
                  <button onClick={removeCoupon} className="p-0.5 rounded-full hover:bg-green-100 text-green-600 cursor-pointer">
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <form onSubmit={handleCouponSubmit} className="flex gap-2">
                  <input
                    type="text"
                    required
                    placeholder="e.g. WELCOME20"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    className="flex-1 bg-white border border-neutral-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-neutral-300 transition uppercase font-mono"
                  />
                  <button
                    type="submit"
                    disabled={applying}
                    className="bg-neutral-900 text-white rounded-xl px-4 py-2 text-xs font-semibold hover:bg-neutral-850 cursor-pointer"
                  >
                    {applying ? 'Applying...' : 'Apply'}
                  </button>
                </form>
              )}

              {couponError && (
                <p className="text-[10px] font-semibold text-red-600 flex items-center gap-1">
                  <AlertCircle className="h-3.5 w-3.5" /> {couponError}
                </p>
              )}

              <p className="text-[10px] text-neutral-400 leading-relaxed font-light">
                Try codes: <strong className="font-mono text-neutral-500">WELCOME20</strong> ($20 Off) or <strong className="font-mono text-neutral-500">NOVACART10</strong> (10% Off).
              </p>
            </div>

            {/* TOTALS CARD */}
            <div className="border border-neutral-100 rounded-3xl p-6 bg-white space-y-4 shadow-sm text-left">
              <h3 className="text-sm font-extrabold text-neutral-900 uppercase">Order Summary</h3>
              
              <div className="space-y-2.5 text-xs">
                
                <div className="flex justify-between text-neutral-500 py-1">
                  <span>Cart Subtotal</span>
                  <span className="font-mono font-medium">${subtotal}</span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex justify-between text-red-600 font-semibold py-1">
                    <span>Promo Coupon Discount</span>
                    <span className="font-mono">-${discountAmount}</span>
                  </div>
                )}

                <div className="flex justify-between text-neutral-500 py-1">
                  <span className="flex items-center gap-1">Estimated Taxes (8%) <HelpCircle className="h-3 w-3 text-neutral-400" /></span>
                  <span className="font-mono font-medium">${tax}</span>
                </div>

                <div className="flex justify-between text-neutral-500 py-1 border-b border-neutral-100 pb-3">
                  <span>Estimated Shipping</span>
                  <span className="font-mono font-medium">
                    {shippingFee === 0 ? <strong className="text-green-600 uppercase">Free</strong> : `$${shippingFee}`}
                  </span>
                </div>

                <div className="flex justify-between text-neutral-950 font-bold text-base pt-2 font-mono">
                  <span>Order Grand Total</span>
                  <span>${total}</span>
                </div>

              </div>

              {/* CHECKOUT TRIGGERS */}
              <button
                onClick={handleCheckoutClick}
                className="w-full bg-neutral-900 hover:bg-neutral-850 text-white py-3.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1.5 shadow-lg mt-4 uppercase tracking-wider"
              >
                Secure Checkout <ArrowRight className="h-4 w-4" />
              </button>

              <p className="text-[10px] text-neutral-450 leading-relaxed text-center font-light pt-2">
                NovaCart secures all sensitive data with 256-bit on-chain encryption protocols.
              </p>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
