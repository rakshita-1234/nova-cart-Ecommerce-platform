import React, { useState, useEffect, useCallback } from 'react';
import {
  Star,
  Heart,
  ShoppingBag,
  Truck,
  RotateCcw,
  ShieldCheck,
  ChevronRight,
  Plus,
  Minus,
  Send,
  CheckCircle2,
  Award,
  MapPin,
  Zap,
  AlertCircle,
} from 'lucide-react';
import { productService } from '../services/product.service';
import { isSupabaseConfigured } from '../lib/supabase';
import { FALLBACK_IMAGE, formatINR, estimateDeliveryByPin } from '../lib/format';
import { Product, Review } from '../types';
import { useNavigation } from '../context/NavigationContext';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ProductCard from '../components/ProductCard';

export default function ProductDetails() {
  const { activeProductId, navigateTo } = useNavigation();
  const { addToCart, toggleWishlist, isInWishlist } = useCart();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  // Gallery
  const [selectedImg, setSelectedImg] = useState('');
  const [zoomStyle, setZoomStyle] = useState({ display: 'none', backgroundPosition: '0% 0%' });

  // Variants & quantity
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);

  // PIN-code check
  const [pinInput, setPinInput] = useState('');
  const [pinResult, setPinResult] = useState<ReturnType<typeof estimateDeliveryByPin> | null>(null);

  // Reviews
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(false);

  // Info tabs
  const [activeTab, setActiveTab] = useState<'specs' | 'shipping' | 'returns' | 'warranty'>('specs');

  const loadDetails = useCallback(async () => {
    if (!activeProductId) {
      setLoading(false);
      return;
    }
    if (!isSupabaseConfigured) {
      setLoading(false);
      setError('Supabase is not configured yet. Add your project credentials in .env to view products.');
      return;
    }

    setLoading(true);
    setError(null);
    setProduct(null);
    setSelectedColor('');
    setSelectedSize('');
    setQuantity(1);
    setPinResult(null);

    try {
      const prod = await productService.getProductById(activeProductId);
      if (!prod) {
        setError('not-found');
        return;
      }

      setProduct(prod);
      setSelectedImg(prod.images?.[0] || FALLBACK_IMAGE);
      if (prod.colors?.length) setSelectedColor(prod.colors[0]);
      if (prod.sizes?.length) setSelectedSize(prod.sizes[0]);

      const [revs, relData] = await Promise.all([
        productService.getReviewsForProduct(prod.id).catch(() => []),
        productService.getProducts({ category: prod.categorySlug, limit: 5 }).catch(() => ({ products: [] })),
      ]);

      setReviews(revs);
      setRelated(relData.products.filter((p) => p.id !== prod.id).slice(0, 4));
    } catch (err: any) {
      setError(err.message || 'Failed to load product details.');
    } finally {
      setLoading(false);
    }
  }, [activeProductId]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  if (!activeProductId) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
        <p className="text-sm text-neutral-500">No product selected.</p>
        <button
          type="button"
          onClick={() => navigateTo('products')}
          className="bg-neutral-900 text-white rounded-xl px-5 py-2.5 text-xs font-semibold cursor-pointer"
        >
          Browse Products
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 lg:grid-cols-2 gap-12 animate-pulse font-sans">
        <div className="aspect-square bg-neutral-100 rounded-3xl" />
        <div className="space-y-6 text-left">
          <div className="h-4 bg-neutral-100 rounded w-1/4" />
          <div className="h-10 bg-neutral-100 rounded w-3/4" />
          <div className="h-6 bg-neutral-100 rounded w-1/3" />
          <div className="h-32 bg-neutral-100 rounded w-full" />
        </div>
      </div>
    );
  }

  if (error || !product) {
    const isNotFound = error === 'not-found' || !product;
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center font-sans space-y-4">
        <AlertCircle className="h-8 w-8 text-amber-600 mx-auto" />
        <h2 className="text-2xl font-extrabold text-neutral-900 tracking-tight">
          {isNotFound ? 'Product Not Found' : 'Unable to Load Product'}
        </h2>
        <p className="text-sm text-neutral-500 leading-relaxed">
          {isNotFound
            ? 'This product may have been removed or the link may be outdated.'
            : error}
        </p>
        <div className="flex flex-wrap gap-3 justify-center pt-2">
          {!isNotFound && (
            <button
              type="button"
              onClick={loadDetails}
              className="bg-white border border-neutral-200 text-neutral-800 rounded-xl px-5 py-2.5 text-xs font-semibold hover:bg-neutral-50 cursor-pointer"
            >
              Retry
            </button>
          )}
          <button
            type="button"
            onClick={() => navigateTo('products')}
            className="bg-neutral-900 text-white rounded-xl px-5 py-2.5 text-xs font-semibold hover:bg-neutral-800 cursor-pointer"
          >
            Browse Catalog
          </button>
        </div>
      </div>
    );
  }

  const loved = isInWishlist(product.id);
  const matchedVariant = product.variants?.find(
    (v) => (v.color || '') === selectedColor && (v.size || '') === selectedSize
  );
  const availableStock = matchedVariant ? matchedVariant.stockQuantity : product.stock;
  const activePrice = matchedVariant?.priceOverride ?? product.price;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setZoomStyle({ display: 'block', backgroundPosition: `${x}% ${y}%` });
  };

  const handleAddBag = async () => {
    if (isAdding || availableStock <= 0) return;
    setIsAdding(true);
    await addToCart(product, quantity, selectedColor || undefined, selectedSize || undefined);
    setTimeout(() => setIsAdding(false), 1000);
  };

  const handleBuyNow = async () => {
    if (availableStock <= 0) return;
    await addToCart(product, quantity, selectedColor || undefined, selectedSize || undefined);
    if (!user) {
      navigateTo('login', { next: 'checkout' });
    } else {
      navigateTo('checkout');
    }
  };

  const handlePinCheck = (e: React.FormEvent) => {
    e.preventDefault();
    setPinResult(estimateDeliveryByPin(pinInput));
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim() || !user) return;
    setSubmittingReview(true);
    try {
      const saved = await productService.addReview(product.id, {
        userId: user.id,
        userName: user.name,
        rating: reviewRating,
        title: reviewTitle.trim(),
        comment: reviewComment.trim(),
      });
      setReviews((prev) => [saved, ...prev.filter((r) => r.userId !== user.id)]);
      setReviewComment('');
      setReviewTitle('');
      setReviewSuccess(true);
      showToast('Thank you! Your review has been published.', 'success');
      setTimeout(() => setReviewSuccess(false), 3000);
      // Reload product to pick up server-recalculated rating
      const refreshed = await productService.getProductById(product.id);
      if (refreshed) setProduct(refreshed);
    } catch (err: any) {
      showToast(err.message || 'Could not submit review.', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans min-h-screen text-neutral-800">
      {/* BREADCRUMBS */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs font-mono font-medium text-neutral-500 uppercase mb-8 text-left">
        <button type="button" onClick={() => navigateTo('home')} className="hover:text-neutral-900 cursor-pointer">
          Home
        </button>
        <ChevronRight className="h-3 w-3 shrink-0" />
        <button type="button" onClick={() => navigateTo('products')} className="hover:text-neutral-900 cursor-pointer">
          Shop
        </button>
        <ChevronRight className="h-3 w-3 shrink-0" />
        <button
          type="button"
          onClick={() => navigateTo('products', { categorySlug: product.categorySlug })}
          className="hover:text-neutral-900 cursor-pointer"
        >
          {product.category}
        </button>
        <ChevronRight className="h-3 w-3 shrink-0" />
        <span className="text-neutral-900 truncate max-w-[240px]">{product.name}</span>
      </nav>

      {/* MAIN PRODUCT SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-start">
        {/* GALLERY */}
        <div className="space-y-4">
          <div
            className="relative aspect-square bg-neutral-50 rounded-3xl overflow-hidden border border-neutral-100 cursor-zoom-in"
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setZoomStyle({ display: 'none', backgroundPosition: '0% 0%' })}
          >
            <img
              src={selectedImg || FALLBACK_IMAGE}
              alt={product.name}
              onError={(e) => {
                (e.target as HTMLImageElement).src = FALLBACK_IMAGE;
              }}
              className="w-full h-full object-cover"
            />
            <div
              className="absolute inset-0 pointer-events-none bg-no-repeat hidden md:block"
              style={{
                ...zoomStyle,
                backgroundImage: `url(${selectedImg || FALLBACK_IMAGE})`,
                backgroundSize: '200%',
              }}
            />
          </div>

          {product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {product.images.map((img, idx) => (
                <button
                  type="button"
                  key={idx}
                  onClick={() => setSelectedImg(img)}
                  className={`h-16 w-16 rounded-xl overflow-hidden border cursor-pointer transition shrink-0 ${
                    selectedImg === img
                      ? 'border-neutral-900 ring-2 ring-neutral-900/10'
                      : 'border-neutral-200 opacity-65 hover:opacity-100'
                  }`}
                  aria-label={`View image ${idx + 1}`}
                >
                  <img
                    src={img}
                    alt={`${product.name} view ${idx + 1}`}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = FALLBACK_IMAGE;
                    }}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* DETAILS & ACTIONS */}
        <div className="text-left space-y-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-neutral-50 text-neutral-700 border border-neutral-150 font-mono uppercase">
                <Award className="h-3 w-3" /> {product.brand}
              </span>
              <span className="text-[11px] text-neutral-400 font-mono">SKU: {product.sku}</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight leading-tight">
              {product.name}
            </h1>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <div className="flex text-amber-400">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < Math.floor(product.rating) ? 'fill-amber-400 text-amber-400' : 'text-neutral-200'
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs font-semibold text-neutral-900 font-mono">
                {product.rating > 0 ? product.rating.toFixed(1) : 'New'}
              </span>
              <span className="text-neutral-300">|</span>
              <span className="text-xs font-medium text-neutral-500 font-mono">
                {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
              </span>
              <span className="text-neutral-300">|</span>
              <span
                className={`text-xs font-semibold ${
                  availableStock === 0
                    ? 'text-red-600'
                    : availableStock <= 5
                    ? 'text-amber-700'
                    : 'text-green-700'
                }`}
              >
                {availableStock === 0
                  ? 'Out of Stock'
                  : availableStock <= 5
                  ? `Only ${availableStock} left`
                  : 'In Stock'}
              </span>
            </div>
          </div>

          {/* PRICE */}
          <div className="space-y-1 pt-2 border-t border-neutral-100">
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="text-2xl sm:text-3xl font-extrabold text-neutral-950 font-mono">
                {formatINR(activePrice)}
              </span>
              {product.originalPrice && product.originalPrice > activePrice && (
                <>
                  <span className="text-sm text-neutral-400 line-through font-mono">
                    MRP {formatINR(product.originalPrice)}
                  </span>
                  <span className="text-xs font-bold text-red-700 bg-red-50 border border-red-100 px-2 py-0.5 rounded-full">
                    {product.discountPercentage}% Off
                  </span>
                </>
              )}
            </div>
            <p className="text-[11px] text-neutral-400">
              GST (18%) and shipping calculated transparently at checkout.
            </p>
          </div>

          <p className="text-sm sm:text-base text-neutral-600 font-light leading-relaxed">
            {product.description}
          </p>

          {/* COLOR SELECTION */}
          {product.colors && product.colors.length > 0 && (
            <div className="space-y-2.5 pt-3 border-t border-neutral-100">
              <label className="text-xs font-bold uppercase tracking-wider text-neutral-900 block">
                Colour: <span className="font-semibold text-neutral-500">{selectedColor}</span>
              </label>
              <div className="flex gap-2 flex-wrap">
                {product.colors.map((color) => (
                  <button
                    type="button"
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`px-4 py-2 text-xs font-semibold rounded-xl border transition cursor-pointer ${
                      selectedColor === color
                        ? 'bg-neutral-900 text-white border-neutral-900 shadow-sm'
                        : 'bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-50'
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* SIZE / VARIANT SELECTION */}
          {product.sizes && product.sizes.length > 0 && (
            <div className="space-y-2.5">
              <label className="text-xs font-bold uppercase tracking-wider text-neutral-900 block">
                Size / Option: <span className="font-semibold text-neutral-500">{selectedSize}</span>
              </label>
              <div className="flex gap-2 flex-wrap">
                {product.sizes.map((size) => (
                  <button
                    type="button"
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`px-4 py-2 text-xs font-semibold rounded-xl border transition cursor-pointer ${
                      selectedSize === size
                        ? 'bg-neutral-900 text-white border-neutral-900 shadow-sm'
                        : 'bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-50'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* QUANTITY + CTA */}
          <div className="pt-4 border-t border-neutral-100 space-y-3">
            <div className="flex flex-col sm:flex-row gap-3 items-stretch">
              <div className="flex items-center justify-between border border-neutral-200 rounded-xl px-4 py-2.5 bg-neutral-50 sm:w-36">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                  className="text-neutral-600 hover:text-neutral-900 p-1 cursor-pointer disabled:opacity-30"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="font-mono text-sm font-bold text-neutral-900 px-2">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, availableStock), q + 1))}
                  disabled={quantity >= availableStock}
                  aria-label="Increase quantity"
                  className="text-neutral-600 hover:text-neutral-900 p-1 cursor-pointer disabled:opacity-30"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddBag}
                disabled={availableStock === 0 || isAdding}
                className={`flex-1 rounded-xl py-3 px-6 text-sm font-bold shadow-sm cursor-pointer border flex items-center justify-center gap-2 transition ${
                  availableStock === 0
                    ? 'bg-neutral-100 text-neutral-400 border-neutral-200 cursor-not-allowed'
                    : isAdding
                    ? 'bg-green-700 text-white border-green-700'
                    : 'bg-neutral-900 text-white border-neutral-900 hover:bg-neutral-800'
                }`}
              >
                {isAdding ? <CheckCircle2 className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />}
                {availableStock === 0 ? 'Out of Stock' : isAdding ? 'Added to Cart' : 'Add to Cart'}
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                className={`border rounded-xl px-4 py-3 flex items-center justify-center transition cursor-pointer ${
                  loved
                    ? 'text-red-500 border-red-200 bg-red-50'
                    : 'border-neutral-200 text-neutral-500 hover:bg-neutral-50 hover:text-red-500'
                }`}
                aria-label={loved ? 'Remove from wishlist' : 'Add to wishlist'}
              >
                <Heart className={`h-5 w-5 ${loved ? 'fill-red-500 text-red-500' : ''}`} />
              </button>
            </div>

            {availableStock > 0 && (
              <button
                type="button"
                onClick={handleBuyNow}
                className="w-full border border-neutral-900 bg-white hover:bg-neutral-50 text-neutral-900 rounded-xl py-3 text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Zap className="h-4 w-4" /> Buy Now
              </button>
            )}
          </div>

          {/* PIN-CODE DELIVERY CHECK */}
          <div className="bg-neutral-50 border border-neutral-150 rounded-2xl p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-neutral-900 uppercase tracking-wider">
              <MapPin className="h-4 w-4" /> Check Delivery Availability
            </div>
            <form onSubmit={handlePinCheck} className="flex gap-2">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="Enter 6-digit PIN code"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="flex-1 bg-white border border-neutral-200 rounded-xl px-3 py-2 text-xs font-mono outline-none focus:border-neutral-400"
              />
              <button
                type="submit"
                className="bg-neutral-900 text-white rounded-xl px-4 py-2 text-xs font-semibold hover:bg-neutral-800 cursor-pointer"
              >
                Check
              </button>
            </form>
            {pinResult && (
              <div className={`text-xs space-y-1 ${pinResult.serviceable ? 'text-green-800' : 'text-red-600'}`}>
                <p className="font-medium">{pinResult.message}</p>
                {pinResult.serviceable && (
                  <ul className="text-[11px] text-neutral-600 space-y-0.5">
                    <li>Standard delivery: <strong>{pinResult.standardDays}</strong> (Free on orders ₹999+)</li>
                    <li>Express delivery: <strong>{pinResult.expressDays}</strong> (₹199)</li>
                    <li>Cash on Delivery: <strong>{pinResult.codAvailable ? 'Available' : 'Prepaid only'}</strong></li>
                  </ul>
                )}
              </div>
            )}
          </div>

          {/* TABS */}
          <div className="pt-4 border-t border-neutral-100">
            <div className="flex border-b border-neutral-100 gap-5 text-xs sm:text-sm font-semibold mb-4 overflow-x-auto">
              {[
                { key: 'specs', label: 'Specifications' },
                { key: 'shipping', label: 'Shipping' },
                { key: 'returns', label: 'Returns' },
                { key: 'warranty', label: 'Warranty' },
              ].map((t) => (
                <button
                  type="button"
                  key={t.key}
                  onClick={() => setActiveTab(t.key as any)}
                  className={`pb-2.5 cursor-pointer border-b-2 transition whitespace-nowrap ${
                    activeTab === t.key
                      ? 'border-neutral-900 text-neutral-950 font-bold'
                      : 'border-transparent text-neutral-500 hover:text-neutral-900'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="text-xs text-neutral-600 leading-relaxed min-h-[96px]">
              {activeTab === 'specs' && (
                <div className="space-y-1.5">
                  {product.specifications && Object.keys(product.specifications).length > 0 ? (
                    Object.entries(product.specifications).map(([key, val]) => (
                      <div key={key} className="flex justify-between gap-4 py-1.5 border-b border-neutral-50">
                        <span className="font-semibold text-neutral-500">{key}</span>
                        <span className="text-neutral-900 font-mono font-medium text-right">{val}</span>
                      </div>
                    ))
                  ) : (
                    <p>Detailed technical specifications will be updated soon.</p>
                  )}
                </div>
              )}

              {activeTab === 'shipping' && (
                <div className="space-y-3">
                  <div className="flex gap-2.5 items-start">
                    <Truck className="h-4 w-4 text-neutral-900 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-neutral-900">Standard &amp; Express Shipping</p>
                      <p className="mt-0.5">
                        Free standard shipping across India on orders of ₹999 or more (₹99 below ₹999). Express shipping is available for ₹199.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'returns' && (
                <div className="flex gap-2.5 items-start">
                  <RotateCcw className="h-4 w-4 text-neutral-900 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-neutral-900">Returns &amp; Exchanges</p>
                    <p className="mt-0.5">
                      Eligible unused items in original packaging can be requested for return within 7 days of delivery from your Order History page.
                    </p>
                  </div>
                </div>
              )}

              {activeTab === 'warranty' && (
                <div className="flex gap-2.5 items-start">
                  <ShieldCheck className="h-4 w-4 text-neutral-900 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-neutral-900">Warranty Coverage</p>
                    <p className="mt-0.5">
                      {product.warrantyInfo || 'Standard manufacturer defect coverage applies. Refer to your GST invoice for warranty claim dates.'}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* REVIEWS */}
      <section className="py-16 mt-16 border-t border-neutral-100 grid grid-cols-1 lg:grid-cols-3 gap-12 text-left">
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-neutral-900 tracking-tight">Customer Reviews</h2>

          <div className="bg-neutral-50 border border-neutral-100 rounded-3xl p-6 text-center space-y-2">
            <p className="text-5xl font-extrabold text-neutral-900 font-mono">
              {product.rating > 0 ? product.rating.toFixed(1) : '—'}
            </p>
            <div className="flex justify-center text-amber-400">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`h-4 w-4 ${
                    i < Math.floor(product.rating) ? 'fill-amber-400 text-amber-400' : 'text-neutral-200'
                  }`}
                />
              ))}
            </div>
            <p className="text-xs text-neutral-500 font-mono uppercase tracking-wider">
              {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
            </p>
          </div>

          {user ? (
            <form onSubmit={handleReviewSubmit} className="border border-neutral-200 rounded-3xl p-6 bg-white space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900">Write a Review</h3>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">
                  Rating
                </label>
                <div className="flex gap-1.5 text-amber-400">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setReviewRating(idx + 1)}
                      aria-label={`Rate ${idx + 1} stars`}
                      className="p-0.5 hover:scale-110 transition cursor-pointer"
                    >
                      <Star
                        className={`h-5 w-5 ${
                          idx < reviewRating ? 'fill-amber-400 text-amber-400' : 'text-neutral-200'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">
                  Title (Optional)
                </label>
                <input
                  type="text"
                  placeholder="Summary headline"
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-150 rounded-xl px-3 py-2 text-xs outline-none focus:border-neutral-400"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">
                  Your Review
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Share your honest experience with this product..."
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-150 rounded-2xl p-3 text-xs outline-none focus:border-neutral-400 resize-none"
                />
              </div>

              {reviewSuccess && (
                <div className="flex items-center gap-1.5 text-green-700 bg-green-50 border border-green-100 p-2.5 rounded-xl text-xs font-semibold">
                  <CheckCircle2 className="h-4 w-4" /> Review published successfully!
                </div>
              )}

              <button
                type="submit"
                disabled={submittingReview}
                className="w-full bg-neutral-900 text-white rounded-2xl py-3 text-xs font-semibold hover:bg-neutral-800 transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Send className="h-3.5 w-3.5" />
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          ) : (
            <div className="bg-neutral-50 border border-neutral-100 rounded-3xl p-6 text-center text-xs text-neutral-500 space-y-3">
              <p>Sign in to share a review for this product.</p>
              <button
                type="button"
                onClick={() => navigateTo('login')}
                className="bg-neutral-900 text-white rounded-xl px-4 py-2 font-semibold hover:bg-neutral-800 cursor-pointer"
              >
                Sign In
              </button>
            </div>
          )}
        </div>

        <div className="lg:col-span-2 space-y-5">
          <h3 className="text-xl font-bold text-neutral-900 tracking-tight">Recent Reviews</h3>
          {reviews.length === 0 ? (
            <p className="text-sm text-neutral-500 font-light py-6">
              No reviews yet. Be the first to review this product.
            </p>
          ) : (
            <div className="space-y-4">
              {reviews.map((r) => (
                <div key={r.id} className="border border-neutral-100 rounded-2xl p-5 bg-white text-left space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-xs font-bold text-neutral-950">{r.userName}</h4>
                        {r.verifiedPurchase && (
                          <span className="text-[10px] font-semibold text-green-700 bg-green-50 border border-green-100 px-2 py-0.5 rounded-full">
                            Verified Purchase
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-neutral-400 font-mono">
                        {new Date(r.date).toLocaleDateString('en-IN')}
                      </p>
                    </div>
                    <div className="flex text-amber-400 shrink-0">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-3 w-3 ${
                            i < r.rating ? 'fill-amber-400 text-amber-400' : 'text-neutral-200'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  {r.title && <p className="text-xs font-semibold text-neutral-900">{r.title}</p>}
                  <p className="text-xs text-neutral-600 font-light leading-relaxed">{r.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* RELATED PRODUCTS */}
      {related.length > 0 && (
        <section className="py-16 mt-8 border-t border-neutral-100 text-left space-y-8">
          <div className="space-y-1.5">
            <span className="font-mono text-xs font-semibold tracking-widest text-neutral-400 uppercase">
              More in {product.category}
            </span>
            <h2 className="text-2xl font-extrabold text-neutral-900 tracking-tight">Related Products</h2>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
