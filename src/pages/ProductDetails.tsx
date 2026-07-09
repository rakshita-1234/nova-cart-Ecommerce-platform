import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Star, Heart, ShoppingBag, Truck, RotateCcw, ShieldCheck, ChevronRight, Plus, Minus, Send, CheckCircle2, Award
} from 'lucide-react';
import { api } from '../lib/api';
import { productService } from '../services/product.service';
import { Product, Review } from '../types';
import { useNavigation } from '../context/NavigationContext';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';

export default function ProductDetails() {
  const { activeProductId, navigateTo } = useNavigation();
  const { addToCart, toggleWishlist, isInWishlist } = useCart();
  const { user } = useAuth();

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  // Gallery
  const [selectedImg, setSelectedImg] = useState('');
  const [zoomStyle, setZoomStyle] = useState({ display: 'none', backgroundPosition: '0% 0%' });

  // Selected Options
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);

  // Review Form
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(false);

  // Accordions
  const [activeTab, setActiveTab] = useState<'specs' | 'shipping' | 'returns'>('specs');

  // Load product details
  useEffect(() => {
    if (!activeProductId) return;

    async function loadDetails() {
      setLoading(true);
      setProduct(null);
      setError(null);
      setSelectedImg('');
      setSelectedColor('');
      setSelectedSize('');
      setQuantity(1);
      try {
        const prod = await productService.getProductById(activeProductId);
        if (!prod) {
          throw new Error('Product not found');
        }

        // Safely parse rating
        prod.rating = typeof prod.rating === 'string' ? parseFloat(prod.rating) : prod.rating;

        setProduct(prod);
        setSelectedImg(prod.images?.[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80');
        if (prod.colors && Array.isArray(prod.colors) && prod.colors.length) {
          setSelectedColor(prod.colors[0]);
        }
        if (prod.sizes && Array.isArray(prod.sizes) && prod.sizes.length) {
          setSelectedSize(prod.sizes[0]);
        }

        // Load reviews safely
        try {
          const revs = await productService.getReviewsForProduct(activeProductId);
          setReviews(revs || []);
        } catch (revErr) {
          console.warn('Failed to load product reviews', revErr);
          setReviews([]);
        }

        // Load related products safely
        try {
          const relData = await productService.getProducts({ category: prod.category, limit: 5 });
          const filtered = (relData?.products || []).filter(p => p.id !== activeProductId).slice(0, 4);
          // Safely parse ratings for related products
          filtered.forEach(p => {
            p.rating = typeof p.rating === 'string' ? parseFloat(p.rating) : p.rating;
          });
          setRelated(filtered);
        } catch (relErr) {
          console.warn('Failed to load related products', relErr);
          setRelated([]);
        }
      } catch (err: any) {
        setError(err?.message || 'Failed to load product details');
        console.error('Failed to load product details', err);
      } finally {
        setLoading(false);
      }
    }
    loadDetails();
  }, [activeProductId]);

  if (!activeProductId) {
    return <div className="py-20 text-center text-sm text-neutral-500">No active product selected.</div>;
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 grid grid-cols-1 md:grid-cols-2 gap-12 animate-pulse font-sans">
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
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center font-sans">
        <div className="space-y-4">
          <h2 className="text-2xl font-extrabold text-neutral-900 tracking-tight">
            {error ? 'Error Loading Product' : 'Product Not Found'}
          </h2>
          <p className="text-sm text-neutral-500 leading-relaxed">
            {error || 'The product you are looking for does not exist or has been removed.'}
          </p>
          <button
            onClick={() => navigateTo('home')}
            className="w-full bg-neutral-900 text-white rounded-xl py-3 text-xs font-bold hover:bg-neutral-800 transition cursor-pointer"
          >
            Go Back Home
          </button>
        </div>
      </div>
    );
  }

  const loved = isInWishlist(product.id);

  // Handle image magnifier zoom
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setZoomStyle({
      display: 'block',
      backgroundPosition: `${x}% ${y}%`
    });
  };

  const handleMouseLeave = () => {
    setZoomStyle({ display: 'none', backgroundPosition: '0% 0%' });
  };

  const handleAddBag = () => {
    if (isAdding) return;
    setIsAdding(true);
    addToCart(product, quantity, selectedColor || undefined, selectedSize || undefined);
    setTimeout(() => {
      setIsAdding(false);
    }, 1500);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim() || !product) return;

    setSubmittingReview(true);
    try {
      const newReview = await productService.addReview(product.id, {
        productId: product.id,
        rating: reviewRating,
        comment: reviewComment,
        userId: user?.id || 'anonymous',
        userName: user?.name || 'Verified Customer'
      });

      // Append and refresh stats
      setReviews((prev) => [newReview, ...prev]);
      // Update local product average rating representation
      const totalRating = reviews.reduce((acc, r) => acc + r.rating, 0) + reviewRating;
      const count = reviews.length + 1;
      setProduct({
        ...product,
        rating: Number((totalRating / count).toFixed(1)),
        reviewCount: count
      });

      setReviewComment('');
      setReviewSuccess(true);
      setTimeout(() => setReviewSuccess(false), 3000);
    } catch (err) {
      console.error('Failed to submit review', err);
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans min-h-screen text-neutral-800">
      
      {/* 1. BREADCRUMBS */}
      <div className="flex items-center gap-1.5 text-xs font-mono font-medium text-neutral-450 uppercase mb-8 text-left">
        <button onClick={() => navigateTo('home')} className="hover:text-neutral-900 cursor-pointer">Home</button>
        <ChevronRight className="h-3 w-3" />
        <button onClick={() => navigateTo('products')} className="hover:text-neutral-900 cursor-pointer">Shop</button>
        <ChevronRight className="h-3 w-3" />
        <button onClick={() => navigateTo('products', { categorySlug: product.category.toLowerCase() })} className="hover:text-neutral-900 cursor-pointer">{product.category}</button>
        <ChevronRight className="h-3 w-3" />
        <span className="text-neutral-900 truncate max-w-[200px]">{product.name}</span>
      </div>

      {/* 2. MAIN LAYOUT COLLATERALS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-start">
        
        {/* LEFT ASPECT: GALLERY & THUMBNAILS */}
        <div className="space-y-4">
          
          {/* PRIMARY ZOOM PREVIEW */}
          <div 
            className="relative aspect-square bg-neutral-50 rounded-3xl overflow-hidden border border-neutral-100 cursor-zoom-in"
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
          >
            <img 
              src={selectedImg || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80'} 
              alt={product.name} 
              onError={(e) => {
                const fallback = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80';
                setSelectedImg(fallback);
                (e.target as HTMLImageElement).src = fallback;
              }}
              className="w-full h-full object-cover"
            />
            {/* LENS MAGNIFIER */}
            <div 
              className="absolute inset-0 pointer-events-none bg-no-repeat bg-cover hidden md:block"
              style={{
                ...zoomStyle,
                backgroundImage: `url(${selectedImg || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80'})`,
                backgroundSize: '200%'
              }}
            />
          </div>

          {/* MULTI THUMBNAILS */}
          {product.images && product.images.length > 1 && (
            <div className="flex gap-3">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImg(img)}
                  className={`h-16 w-16 rounded-xl overflow-hidden border cursor-pointer transition ${
                    selectedImg === img ? 'border-neutral-900 ring-2 ring-neutral-900/10' : 'border-neutral-200 opacity-60 hover:opacity-100'
                  }`}
                >
                  <img 
                    src={img} 
                    alt="thumbnail" 
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80';
                    }}
                    className="h-full w-full object-cover" 
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT ASPECT: ORDER FORMS & INFO */}
        <div className="text-left space-y-6">
          
          <div className="space-y-2">
            {/* BRAND */}
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-neutral-50 text-neutral-600 border border-neutral-100 font-mono uppercase">
              <Award className="h-3 w-3" /> {product.brand}
            </span>
            
            <h1 className="text-2xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight leading-tight">
              {product.name}
            </h1>

            {/* RATING SCORE */}
            <div className="flex items-center gap-2 pt-1">
              <div className="flex text-amber-400">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star 
                    key={i} 
                    className={`h-4 w-4 ${i < Math.floor(product.rating) ? 'fill-amber-400 text-amber-400' : 'text-neutral-200'}`} 
                  />
                ))}
              </div>
              <span className="text-xs font-semibold text-neutral-900 font-mono">{product.rating}</span>
              <span className="text-neutral-400 font-light text-xs">|</span>
              <span className="text-xs font-medium text-neutral-500 font-mono">{reviews.length} written apprasials</span>
            </div>
          </div>

          {/* PRICING ROW */}
          <div className="flex items-baseline gap-3 pt-2 border-t border-neutral-50">
            <span className="text-2xl sm:text-3xl font-extrabold text-neutral-950 font-mono">${product.price}</span>
            {product.originalPrice && (
              <>
                <span className="text-sm text-neutral-400 line-through font-mono">${product.originalPrice}</span>
                <span className="text-xs font-bold text-red-600 bg-red-50 border border-red-100 px-2 py-0.5 rounded-full">
                  Save {product.discountPercentage}%
                </span>
              </>
            )}
          </div>

          {/* COMPACT DESCRIPTION */}
          <p className="text-sm sm:text-base text-neutral-500 font-light leading-relaxed">
            {product.description}
          </p>

          {/* VARIANTS - COLORS */}
          {product.colors && product.colors.length > 0 && (
            <div className="space-y-2.5 pt-4 border-t border-neutral-50">
              <label className="text-xs font-bold uppercase tracking-wider text-neutral-900">Selected Color: <span className="font-semibold text-neutral-500">{selectedColor}</span></label>
              <div className="flex gap-2">
                {product.colors.map((color) => (
                  <button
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

          {/* VARIANTS - SIZES / CAPACITY */}
          {product.sizes && product.sizes.length > 0 && (
            <div className="space-y-2.5 pt-4">
              <label className="text-xs font-bold uppercase tracking-wider text-neutral-900">Selected Option: <span className="font-semibold text-neutral-500">{selectedSize}</span></label>
              <div className="flex gap-2 flex-wrap">
                {product.sizes.map((size) => (
                  <button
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

          {/* QUANTITY & ACTIONS TRIGGER */}
          <div className="pt-6 border-t border-neutral-50 flex flex-col sm:flex-row gap-4 items-stretch">
            
            {/* QUANTITY PANEL */}
            <div className="flex items-center justify-between border border-neutral-200 rounded-xl px-4 py-3 bg-neutral-50 sm:w-36">
              <button 
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="text-neutral-500 hover:text-neutral-900 p-1 cursor-pointer disabled:opacity-30"
                disabled={quantity <= 1}
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="font-mono text-sm font-bold text-neutral-900 px-3">{quantity}</span>
              <button 
                onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                className="text-neutral-500 hover:text-neutral-900 p-1 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            {/* ADD BAG BUTTON */}
            <button
              id="add-to-bag-btn"
              onClick={handleAddBag}
              disabled={product.stock === 0 || isAdding}
              className={`flex-1 rounded-xl py-3 px-6 text-sm font-bold shadow-lg cursor-pointer border select-none flex items-center justify-center gap-2 transition-all duration-300 ${
                product.stock === 0
                  ? 'bg-neutral-50 text-neutral-400 border-neutral-100 cursor-not-allowed shadow-none'
                  : isAdding
                  ? 'bg-green-700 text-white border-green-700 shadow-none scale-98'
                  : 'bg-neutral-900 text-white border-transparent hover:bg-neutral-850 hover:shadow-xl'
              }`}
            >
              {isAdding ? <CheckCircle2 className="h-4 w-4 animate-bounce" /> : <ShoppingBag className="h-4 w-4" />}
              {product.stock === 0 ? 'Out of Stock' : isAdding ? 'Added to Bag!' : 'Add to Shopping Bag'}
            </button>

            {/* WISHLIST BUTTON */}
            <button
              onClick={() => toggleWishlist(product)}
              className={`border rounded-xl px-4 py-3 flex items-center justify-center transition-all duration-300 cursor-pointer ${
                loved 
                  ? 'text-red-500 border-red-100 bg-red-50/50 shadow-sm' 
                  : 'border-neutral-200 text-neutral-500 hover:bg-neutral-50 hover:text-red-500'
              }`}
              aria-label={loved ? "Remove from Wishlist" : "Add to Wishlist"}
            >
              <Heart className={`h-5 w-5 transition-transform duration-300 ${loved ? 'fill-red-500 text-red-500 scale-110' : 'scale-100'}`} />
            </button>
          </div>

          {/* 3. TABS ACCORDION FOR SPECS / SHIPPING / RETURNS */}
          <div className="pt-8 border-t border-neutral-100">
            <div className="flex border-b border-neutral-100 gap-6 text-sm font-semibold mb-4">
              <button 
                onClick={() => setActiveTab('specs')}
                className={`pb-2.5 cursor-pointer border-b-2 transition ${activeTab === 'specs' ? 'border-neutral-900 text-neutral-950 font-bold' : 'border-transparent text-neutral-450 hover:text-neutral-900'}`}
              >
                Specifications
              </button>
              <button 
                onClick={() => setActiveTab('shipping')}
                className={`pb-2.5 cursor-pointer border-b-2 transition ${activeTab === 'shipping' ? 'border-neutral-900 text-neutral-950 font-bold' : 'border-transparent text-neutral-450 hover:text-neutral-900'}`}
              >
                Shipping
              </button>
              <button 
                onClick={() => setActiveTab('returns')}
                className={`pb-2.5 cursor-pointer border-b-2 transition ${activeTab === 'returns' ? 'border-neutral-900 text-neutral-950 font-bold' : 'border-transparent text-neutral-450 hover:text-neutral-900'}`}
              >
                Return Policy
              </button>
            </div>

            <div className="text-xs text-neutral-500 leading-relaxed min-h-[100px]">
              {activeTab === 'specs' && (
                <div className="space-y-1.5 font-sans">
                  {product.specifications && Object.keys(product.specifications).length > 0 ? (
                    Object.entries(product.specifications).map(([key, val]) => (
                      <div key={key} className="flex justify-between py-1 border-b border-neutral-50">
                        <span className="font-semibold text-neutral-500">{key}</span>
                        <span className="text-neutral-900 font-mono font-medium">{val}</span>
                      </div>
                    ))
                  ) : (
                    <p>No details specifications provided for this product.</p>
                  )}
                </div>
              )}

              {activeTab === 'shipping' && (
                <div className="space-y-3">
                  <div className="flex gap-2.5 items-start">
                    <Truck className="h-4 w-4 text-neutral-900 flex-shrink-0" />
                    <div>
                      <p className="font-semibold text-neutral-900 text-xs">Complimentary Worldwide Transit</p>
                      <p className="mt-0.5">We provide free shipping to any destination globally for orders exceeding $150. Delivery generally takes 3-5 business days.</p>
                    </div>
                  </div>
                  <div className="flex gap-2.5 items-start">
                    <ShieldCheck className="h-4 w-4 text-neutral-900 flex-shrink-0" />
                    <div>
                      <p className="font-semibold text-neutral-900 text-xs">Double-Walled Protection Packaging</p>
                      <p className="mt-0.5">All electronics items ship within customized rigid aluminum or dual-walled heavy structural sleeves with thermal protectors.</p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'returns' && (
                <div className="space-y-3">
                  <div className="flex gap-2.5 items-start">
                    <RotateCcw className="h-4 w-4 text-neutral-900 flex-shrink-0" />
                    <div>
                      <p className="font-semibold text-neutral-900 text-xs">30-Day Pure Return Guarantee</p>
                      <p className="mt-0.5">If you are not 100% satisfied with your premium upgrade, return the product within 30 days of purchase for a direct refund.</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* 3. REVIEWS & RATINGS SUBMISSION BLOCK */}
      <section className="py-16 mt-16 border-t border-neutral-100 grid grid-cols-1 lg:grid-cols-3 gap-12 text-left">
        
        {/* SCORE BREAKDOWN */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-neutral-900 tracking-tight">Customer Appraisals</h3>
          
          <div className="bg-neutral-50 border border-neutral-100 rounded-3xl p-6 text-center space-y-2">
            <p className="text-5xl font-extrabold text-neutral-900 font-mono">{product.rating}</p>
            <div className="flex justify-center text-amber-400">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className={`h-4 w-4 ${i < Math.floor(product.rating) ? 'fill-amber-400 text-amber-400' : 'text-neutral-200'}`} />
              ))}
            </div>
            <p className="text-xs text-neutral-450 font-mono font-medium uppercase tracking-wider">{reviews.length} reviews verified on-chain</p>
          </div>

          {/* WRITE REVIEW FORM (AUTHENTICATED ONLY) */}
          {user ? (
            <form onSubmit={handleReviewSubmit} className="border border-neutral-150 rounded-3xl p-6 bg-white space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-900">Submit an Appraisal</h4>
              
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">Your Rating</label>
                <div className="flex gap-1.5 text-amber-400">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setReviewRating(idx + 1)}
                      className="p-1 hover:scale-110 transition cursor-pointer"
                    >
                      <Star className={`h-5 w-5 ${idx < reviewRating ? 'fill-amber-400 text-amber-400' : 'text-neutral-200'}`} />
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">Your Comment</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Share details of your experience with this premium drop..."
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-100 rounded-2xl p-3 text-xs outline-none focus:border-neutral-300 transition text-neutral-800 font-sans leading-relaxed resize-none"
                />
              </div>

              {reviewSuccess && (
                <div className="flex items-center gap-1.5 text-green-600 bg-green-50 border border-green-100 p-2.5 rounded-xl text-xs font-semibold">
                  <CheckCircle2 className="h-4 w-4" /> Apprasial published successfully!
                </div>
              )}

              <button
                type="submit"
                disabled={submittingReview}
                className="w-full bg-neutral-900 text-white rounded-2xl py-3 text-xs font-semibold hover:bg-neutral-800 transition cursor-pointer select-none flex items-center justify-center gap-1.5"
              >
                <Send className="h-3.5 w-3.5" />
                {submittingReview ? 'Submitting...' : 'Post Appraisal'}
              </button>
            </form>
          ) : (
            <div className="bg-neutral-50 border border-neutral-100 rounded-3xl p-6 text-center text-xs text-neutral-450 leading-relaxed font-light space-y-3">
              <p>You must be authenticated to write verified product appraisals.</p>
              <button onClick={() => navigateTo('login')} className="bg-neutral-900 text-white rounded-xl px-4 py-2 font-semibold hover:bg-neutral-800 cursor-pointer">
                Log In
              </button>
            </div>
          )}

        </div>

        {/* FEED LIST */}
        <div className="lg:col-span-2 space-y-6">
          <h3 className="text-xl font-bold text-neutral-900 tracking-tight">Verified Comments</h3>
          
          {reviews.length === 0 ? (
            <p className="text-sm text-neutral-400 font-light py-6">Be the first to submit a verified comment for this product.</p>
          ) : (
            <div className="space-y-4 max-h-[420px] overflow-y-auto pr-2">
              {reviews.map((r) => (
                <div key={r.id} className="border border-neutral-100 rounded-2xl p-4 bg-white text-left space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-neutral-950">{r.userName}</h4>
                      <p className="text-[9px] text-neutral-450 font-mono">{new Date(r.date).toLocaleDateString()}</p>
                    </div>
                    <div className="flex text-amber-400">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className={`h-3 w-3 ${i < r.rating ? 'fill-amber-400 text-amber-400' : 'text-neutral-250'}`} />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-neutral-600 font-light leading-relaxed">"{r.comment}"</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. RELATED PRODUCTS GRID */}
      {related.length > 0 && (
        <section className="py-16 mt-16 border-t border-neutral-100 text-left space-y-8">
          <div className="space-y-2">
            <span className="font-mono text-xs font-semibold tracking-widest text-neutral-450 uppercase">Explore Collections</span>
            <h2 className="text-2xl font-extrabold text-neutral-900 tracking-tight">Related Premium Upgrades</h2>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

    </div>
  );
}
