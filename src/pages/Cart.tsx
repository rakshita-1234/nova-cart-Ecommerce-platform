import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  Tag,
  HelpCircle,
  AlertCircle,
  X,
  ShoppingCart,
  Bookmark,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useNavigation } from '../context/NavigationContext';
import { useAuth } from '../context/AuthContext';
import { productService } from '../services/product.service';
import { isSupabaseConfigured } from '../lib/supabase';
import { FALLBACK_IMAGE, FREE_SHIPPING_THRESHOLD, formatINR } from '../lib/format';
import { Product } from '../types';
import ProductCard from '../components/ProductCard';

export default function Cart() {
  const {
    cartItems,
    savedForLaterItems,
    removeFromCart,
    updateQuantity,
    saveForLater,
    moveToCartFromSaved,
    subtotal,
    discountAmount,
    tax,
    shippingFee,
    total,
    appliedCoupon,
    couponError,
    applyCoupon,
    removeCoupon,
  } = useCart();
  const { navigateTo } = useNavigation();
  const { user } = useAuth();

  const [couponInput, setCouponInput] = useState('');
  const [applying, setApplying] = useState(false);
  const [recommended, setRecommended] = useState<Product[]>([]);

  useEffect(() => {
    if (cartItems.length === 0 && isSupabaseConfigured) {
      productService
        .getProducts({ featured: true, limit: 4 })
        .then((res) => setRecommended(res.products))
        .catch(() => {});
    }
  }, [cartItems.length]);

  const handleCouponSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setApplying(true);
    const ok = await applyCoupon(couponInput.trim());
    if (ok) setCouponInput('');
    setApplying(false);
  };

  const handleCheckoutClick = () => {
    if (!user) {
      navigateTo('login', { next: 'checkout' });
    } else {
      navigateTo('checkout');
    }
  };

  const amountToFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - Math.max(0, subtotal - discountAmount));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 min-h-screen font-sans">
      <div className="text-left border-b border-neutral-100 pb-6 mb-10">
        <h1 className="text-3xl font-extrabold text-neutral-900 tracking-tight">Shopping Cart</h1>
        <p className="text-xs text-neutral-500 font-light mt-1 font-mono uppercase">
          Review items, apply coupons, and view GST breakdown
        </p>
      </div>

      {cartItems.length === 0 ? (
        <div className="space-y-14">
          <div className="bg-neutral-50 border border-neutral-100 rounded-3xl py-14 px-6 text-center max-w-md mx-auto space-y-4">
            <div className="bg-white p-3.5 rounded-full border border-neutral-200 w-fit mx-auto">
              <ShoppingCart className="h-6 w-6 text-neutral-400" />
            </div>
            <h2 className="text-base font-bold text-neutral-900">Your cart is empty</h2>
            <p className="text-sm text-neutral-500 font-light">
              Explore our catalog and add items to begin checkout.
            </p>
            <button
              type="button"
              onClick={() => navigateTo('products')}
              className="bg-neutral-900 text-white rounded-xl py-2.5 px-6 text-xs font-semibold hover:bg-neutral-800 cursor-pointer transition"
            >
              Browse Products
            </button>
          </div>

          {recommended.length > 0 && (
            <div className="space-y-6 text-left">
              <h2 className="text-xl font-extrabold text-neutral-900 tracking-tight">
                Recommended For You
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
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* ITEMS LIST */}
          <div className="lg:col-span-2 space-y-4">
            {amountToFreeShipping > 0 && (
              <div className="bg-neutral-50 border border-neutral-200 rounded-2xl px-4 py-3 text-xs text-neutral-700 text-left">
                Add <strong className="font-mono">{formatINR(amountToFreeShipping)}</strong> more to unlock{' '}
                <strong>Free Standard Shipping</strong> across India.
              </div>
            )}

            <AnimatePresence>
              {cartItems.map((item) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-white border border-neutral-100 rounded-2xl p-4 flex flex-col sm:flex-row gap-4 sm:items-center text-left hover:shadow-sm transition"
                >
                  <div className="flex gap-4 items-center flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => navigateTo('product-details', { productId: item.slug || item.productId })}
                      className="h-20 w-20 bg-neutral-50 border border-neutral-100 rounded-xl overflow-hidden shrink-0 cursor-pointer"
                    >
                      <img
                        src={item.image || FALLBACK_IMAGE}
                        alt={item.name}
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = FALLBACK_IMAGE;
                        }}
                        className="h-full w-full object-cover"
                      />
                    </button>

                    <div className="flex-1 space-y-1 min-w-0">
                      <button
                        type="button"
                        onClick={() => navigateTo('product-details', { productId: item.slug || item.productId })}
                        className="font-bold text-neutral-900 text-sm truncate hover:text-neutral-700 cursor-pointer block max-w-full text-left"
                      >
                        {item.name}
                      </button>

                      <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-[10px] text-neutral-500 font-mono uppercase font-semibold">
                        {item.color && <span>Colour: {item.color}</span>}
                        {item.size && <span>Option: {item.size}</span>}
                        <span>{formatINR(item.price)} each</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => saveForLater(item.id)}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-neutral-500 hover:text-neutral-900 cursor-pointer pt-1"
                      >
                        <Bookmark className="h-3 w-3" /> Save for later
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 border-t sm:border-t-0 border-neutral-100 pt-3 sm:pt-0">
                    <div className="flex items-center border border-neutral-200 rounded-lg bg-neutral-50 px-2 py-1">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        aria-label="Decrease quantity"
                        className="text-neutral-600 hover:text-neutral-900 p-0.5 cursor-pointer disabled:opacity-30"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="font-mono text-xs font-bold text-neutral-900 px-2.5">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        disabled={item.quantity >= item.maxStock}
                        aria-label="Increase quantity"
                        className="text-neutral-600 hover:text-neutral-900 p-0.5 cursor-pointer disabled:opacity-30"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="text-right min-w-[85px]">
                      <div className="text-sm font-bold font-mono text-neutral-950">
                        {formatINR(item.price * item.quantity)}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      className="p-1.5 rounded-lg border border-neutral-150 text-neutral-400 hover:text-red-500 hover:bg-red-50 cursor-pointer transition"
                      aria-label={`Remove ${item.name} from cart`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* SUMMARY SIDEBAR */}
          <div className="space-y-6">
            {/* COUPON */}
            <div className="border border-neutral-150 bg-neutral-50 rounded-2xl p-5 text-left space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-900 flex items-center gap-1.5">
                <Tag className="h-4 w-4" /> Coupon Code
              </h2>

              {appliedCoupon ? (
                <div className="bg-green-50 border border-green-200 rounded-xl p-3 flex justify-between items-center text-xs text-green-800 font-semibold gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Tag className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">
                      <strong className="font-mono">{appliedCoupon.code}</strong> applied (
                      {appliedCoupon.discountType === 'percentage'
                        ? `${appliedCoupon.value}% off`
                        : `${formatINR(appliedCoupon.value)} off`}
                      )
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    aria-label="Remove coupon"
                    className="p-0.5 rounded-full hover:bg-green-100 text-green-700 cursor-pointer shrink-0"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <form onSubmit={handleCouponSubmit} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. WELCOME500"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    className="flex-1 bg-white border border-neutral-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-neutral-400 uppercase font-mono"
                  />
                  <button
                    type="submit"
                    disabled={applying}
                    className="bg-neutral-900 text-white rounded-xl px-4 py-2 text-xs font-semibold hover:bg-neutral-800 cursor-pointer disabled:opacity-50"
                  >
                    {applying ? 'Checking...' : 'Apply'}
                  </button>
                </form>
              )}

              {couponError && (
                <p className="text-[11px] font-medium text-red-600 flex items-center gap-1">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" /> {couponError}
                </p>
              )}

              <p className="text-[11px] text-neutral-500 leading-relaxed">
                Try <strong className="font-mono text-neutral-700">NOVACART10</strong> (10% off above ₹1,999) or{' '}
                <strong className="font-mono text-neutral-700">WELCOME500</strong> (₹500 off above ₹2,499).
              </p>
            </div>

            {/* ORDER SUMMARY */}
            <div className="border border-neutral-150 rounded-3xl p-6 bg-white space-y-4 shadow-sm text-left">
              <h2 className="text-sm font-extrabold text-neutral-900 uppercase">Order Summary</h2>

              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between text-neutral-600 py-1">
                  <span>Subtotal</span>
                  <span className="font-mono font-medium">{formatINR(subtotal)}</span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex justify-between text-green-700 font-semibold py-1">
                    <span>Coupon Discount</span>
                    <span className="font-mono">-{formatINR(discountAmount)}</span>
                  </div>
                )}

                <div className="flex justify-between text-neutral-600 py-1">
                  <span className="flex items-center gap-1">
                    GST (18%) <HelpCircle className="h-3 w-3 text-neutral-400" />
                  </span>
                  <span className="font-mono font-medium">{formatINR(tax)}</span>
                </div>

                <div className="flex justify-between text-neutral-600 py-1 border-b border-neutral-100 pb-3">
                  <span>Estimated Shipping</span>
                  <span className="font-mono font-medium">
                    {shippingFee === 0 ? (
                      <strong className="text-green-700 uppercase">Free</strong>
                    ) : (
                      formatINR(shippingFee)
                    )}
                  </span>
                </div>

                <div className="flex justify-between text-neutral-950 font-bold text-base pt-2 font-mono">
                  <span>Estimated Total</span>
                  <span>{formatINR(total)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCheckoutClick}
                className="w-full bg-neutral-900 hover:bg-neutral-800 text-white py-3.5 rounded-xl text-xs font-bold transition cursor-pointer flex items-center justify-center gap-1.5 shadow-sm mt-2 uppercase tracking-wider"
              >
                Proceed to Checkout <ArrowRight className="h-4 w-4" />
              </button>

              <p className="text-[11px] text-neutral-400 leading-relaxed text-center pt-1">
                Final prices, stock availability, GST, and discounts are re-verified securely on the server when placing your order.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* SAVED FOR LATER */}
      {savedForLaterItems.length > 0 && (
        <section className="mt-16 pt-10 border-t border-neutral-100 space-y-5 text-left">
          <h2 className="text-lg font-extrabold text-neutral-900">
            Saved for Later ({savedForLaterItems.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedForLaterItems.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-neutral-150 rounded-2xl p-4 flex gap-3 items-center"
              >
                <img
                  src={item.image || FALLBACK_IMAGE}
                  alt={item.name}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = FALLBACK_IMAGE;
                  }}
                  className="h-16 w-16 rounded-xl object-cover bg-neutral-50 shrink-0"
                />
                <div className="flex-1 min-w-0 space-y-1">
                  <p className="text-xs font-bold text-neutral-900 truncate">{item.name}</p>
                  <p className="text-xs font-mono text-neutral-600">{formatINR(item.price)}</p>
                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => moveToCartFromSaved(item.id)}
                      className="text-[11px] font-semibold bg-neutral-900 text-white px-2.5 py-1 rounded-lg cursor-pointer hover:bg-neutral-800"
                    >
                      Move to Cart
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      className="text-[11px] font-medium text-neutral-500 hover:text-red-600 px-2 py-1 cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
