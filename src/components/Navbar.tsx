import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShoppingBag,
  Heart,
  User,
  Search,
  Menu,
  X,
  LogOut,
  Shield,
  Settings,
  ChevronDown,
  Laptop,
  Shirt,
  Watch,
  Briefcase,
} from 'lucide-react';
import { useNavigation } from '../context/NavigationContext';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { productService } from '../services/product.service';
import { isSupabaseConfigured } from '../lib/supabase';
import { FALLBACK_AVATAR, FALLBACK_IMAGE, formatINR } from '../lib/format';
import { Product } from '../types';

export default function Navbar() {
  const { navigateTo, currentPage, activeSearch } = useNavigation();
  const { user, logout } = useAuth();
  const { cartItems, wishlistItems } = useCart();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState(activeSearch);
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showMegaMenu, setShowMegaMenu] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const megaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSearchQuery(activeSearch);
  }, [activeSearch]);

  // Close menus on outside click or Escape key
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (profileRef.current && !profileRef.current.contains(target)) {
        setShowProfileMenu(false);
      }
      if (searchRef.current && !searchRef.current.contains(target)) {
        setSearchOpen(false);
      }
      if (megaRef.current && !megaRef.current.contains(target)) {
        setShowMegaMenu(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setShowProfileMenu(false);
        setSearchOpen(false);
        setShowMegaMenu(false);
        setMobileMenuOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Debounced live search suggestions
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed || !isSupabaseConfigured) {
      setSearchResults([]);
      setSearchLoading(false);
      return;
    }

    setSearchLoading(true);
    const timer = setTimeout(async () => {
      try {
        const data = await productService.getProducts({ search: trimmed, limit: 5 });
        setSearchResults(data.products);
      } catch (err) {
        console.error('Search suggestion error:', err);
        setSearchResults([]);
      } finally {
        setSearchLoading(false);
      }
    }, 280);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    navigateTo('products', { search: trimmed || undefined });
    setSearchOpen(false);
    setMobileMenuOpen(false);
  };

  const selectSearchResult = (product: Product) => {
    navigateTo('product-details', { productId: product.slug || product.id });
    setSearchOpen(false);
    setMobileMenuOpen(false);
  };

  const selectMegaCategory = (slug: string) => {
    navigateTo('products', { categorySlug: slug });
    setShowMegaMenu(false);
  };

  const navLinks = [
    { name: 'Home', page: 'home' as const },
    { name: 'Shop All', page: 'products' as const },
    { name: 'Categories', page: 'categories' as const },
  ];

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <nav className="sticky top-0 z-50 bg-white/85 backdrop-blur-md border-b border-neutral-100 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* LOGO */}
          <button
            type="button"
            className="flex-shrink-0 flex items-center cursor-pointer focus:outline-none focus:ring-2 focus:ring-neutral-300 rounded-lg"
            onClick={() => navigateTo('home')}
          >
            <span className="text-xl font-bold tracking-tight text-neutral-900 flex items-center gap-2">
              <span className="h-6 w-6 rounded-md bg-neutral-900 text-white flex items-center justify-center font-mono text-sm">
                N
              </span>
              Nova<span className="font-light text-neutral-500">Cart</span>
            </span>
          </button>

          {/* DESKTOP NAV */}
          <div className="hidden md:flex space-x-8 items-center">
            {navLinks.map((link) => (
              <button
                type="button"
                key={link.name}
                onClick={() => navigateTo(link.page)}
                className={`text-sm font-medium transition-colors cursor-pointer ${
                  currentPage === link.page
                    ? 'text-neutral-950 font-semibold'
                    : 'text-neutral-500 hover:text-neutral-900'
                }`}
              >
                {link.name}
              </button>
            ))}

            {/* Mega Menu Dropdown */}
            <div
              ref={megaRef}
              className="relative"
              onMouseEnter={() => setShowMegaMenu(true)}
              onMouseLeave={() => setShowMegaMenu(false)}
            >
              <button
                type="button"
                aria-expanded={showMegaMenu}
                aria-haspopup="true"
                onClick={() => setShowMegaMenu((v) => !v)}
                className="flex items-center gap-1 text-sm font-medium text-neutral-500 hover:text-neutral-900 cursor-pointer h-16"
              >
                Collections <ChevronDown className={`h-3.5 w-3.5 transition-transform ${showMegaMenu ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {showMegaMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.18 }}
                    className="absolute left-1/2 -translate-x-1/2 top-16 w-[560px] bg-white border border-neutral-100 rounded-2xl shadow-xl p-6 grid grid-cols-2 gap-6 z-50"
                  >
                    <div>
                      <h4 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-3">
                        Technology &amp; Style
                      </h4>
                      <div className="space-y-2">
                        <button
                          type="button"
                          onClick={() => selectMegaCategory('electronics')}
                          className="flex items-center gap-3 w-full text-left p-2.5 rounded-xl hover:bg-neutral-50 transition cursor-pointer"
                        >
                          <Laptop className="h-4 w-4 text-neutral-600 shrink-0" />
                          <div>
                            <div className="text-sm font-medium text-neutral-900">Electronics</div>
                            <div className="text-xs text-neutral-400">Laptops, 5G phones, audio &amp; watches</div>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => selectMegaCategory('apparel')}
                          className="flex items-center gap-3 w-full text-left p-2.5 rounded-xl hover:bg-neutral-50 transition cursor-pointer"
                        >
                          <Shirt className="h-4 w-4 text-neutral-600 shrink-0" />
                          <div>
                            <div className="text-sm font-medium text-neutral-900">Apparel</div>
                            <div className="text-xs text-neutral-400">Outerwear, linen shirts &amp; footwear</div>
                          </div>
                        </button>
                      </div>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-3">
                        Carry &amp; Workspace
                      </h4>
                      <div className="space-y-2">
                        <button
                          type="button"
                          onClick={() => selectMegaCategory('accessories')}
                          className="flex items-center gap-3 w-full text-left p-2.5 rounded-xl hover:bg-neutral-50 transition cursor-pointer"
                        >
                          <Watch className="h-4 w-4 text-neutral-600 shrink-0" />
                          <div>
                            <div className="text-sm font-medium text-neutral-900">Accessories</div>
                            <div className="text-xs text-neutral-400">Leather backpacks, wallets &amp; eyewear</div>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => selectMegaCategory('office-living')}
                          className="flex items-center gap-3 w-full text-left p-2.5 rounded-xl hover:bg-neutral-50 transition cursor-pointer"
                        >
                          <Briefcase className="h-4 w-4 text-neutral-600 shrink-0" />
                          <div>
                            <div className="text-sm font-medium text-neutral-900">Office &amp; Living</div>
                            <div className="text-xs text-neutral-400">Ergonomic chairs, desks &amp; lighting</div>
                          </div>
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* RIGHT CONTROLS */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Search Trigger */}
            <div className="relative" ref={searchRef}>
              <button
                type="button"
                onClick={() => setSearchOpen((v) => !v)}
                className="p-2 text-neutral-500 hover:text-neutral-900 rounded-full hover:bg-neutral-50 transition cursor-pointer"
                aria-label="Search products"
                aria-expanded={searchOpen}
              >
                <Search className="h-5 w-5" />
              </button>

              <AnimatePresence>
                {searchOpen && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.96, y: -8 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96, y: -8 }}
                    transition={{ duration: 0.15 }}
                    className="fixed sm:absolute left-4 right-4 sm:left-auto sm:right-0 top-20 sm:top-auto sm:mt-2 sm:w-96 bg-white border border-neutral-150 rounded-2xl shadow-xl p-4 z-50"
                  >
                    <form onSubmit={handleSearchSubmit} className="flex gap-2">
                      <input
                        type="search"
                        placeholder="Search by product name or brand..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        autoFocus
                        className="flex-1 bg-neutral-50 border border-neutral-150 rounded-xl px-3 py-2 text-sm outline-none focus:border-neutral-400 transition text-neutral-800"
                      />
                      <button
                        type="submit"
                        className="bg-neutral-900 text-white rounded-xl px-4 py-2 text-sm font-medium hover:bg-neutral-800 cursor-pointer"
                      >
                        Find
                      </button>
                    </form>

                    {searchQuery.trim() && (
                      <div className="mt-3 border-t border-neutral-100 pt-2 max-h-64 overflow-y-auto space-y-1">
                        {searchLoading ? (
                          <p className="text-xs text-neutral-400 py-3 text-center">Searching catalog...</p>
                        ) : searchResults.length > 0 ? (
                          <>
                            {searchResults.map((p) => (
                              <button
                                type="button"
                                key={p.id}
                                onClick={() => selectSearchResult(p)}
                                className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-neutral-50 cursor-pointer transition text-left"
                              >
                                <img
                                  src={p.images?.[0] || FALLBACK_IMAGE}
                                  alt={p.name}
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src = FALLBACK_IMAGE;
                                  }}
                                  className="h-10 w-10 object-cover rounded-lg border border-neutral-100 shrink-0"
                                />
                                <div className="min-w-0 flex-1">
                                  <div className="text-xs font-semibold text-neutral-950 truncate">{p.name}</div>
                                  <div className="text-[11px] text-neutral-500 flex items-center gap-2">
                                    <span>{p.brand}</span>
                                    <span className="font-mono font-semibold text-neutral-900">{formatINR(p.price)}</span>
                                  </div>
                                </div>
                              </button>
                            ))}
                            <button
                              type="button"
                              onClick={handleSearchSubmit}
                              className="w-full text-center text-xs font-semibold text-neutral-900 hover:bg-neutral-50 py-2 rounded-xl cursor-pointer border-t border-neutral-50 mt-1"
                            >
                              View all results for &ldquo;{searchQuery.trim()}&rdquo; &rarr;
                            </button>
                          </>
                        ) : (
                          <p className="text-xs text-neutral-400 py-3 text-center">
                            {isSupabaseConfigured
                              ? `No products matching "${searchQuery.trim()}"`
                              : 'Connect Supabase in .env to search products.'}
                          </p>
                        )}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Wishlist Icon */}
            <button
              type="button"
              onClick={() => navigateTo('wishlist')}
              className="p-2 text-neutral-500 hover:text-neutral-900 rounded-full hover:bg-neutral-50 transition cursor-pointer relative"
              aria-label={`Wishlist (${wishlistItems.length} items)`}
            >
              <Heart className={`h-5 w-5 ${wishlistItems.length > 0 ? 'fill-red-500 text-red-500' : ''}`} />
              {wishlistItems.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white font-mono text-[9px] h-4 w-4 flex items-center justify-center rounded-full font-bold">
                  {wishlistItems.length}
                </span>
              )}
            </button>

            {/* Cart Icon */}
            <button
              type="button"
              onClick={() => navigateTo('cart')}
              className="p-2 text-neutral-500 hover:text-neutral-900 rounded-full hover:bg-neutral-50 transition cursor-pointer relative"
              aria-label={`Shopping cart (${totalCartCount} items)`}
            >
              <ShoppingBag className="h-5 w-5" />
              {totalCartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-neutral-900 text-white font-mono text-[9px] h-4 w-4 flex items-center justify-center rounded-full font-bold">
                  {totalCartCount}
                </span>
              )}
            </button>

            {/* Profile Dropdown */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                aria-label="Account menu"
                aria-expanded={showProfileMenu}
                onClick={() => setShowProfileMenu((v) => !v)}
                className="p-1 border border-neutral-150 rounded-full hover:border-neutral-400 transition cursor-pointer overflow-hidden flex items-center justify-center h-8 w-8 bg-neutral-50"
              >
                {user?.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.name}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = FALLBACK_AVATAR;
                    }}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <User className="h-4 w-4 text-neutral-500" />
                )}
              </button>

              <AnimatePresence>
                {showProfileMenu && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: -8 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -8 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-56 bg-white border border-neutral-150 rounded-2xl shadow-xl p-3 z-50 text-neutral-800"
                  >
                    {user ? (
                      <div>
                        <div className="px-3 py-2 border-b border-neutral-100 mb-2 text-left">
                          <p className="text-xs font-semibold text-neutral-900 truncate">{user.name}</p>
                          <p className="text-[10px] text-neutral-400 truncate">{user.email}</p>
                          {user.role === 'admin' && (
                            <span className="mt-1 inline-flex items-center px-1.5 py-0.5 rounded-full text-[9px] font-medium bg-neutral-900 text-white">
                              <Shield className="h-2.5 w-2.5 mr-0.5" /> Admin
                            </span>
                          )}
                        </div>

                        {user.role === 'admin' && (
                          <button
                            type="button"
                            onClick={() => {
                              navigateTo('admin');
                              setShowProfileMenu(false);
                            }}
                            className="flex items-center gap-2 w-full text-left px-3 py-2 text-xs rounded-xl hover:bg-neutral-50 transition text-neutral-700 hover:text-neutral-950 cursor-pointer"
                          >
                            <Shield className="h-3.5 w-3.5" />
                            Admin Dashboard
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            navigateTo('profile');
                            setShowProfileMenu(false);
                          }}
                          className="flex items-center gap-2 w-full text-left px-3 py-2 text-xs rounded-xl hover:bg-neutral-50 transition text-neutral-700 hover:text-neutral-950 cursor-pointer"
                        >
                          <User className="h-3.5 w-3.5" />
                          My Profile
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            navigateTo('order-history');
                            setShowProfileMenu(false);
                          }}
                          className="flex items-center gap-2 w-full text-left px-3 py-2 text-xs rounded-xl hover:bg-neutral-50 transition text-neutral-700 hover:text-neutral-950 cursor-pointer"
                        >
                          <ShoppingBag className="h-3.5 w-3.5" />
                          Order History
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            navigateTo('settings');
                            setShowProfileMenu(false);
                          }}
                          className="flex items-center gap-2 w-full text-left px-3 py-2 text-xs rounded-xl hover:bg-neutral-50 transition text-neutral-700 hover:text-neutral-950 cursor-pointer"
                        >
                          <Settings className="h-3.5 w-3.5" />
                          Settings
                        </button>

                        <button
                          type="button"
                          onClick={async () => {
                            await logout();
                            navigateTo('home');
                            setShowProfileMenu(false);
                          }}
                          className="mt-1 flex items-center gap-2 w-full text-left px-3 py-2 text-xs rounded-xl hover:bg-red-50 hover:text-red-600 transition text-neutral-700 cursor-pointer"
                        >
                          <LogOut className="h-3.5 w-3.5" />
                          Sign Out
                        </button>
                      </div>
                    ) : (
                      <div className="p-1 space-y-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            navigateTo('login');
                            setShowProfileMenu(false);
                          }}
                          className="w-full bg-neutral-900 text-white rounded-xl py-2 text-xs font-semibold hover:bg-neutral-800 cursor-pointer"
                        >
                          Sign In
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            navigateTo('signup');
                            setShowProfileMenu(false);
                          }}
                          className="w-full bg-neutral-50 text-neutral-800 border border-neutral-150 rounded-xl py-2 text-xs font-semibold hover:bg-neutral-100 cursor-pointer text-center"
                        >
                          Create Account
                        </button>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Mobile Menu Icon */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden p-2 text-neutral-500 hover:text-neutral-900 rounded-full hover:bg-neutral-50 transition cursor-pointer"
              aria-label="Toggle mobile menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* MOBILE DRAWER */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="md:hidden border-t border-neutral-100 bg-white overflow-hidden"
          >
            <div className="px-4 pt-3 pb-6 space-y-4">
              <form onSubmit={handleSearchSubmit} className="flex gap-2">
                <input
                  type="search"
                  placeholder="Search products or brands..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 bg-neutral-50 border border-neutral-150 rounded-xl px-3 py-2 text-sm outline-none text-neutral-800"
                />
                <button type="submit" className="bg-neutral-900 text-white rounded-xl px-4 py-2 text-sm cursor-pointer">
                  Go
                </button>
              </form>

              <div className="flex flex-col space-y-1">
                {navLinks.map((link) => (
                  <button
                    type="button"
                    key={link.name}
                    onClick={() => {
                      navigateTo(link.page);
                      setMobileMenuOpen(false);
                    }}
                    className={`text-left py-2.5 px-3 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                      currentPage === link.page
                        ? 'bg-neutral-100 text-neutral-950 font-semibold'
                        : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-950'
                    }`}
                  >
                    {link.name}
                  </button>
                ))}
              </div>

              <div className="border-t border-neutral-100 pt-3">
                <p className="px-3 text-[10px] font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                  Categories
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { name: 'Electronics', slug: 'electronics' },
                    { name: 'Apparel', slug: 'apparel' },
                    { name: 'Accessories', slug: 'accessories' },
                    { name: 'Office & Living', slug: 'office-living' },
                  ].map((c) => (
                    <button
                      type="button"
                      key={c.slug}
                      onClick={() => {
                        navigateTo('products', { categorySlug: c.slug });
                        setMobileMenuOpen(false);
                      }}
                      className="text-left px-3 py-2 text-xs font-medium text-neutral-700 bg-neutral-50 rounded-xl hover:bg-neutral-100 transition cursor-pointer"
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
