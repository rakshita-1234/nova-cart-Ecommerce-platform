import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Filter, Grid, List, Search, ChevronDown, ChevronRight, X, ArrowUpDown, SlidersHorizontal, RotateCcw, LayoutGrid
} from 'lucide-react';
import { api } from '../lib/api';
import { productService } from '../services/product.service';
import { Product, Category } from '../types';
import { useNavigation } from '../context/NavigationContext';
import ProductCard from '../components/ProductCard';

export default function Products() {
  const { activeCategorySlug, navigateTo } = useNavigation();

  // Active filters state
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Filters state
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>(activeCategorySlug || '');
  const [selectedBrand, setSelectedBrand] = useState<string>('');
  const [selectedRating, setSelectedRating] = useState<string>('');
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [sort, setSort] = useState<string>('newest');
  
  // Pagination
  const [page, setPage] = useState(1);
  const [limit] = useState(12);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);

  // Handle category override from global navigation context
  useEffect(() => {
    if (activeCategorySlug) {
      setSelectedCategory(activeCategorySlug);
      setPage(1);
    } else {
      setSelectedCategory('');
    }
  }, [activeCategorySlug]);

  // Listen to the global event for search submissions from Navbar
  useEffect(() => {
    const handleNavSearch = (event: Event) => {
      const query = (event as CustomEvent).detail;
      setSearch(query);
      setPage(1);
    };

    window.addEventListener('nav-search', handleNavSearch);
    return () => window.removeEventListener('nav-search', handleNavSearch);
  }, []);

  // Load categories
  useEffect(() => {
    async function loadCats() {
      try {
        const data = await productService.getCategories();
        setCategories(data);
      } catch (err) {
        console.error('Failed to load categories', err);
      }
    }
    loadCats();
  }, []);

  // Fetch products on filter changes
  useEffect(() => {
    async function fetchFiltered() {
      setLoading(true);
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
          maxPrice
        });
        setProducts(data.products);
        setTotalPages(data.pagination.totalPages);
        setTotalProducts(data.pagination.total);
      } catch (err) {
        console.error('Failed to fetch filtered products', err);
      } finally {
        setLoading(false);
      }
    }
    fetchFiltered();
  }, [search, selectedCategory, selectedBrand, selectedRating, minPrice, maxPrice, sort, page]);

  const handleReset = () => {
    setSearch('');
    setSelectedCategory('');
    setSelectedBrand('');
    setSelectedRating('');
    setMinPrice('');
    setMaxPrice('');
    setSort('newest');
    setPage(1);
  };

  const BRANDS = ['Nova', 'Nova Labs', 'Nova Studio', 'Nova Active', 'Nova Home', 'Nova Work'];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans min-h-screen">
      {/* 1. HEADER ROW */}
      <div className="text-left border-b border-neutral-100 pb-6 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-neutral-900 tracking-tight uppercase font-sans">
            {selectedCategory ? `${selectedCategory}` : 'Shop All Products'}
          </h1>
          <p className="text-xs text-neutral-400 font-light mt-1 font-mono uppercase">
            {totalProducts} premium drops currently matching filters
          </p>
        </div>

        {/* MOBILE CONTROLS */}
        <div className="flex items-center gap-3 md:hidden">
          <button 
            onClick={() => setMobileFiltersOpen(true)}
            className="flex-1 bg-neutral-950 text-white flex items-center justify-center gap-2 rounded-xl py-2 px-4 text-xs font-semibold cursor-pointer"
          >
            <SlidersHorizontal className="h-4 w-4" /> Filters
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* 2. SIDEBAR FILTERS (DESKTOP) */}
        <div className="hidden lg:block space-y-6 text-left">
          
          {/* SEARCH BOX */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900">Search Catalog</h3>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
              <input 
                type="text" 
                placeholder="Type keyword..." 
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                className="w-full bg-neutral-50 border border-neutral-100 rounded-xl pl-9 pr-4 py-2.5 text-xs text-neutral-800 outline-none focus:border-neutral-300 transition"
              />
              {search && (
                <button onClick={() => setSearch('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full hover:bg-neutral-200 cursor-pointer">
                  <X className="h-3 w-3 text-neutral-500" />
                </button>
              )}
            </div>
          </div>

          {/* RESET BUTTON */}
          <button 
            onClick={handleReset}
            className="w-full bg-neutral-50 border border-neutral-100 hover:bg-neutral-100 text-neutral-800 rounded-xl py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Clear All Filters
          </button>

          {/* CATEGORY SELECTOR */}
          <div className="space-y-3 pt-4 border-t border-neutral-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900">Collection</h3>
            <div className="space-y-1.5">
              <button
                onClick={() => { setSelectedCategory(''); setPage(1); }}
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
                  key={cat.id}
                  onClick={() => { setSelectedCategory(cat.name); setPage(1); }}
                  className={`w-full text-left py-1.5 px-2.5 rounded-lg text-xs font-medium transition cursor-pointer flex items-center justify-between ${
                    selectedCategory.toLowerCase() === cat.name.toLowerCase() 
                      ? 'bg-neutral-900 text-white font-bold' 
                      : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'
                  }`}
                >
                  <span>{cat.name}</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              ))}
            </div>
          </div>

          {/* BRAND SELECTOR */}
          <div className="space-y-3 pt-4 border-t border-neutral-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900">Brands</h3>
            <div className="space-y-1.5">
              <button
                onClick={() => { setSelectedBrand(''); setPage(1); }}
                className={`w-full text-left py-1.5 px-2.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                  selectedBrand === '' 
                    ? 'bg-neutral-900 text-white font-bold' 
                    : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'
                }`}
              >
                All Brands
              </button>
              {BRANDS.map((brand) => (
                <button
                  key={brand}
                  onClick={() => { setSelectedBrand(brand); setPage(1); }}
                  className={`w-full text-left py-1.5 px-2.5 rounded-lg text-xs font-medium transition cursor-pointer flex items-center justify-between ${
                    selectedBrand.toLowerCase() === brand.toLowerCase() 
                      ? 'bg-neutral-900 text-white font-bold' 
                      : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'
                  }`}
                >
                  <span>{brand}</span>
                </button>
              ))}
            </div>
          </div>

          {/* PRICE RANGE */}
          <div className="space-y-3 pt-4 border-t border-neutral-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900">Price Range ($)</h3>
            <div className="flex gap-2 items-center">
              <input 
                type="number" 
                placeholder="Min" 
                value={minPrice}
                onChange={(e) => { setMinPrice(e.target.value); setPage(1); }}
                className="w-1/2 bg-neutral-50 border border-neutral-100 rounded-xl px-2 py-2 text-xs text-neutral-850 outline-none focus:border-neutral-300 transition"
              />
              <span className="text-neutral-400 text-xs">-</span>
              <input 
                type="number" 
                placeholder="Max" 
                value={maxPrice}
                onChange={(e) => { setMaxPrice(e.target.value); setPage(1); }}
                className="w-1/2 bg-neutral-50 border border-neutral-100 rounded-xl px-2 py-2 text-xs text-neutral-850 outline-none focus:border-neutral-300 transition"
              />
            </div>
          </div>

          {/* RATINGS FILTER */}
          <div className="space-y-3 pt-4 border-t border-neutral-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900">Minimum Rating</h3>
            <div className="space-y-1">
              {['4.5', '4.0', '3.5'].map((r) => (
                <button
                  key={r}
                  onClick={() => { setSelectedRating(r); setPage(1); }}
                  className={`w-full text-left py-1 px-2 rounded-lg text-xs font-medium transition cursor-pointer flex items-center gap-1.5 ${
                    selectedRating === r 
                      ? 'text-neutral-950 font-bold bg-neutral-50' 
                      : 'text-neutral-500 hover:text-neutral-950'
                  }`}
                >
                  <span className="font-mono">{r}+ Stars</span>
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* 3. PRODUCTS CONTENT VIEW */}
        <div className="lg:col-span-3 space-y-6">
          
          {/* SORT & CONTROLS TOOLBAR */}
          <div className="bg-neutral-50 border border-neutral-100 rounded-2xl p-3 flex items-center justify-between gap-4 text-neutral-800">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-neutral-500 font-mono">SORT BY</span>
              <div className="relative">
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="bg-white border border-neutral-150 rounded-xl text-xs font-semibold pl-3 pr-8 py-2 appearance-none outline-none cursor-pointer focus:border-neutral-350"
                >
                  <option value="newest">Newest Arrivals</option>
                  <option value="price-low-high">Price: Low to High</option>
                  <option value="price-high-low">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                </select>
                <ArrowUpDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-neutral-450 pointer-events-none" />
              </div>
            </div>

            {/* LIST / GRID VIEW SELECTOR */}
            <div className="flex items-center gap-1 border border-neutral-150 rounded-xl bg-white p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg transition cursor-pointer ${
                  viewMode === 'grid' ? 'bg-neutral-900 text-white' : 'text-neutral-400 hover:text-neutral-900'
                }`}
                aria-label="Grid view"
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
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

          {/* PRODUCTS GRID */}
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="h-80 bg-neutral-100 animate-pulse rounded-2xl border border-neutral-50" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-neutral-50 border border-neutral-100 rounded-3xl py-16 px-4 text-center space-y-4">
              <p className="text-sm text-neutral-400">No premium drops currently match your filter settings.</p>
              <button onClick={handleReset} className="bg-neutral-900 text-white px-4 py-2 rounded-xl text-xs font-semibold hover:bg-neutral-800 cursor-pointer">
                Clear Filters & Retry
              </button>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            /* LIST VIEW MODE */
            <div className="space-y-4">
              {products.map((p) => (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white border border-neutral-100 rounded-2xl p-4 flex gap-6 items-center text-left hover:shadow-md transition"
                >
                  <img 
                    src={p.images?.[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80'} 
                    alt={p.name} 
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80';
                    }}
                    className="h-24 w-24 object-cover rounded-xl border border-neutral-50 bg-neutral-50" 
                  />
                  <div className="flex-1 space-y-1">
                    <span className="text-[10px] font-semibold text-neutral-400 uppercase tracking-widest">{p.brand}</span>
                    <h3 className="font-bold text-neutral-900 text-sm">{p.name}</h3>
                    <p className="text-xs text-neutral-400 font-light truncate max-w-lg">{p.description}</p>
                    <div className="text-sm font-bold font-mono text-neutral-950">${p.price}</div>
                  </div>
                  <button 
                    onClick={() => navigateTo('product-details', { productId: p.id })}
                    className="bg-neutral-50 hover:bg-neutral-100 text-neutral-900 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer border border-neutral-100"
                  >
                    View Upgrade
                  </button>
                </motion.div>
              ))}
            </div>
          )}

          {/* PAGINATION FOOTER */}
          {totalPages > 1 && (
            <div className="pt-8 border-t border-neutral-100 flex items-center justify-center gap-3">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="bg-neutral-50 hover:bg-neutral-100 disabled:opacity-40 border border-neutral-100 px-4 py-2 rounded-xl text-xs font-semibold text-neutral-700 cursor-pointer disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <span className="text-xs font-mono font-medium text-neutral-600">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="bg-neutral-50 hover:bg-neutral-100 disabled:opacity-40 border border-neutral-100 px-4 py-2 rounded-xl text-xs font-semibold text-neutral-700 cursor-pointer disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          )}

        </div>
      </div>

      {/* MOBILE FILTERS DRAWER */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex justify-end"
          >
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="bg-white w-80 h-full p-6 text-left flex flex-col justify-between overflow-y-auto"
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                  <h3 className="font-bold text-neutral-900 text-sm">Filters</h3>
                  <button onClick={() => setMobileFiltersOpen(false)} className="p-1 rounded-full hover:bg-neutral-50 cursor-pointer">
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* SEARCH */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase text-neutral-400">Search</h4>
                  <input 
                    type="text" 
                    placeholder="Search drops..." 
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-100 rounded-xl px-3 py-2 text-xs text-neutral-800"
                  />
                </div>

                {/* CATEGORIES */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase text-neutral-400">Category</h4>
                  <div className="flex flex-wrap gap-2">
                    <button 
                      onClick={() => setSelectedCategory('')} 
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                        selectedCategory === '' ? 'bg-neutral-900 text-white' : 'bg-neutral-50 text-neutral-600 border-neutral-100'
                      }`}
                    >
                      All
                    </button>
                    {categories.map((c) => (
                      <button 
                        key={c.id}
                        onClick={() => setSelectedCategory(c.name)} 
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                          selectedCategory === c.name ? 'bg-neutral-900 text-white' : 'bg-neutral-50 text-neutral-600 border-neutral-100'
                        }`}
                      >
                        {c.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* BRANDS */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase text-neutral-400">Brand</h4>
                  <div className="flex flex-wrap gap-2">
                    {BRANDS.map((b) => (
                      <button 
                        key={b}
                        onClick={() => setSelectedBrand(selectedBrand === b ? '' : b)} 
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                          selectedBrand === b ? 'bg-neutral-900 text-white' : 'bg-neutral-50 text-neutral-600 border-neutral-100'
                        }`}
                      >
                        {b}
                      </button>
                    ))}
                  </div>
                </div>

                {/* PRICES */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase text-neutral-400">Price Range</h4>
                  <div className="flex gap-2">
                    <input 
                      type="number" 
                      placeholder="Min" 
                      value={minPrice}
                      onChange={(e) => setMinPrice(e.target.value)}
                      className="w-1/2 bg-neutral-50 border border-neutral-100 rounded-xl px-2 py-2 text-xs text-neutral-850"
                    />
                    <input 
                      type="number" 
                      placeholder="Max" 
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                      className="w-1/2 bg-neutral-50 border border-neutral-100 rounded-xl px-2 py-2 text-xs text-neutral-850"
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-neutral-100 pt-4 flex gap-2">
                <button onClick={handleReset} className="w-1/2 bg-neutral-50 rounded-xl py-2.5 text-xs font-semibold hover:bg-neutral-100 cursor-pointer text-center">
                  Clear
                </button>
                <button onClick={() => setMobileFiltersOpen(false)} className="w-1/2 bg-neutral-900 text-white rounded-xl py-2.5 text-xs font-semibold hover:bg-neutral-800 cursor-pointer">
                  Apply Filters
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
