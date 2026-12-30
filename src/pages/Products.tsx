import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  List,
  Search,
  ChevronRight,
  X,
  ArrowUpDown,
  SlidersHorizontal,
  RotateCcw,
  LayoutGrid,
  AlertCircle,
} from 'lucide-react';
import { productService } from '../services/product.service';
import { isSupabaseConfigured } from '../lib/supabase';
import { FALLBACK_IMAGE, formatINR } from '../lib/format';
import { Product, Category } from '../types';
import { useNavigation } from '../context/NavigationContext';
import ProductCard from '../components/ProductCard';

function readInitialFilters() {
  const params = new URLSearchParams(window.location.search);
  return {
    search: params.get('search') || '',
    category: params.get('category') || params.get('categorySlug') || '',
    brand: params.get('brand') || '',
    rating: params.get('rating') || '',
    minPrice: params.get('minPrice') || '',
    maxPrice: params.get('maxPrice') || '',
    inStock: params.get('inStock') === '1',
    sort: params.get('sort') || 'featured',
    page: Math.max(1, Number(params.get('p') || 1)),
  };
}

export default function Products() {
  const { navigateTo, replaceQueryParams, activeCategorySlug, activeSearch } = useNavigation();

  const initial = readInitialFilters();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [search, setSearch] = useState(initial.search);
  const [selectedCategory, setSelectedCategory] = useState(initial.category);
  const [selectedBrand, setSelectedBrand] = useState(initial.brand);
  const [selectedRating, setSelectedRating] = useState(initial.rating);
  const [minPrice, setMinPrice] = useState(initial.minPrice);
  const [maxPrice, setMaxPrice] = useState(initial.maxPrice);
  const [inStockOnly, setInStockOnly] = useState(initial.inStock);
  const [sort, setSort] = useState(initial.sort);
  const [page, setPage] = useState(initial.page);
  const [limit] = useState(12);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);

  // Sync external navigation (Navbar search, Mega Menu, Popstate back/forward)
  useEffect(() => {
    const urlState = readInitialFilters();
    setSearch(urlState.search);
    setSelectedCategory(urlState.category);
    setSelectedBrand(urlState.brand);
    setSelectedRating(urlState.rating);
    setMinPrice(urlState.minPrice);
    setMaxPrice(urlState.maxPrice);
    setInStockOnly(urlState.inStock);
    setSort(urlState.sort);
    setPage(urlState.page);
  }, [activeCategorySlug, activeSearch]);

  // Listen for browser popstate to re-sync all filters
  useEffect(() => {
    const handlePop = () => {
      const urlState = readInitialFilters();
      setSearch(urlState.search);
      setSelectedCategory(urlState.category);
      setSelectedBrand(urlState.brand);
      setSelectedRating(urlState.rating);
      setMinPrice(urlState.minPrice);
      setMaxPrice(urlState.maxPrice);
      setInStockOnly(urlState.inStock);
      setSort(urlState.sort);
      setPage(urlState.page);
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileFiltersOpen(false);
    };
    window.addEventListener('popstate', handlePop);
    window.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('popstate', handlePop);
      window.removeEventListener('keydown', handleEsc);
    };
  }, []);

  // Load categories & brands once
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    Promise.all([productService.getCategories(), productService.getBrands()])
      .then(([cats, brandList]) => {
        setCategories(cats);
        setBrands(brandList);
      })
      .catch((err) => console.error('Failed to load catalog metadata:', err));
  }, []);

  // Synchronize current filter state to URL query string
  useEffect(() => {
    replaceQueryParams({
      search: search.trim() || undefined,
      category: selectedCategory || undefined,
      brand: selectedBrand || undefined,
      rating: selectedRating || undefined,
      minPrice: minPrice || undefined,
      maxPrice: maxPrice || undefined,
      inStock: inStockOnly ? '1' : undefined,
      sort: sort !== 'featured' ? sort : undefined,
      p: page > 1 ? String(page) : undefined,
    });
  }, [search, selectedCategory, selectedBrand, selectedRating, minPrice, maxPrice, inStockOnly, sort, page, replaceQueryParams]);

  const fetchFiltered = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      setError('Supabase is not configured yet. Add your project credentials in .env to browse products.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await productService.getProducts({
        page,
        limit,
        sort,
        search,
        category: selectedCategory,
        brand: selectedBrand,
        rating: selectedRating,
        minPrice,
        maxPrice,
        inStock: inStockOnly,
      });
      setProducts(data.products);
      setTotalPages(data.pagination.totalPages);
      setTotalProducts(data.pagination.total);
    } catch (err: any) {
      setError(err.message || 'Failed to load products.');
    } finally {
      setLoading(false);
    }
  }, [search, selectedCategory, selectedBrand, selectedRating, minPrice, maxPrice, inStockOnly, sort, page, limit]);

  useEffect(() => {
    fetchFiltered();
  }, [fetchFiltered]);

  const handleReset = () => {
    setSearch('');
    setSelectedCategory('');
    setSelectedBrand('');
    setSelectedRating('');
    setMinPrice('');
    setMaxPrice('');
    setInStockOnly(false);
    setSort('featured');
    setPage(1);
  };

  const activeCategoryName =
    categories.find((c) => c.slug.toLowerCase() === selectedCategory.toLowerCase())?.name ||
    selectedCategory;

  const activeChips: { label: string; onRemove: () => void }[] = [];
  if (search.trim()) activeChips.push({ label: `Search: "${search.trim()}"`, onRemove: () => { setSearch(''); setPage(1); } });
  if (selectedCategory) activeChips.push({ label: `Category: ${activeCategoryName}`, onRemove: () => { setSelectedCategory(''); setPage(1); } });
  if (selectedBrand) activeChips.push({ label: `Brand: ${selectedBrand}`, onRemove: () => { setSelectedBrand(''); setPage(1); } });
  if (selectedRating) activeChips.push({ label: `Rating: ${selectedRating}+ ★`, onRemove: () => { setSelectedRating(''); setPage(1); } });
  if (minPrice) activeChips.push({ label: `Min: ${formatINR(minPrice)}`, onRemove: () => { setMinPrice(''); setPage(1); } });
  if (maxPrice) activeChips.push({ label: `Max: ${formatINR(maxPrice)}`, onRemove: () => { setMaxPrice(''); setPage(1); } });
  if (inStockOnly) activeChips.push({ label: 'In Stock Only', onRemove: () => { setInStockOnly(false); setPage(1); } });

  const FilterControls = (
    <div className="space-y-6 text-left">
      {/* SEARCH */}
      <div className="space-y-2">
        <label htmlFor="catalog-search" className="text-xs font-bold uppercase tracking-wider text-neutral-900 block">
          Search Catalog
        </label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
          <input
            id="catalog-search"
            type="search"
            placeholder="Name or brand..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full bg-neutral-50 border border-neutral-150 rounded-xl pl-9 pr-8 py-2.5 text-xs text-neutral-800 outline-none focus:border-neutral-400 transition"
          />
          {search && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setPage(1);
              }}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full hover:bg-neutral-200 cursor-pointer"
            >
              <X className="h-3 w-3 text-neutral-500" />
            </button>
          )}
        </div>
      </div>

      {/* IN STOCK TOGGLE */}
      <label className="flex items-center justify-between gap-2 bg-neutral-50 border border-neutral-150 rounded-xl px-3 py-2.5 cursor-pointer select-none">
        <span className="text-xs font-semibold text-neutral-800">In Stock Only</span>
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={(e) => {
            setInStockOnly(e.target.checked);
            setPage(1);
          }}
          className="h-4 w-4 accent-neutral-900 rounded cursor-pointer"
        />
      </label>

      {/* CLEAR ALL */}
      <button
        type="button"
        onClick={handleReset}
        className="w-full bg-white border border-neutral-200 hover:bg-neutral-50 text-neutral-800 rounded-xl py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
      >
        <RotateCcw className="h-3.5 w-3.5" /> Clear All Filters
      </button>

      {/* CATEGORIES */}
      <div className="space-y-3 pt-4 border-t border-neutral-100">
        <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900">Category</h3>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('');
              setPage(1);
            }}
            className={`w-full text-left py-1.5 px-2.5 rounded-lg text-xs font-medium transition cursor-pointer flex items-center justify-between ${
              selectedCategory === ''
                ? 'bg-neutral-900 text-white font-bold'
                : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'
            }`}
          >
            <span>All Categories</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
          {categories.map((cat) => (
            <button
              type="button"
              key={cat.id}
              onClick={() => {
                setSelectedCategory(cat.slug);
                setPage(1);
              }}
              className={`w-full text-left py-1.5 px-2.5 rounded-lg text-xs font-medium transition cursor-pointer flex items-center justify-between ${
                selectedCategory.toLowerCase() === cat.slug.toLowerCase()
                  ? 'bg-neutral-900 text-white font-bold'
                  : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'
              }`}
            >
              <span>{cat.name}</span>
              <span className={`font-mono text-[10px] ${selectedCategory.toLowerCase() === cat.slug.toLowerCase() ? 'text-neutral-300' : 'text-neutral-400'}`}>
                {cat.productCount ?? 0}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* BRANDS */}
      {brands.length > 0 && (
        <div className="space-y-3 pt-4 border-t border-neutral-100">
          <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900">Brand</h3>
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => {
                setSelectedBrand('');
                setPage(1);
              }}
              className={`w-full text-left py-1.5 px-2.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                selectedBrand === ''
                  ? 'bg-neutral-900 text-white font-bold'
                  : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'
              }`}
            >
              All Brands
            </button>
            {brands.map((brand) => (
              <button
                type="button"
                key={brand}
                onClick={() => {
                  setSelectedBrand(brand);
                  setPage(1);
                }}
                className={`w-full text-left py-1.5 px-2.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                  selectedBrand.toLowerCase() === brand.toLowerCase()
                    ? 'bg-neutral-900 text-white font-bold'
                    : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'
                }`}
              >
                {brand}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* PRICE RANGE (INR) */}
      <div className="space-y-3 pt-4 border-t border-neutral-100">
        <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900">Price Range (₹)</h3>
        <div className="flex gap-2 items-center">
          <input
            type="number"
            min="0"
            placeholder="Min ₹"
            aria-label="Minimum price in INR"
            value={minPrice}
            onChange={(e) => {
              setMinPrice(e.target.value);
              setPage(1);
            }}
            className="w-1/2 bg-neutral-50 border border-neutral-150 rounded-xl px-2.5 py-2 text-xs text-neutral-800 outline-none focus:border-neutral-400 transition"
          />
          <span className="text-neutral-400 text-xs">–</span>
          <input
            type="number"
            min="0"
            placeholder="Max ₹"
            aria-label="Maximum price in INR"
            value={maxPrice}
            onChange={(e) => {
              setMaxPrice(e.target.value);
              setPage(1);
            }}
            className="w-1/2 bg-neutral-50 border border-neutral-150 rounded-xl px-2.5 py-2 text-xs text-neutral-800 outline-none focus:border-neutral-400 transition"
          />
        </div>
      </div>

      {/* RATING */}
      <div className="space-y-3 pt-4 border-t border-neutral-100">
        <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900">Minimum Rating</h3>
        <div className="space-y-1">
          {['4.5', '4.0', '3.5'].map((r) => (
            <button
              type="button"
              key={r}
              onClick={() => {
                setSelectedRating(selectedRating === r ? '' : r);
                setPage(1);
              }}
              className={`w-full text-left py-1.5 px-2.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                selectedRating === r
                  ? 'bg-neutral-900 text-white font-bold'
                  : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-950'
              }`}
            >
              {r}+ Stars
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans min-h-screen">
      {/* HEADER */}
      <div className="text-left border-b border-neutral-100 pb-6 mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 tracking-tight">
            {search.trim()
              ? `Results for "${search.trim()}"`
              : selectedCategory
              ? activeCategoryName
              : 'Shop All Products'}
          </h1>
          <p className="text-xs text-neutral-500 font-light mt-1 font-mono uppercase">
            {totalProducts} {totalProducts === 1 ? 'product' : 'products'} found
          </p>
        </div>

        <button
          type="button"
          onClick={() => setMobileFiltersOpen(true)}
          className="lg:hidden bg-neutral-900 text-white flex items-center justify-center gap-2 rounded-xl py-2.5 px-4 text-xs font-semibold cursor-pointer w-full sm:w-auto"
        >
          <SlidersHorizontal className="h-4 w-4" /> Filters
          {activeChips.length > 0 && (
            <span className="bg-white text-neutral-900 rounded-full px-1.5 py-0.5 text-[10px] font-mono font-bold">
              {activeChips.length}
            </span>
          )}
        </button>
      </div>

      {/* ACTIVE FILTER CHIPS */}
      {activeChips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 mb-6 text-left">
          {activeChips.map((chip) => (
            <button
              type="button"
              key={chip.label}
              onClick={chip.onRemove}
              className="inline-flex items-center gap-1.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 text-xs font-medium px-3 py-1.5 rounded-full transition cursor-pointer"
            >
              {chip.label}
              <X className="h-3 w-3 text-neutral-500" />
            </button>
          ))}
          <button
            type="button"
            onClick={handleReset}
            className="text-xs font-semibold text-neutral-500 hover:text-neutral-900 underline px-2 py-1 cursor-pointer"
          >
            Clear All
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* DESKTOP SIDEBAR */}
        <aside className="hidden lg:block">{FilterControls}</aside>

        {/* RESULTS AREA */}
        <div className="lg:col-span-3 space-y-6">
          {/* TOOLBAR */}
          <div className="bg-neutral-50 border border-neutral-100 rounded-2xl p-3 flex flex-wrap items-center justify-between gap-3 text-neutral-800">
            <div className="flex items-center gap-2">
              <label htmlFor="catalog-sort" className="text-[11px] font-semibold text-neutral-500 font-mono uppercase">
                Sort By
              </label>
              <div className="relative">
                <select
                  id="catalog-sort"
                  value={sort}
                  onChange={(e) => {
                    setSort(e.target.value);
                    setPage(1);
                  }}
                  className="bg-white border border-neutral-200 rounded-xl text-xs font-semibold pl-3 pr-8 py-2 appearance-none outline-none cursor-pointer focus:border-neutral-400"
                >
                  <option value="featured">Featured</option>
                  <option value="price-low-high">Price: Low to High</option>
                  <option value="price-high-low">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                  <option value="newest">Newest</option>
                </select>
                <ArrowUpDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-neutral-400 pointer-events-none" />
              </div>
            </div>

            <div className="flex items-center gap-1 border border-neutral-200 rounded-xl bg-white p-1">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg transition cursor-pointer ${
                  viewMode === 'grid' ? 'bg-neutral-900 text-white' : 'text-neutral-400 hover:text-neutral-900'
                }`}
                aria-label="Grid view"
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-lg transition cursor-pointer ${
                  viewMode === 'list' ? 'bg-neutral-900 text-white' : 'text-neutral-400 hover:text-neutral-900'
                }`}
                aria-label="List view"
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* CONTENT */}
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="h-80 bg-neutral-100 animate-pulse rounded-2xl" />
              ))}
            </div>
          ) : error ? (
            <div className="bg-neutral-50 border border-neutral-200 rounded-3xl py-16 px-4 text-center space-y-4">
              <AlertCircle className="h-7 w-7 text-amber-600 mx-auto" />
              <p className="text-xs text-neutral-600 max-w-md mx-auto">{error}</p>
              <button
                type="button"
                onClick={fetchFiltered}
                className="bg-neutral-900 text-white px-5 py-2 rounded-xl text-xs font-semibold hover:bg-neutral-800 cursor-pointer"
              >
                Retry
              </button>
            </div>
          ) : products.length === 0 ? (
            <div className="bg-neutral-50 border border-neutral-100 rounded-3xl py-16 px-4 text-center space-y-4">
              <p className="text-sm font-semibold text-neutral-800">
                {search.trim()
                  ? `No products matched "${search.trim()}"`
                  : 'No products match the selected filters.'}
              </p>
              <p className="text-xs text-neutral-500 max-w-md mx-auto">
                Try broadening your price range, switching categories, or clearing active filters to explore the full catalog.
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="bg-neutral-900 text-white px-5 py-2.5 rounded-xl text-xs font-semibold hover:bg-neutral-800 cursor-pointer"
              >
                Clear All Filters
              </button>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {products.map((p) => (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  onClick={() => navigateTo('product-details', { productId: p.slug || p.id })}
                  className="bg-white border border-neutral-100 rounded-2xl p-4 flex flex-col sm:flex-row gap-4 sm:gap-6 items-start sm:items-center text-left hover:shadow-md transition cursor-pointer"
                >
                  <img
                    src={p.images?.[0] || FALLBACK_IMAGE}
                    alt={p.name}
                    loading="lazy"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = FALLBACK_IMAGE;
                    }}
                    className="h-24 w-24 object-cover rounded-xl border border-neutral-100 bg-neutral-50 shrink-0"
                  />
                  <div className="flex-1 space-y-1 min-w-0">
                    <span className="text-[10px] font-semibold text-neutral-400 uppercase tracking-widest">
                      {p.brand} · {p.category}
                    </span>
                    <h3 className="font-bold text-neutral-900 text-sm">{p.name}</h3>
                    <p className="text-xs text-neutral-500 font-light line-clamp-2">
                      {p.shortDescription || p.description}
                    </p>
                    <div className="flex items-baseline gap-2 pt-1">
                      <span className="text-sm font-bold font-mono text-neutral-950">{formatINR(p.price)}</span>
                      {p.originalPrice && p.originalPrice > p.price && (
                        <span className="text-xs text-neutral-400 line-through font-mono">
                          {formatINR(p.originalPrice)}
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="bg-neutral-900 text-white px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer shrink-0 hover:bg-neutral-800"
                  >
                    View Details
                  </button>
                </motion.div>
              ))}
            </div>
          )}

          {/* PAGINATION */}
          {totalPages > 1 && (
            <div className="pt-8 border-t border-neutral-100 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="bg-neutral-50 hover:bg-neutral-100 disabled:opacity-40 border border-neutral-200 px-4 py-2 rounded-xl text-xs font-semibold text-neutral-700 cursor-pointer disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <span className="text-xs font-mono font-medium text-neutral-600">
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="bg-neutral-50 hover:bg-neutral-100 disabled:opacity-40 border border-neutral-200 px-4 py-2 rounded-xl text-xs font-semibold text-neutral-700 cursor-pointer disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>

      {/* MOBILE FILTER DRAWER */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileFiltersOpen(false)}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex justify-end lg:hidden"
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 26, stiffness: 240 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white w-[85vw] max-w-xs h-full p-6 flex flex-col justify-between overflow-y-auto"
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                  <h3 className="font-bold text-neutral-900 text-sm">Filters</h3>
                  <button
                    type="button"
                    onClick={() => setMobileFiltersOpen(false)}
                    aria-label="Close filters"
                    className="p-1.5 rounded-full hover:bg-neutral-100 cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                {FilterControls}
              </div>

              <div className="border-t border-neutral-100 pt-4 mt-6">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="w-full bg-neutral-900 text-white rounded-xl py-2.5 text-xs font-semibold hover:bg-neutral-800 cursor-pointer"
                >
                  Show {totalProducts} Results
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
