import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShoppingBag, Heart, User, Search, Menu, X, LogOut, Shield, Settings, ChevronDown, Laptop, Shirt, Watch, Briefcase, HelpCircle
} from 'lucide-react';
import { useNavigation } from '../context/NavigationContext';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { api } from '../lib/api';
import { Product } from '../types';

export default function Navbar() {
  const { navigateTo, currentPage } = useNavigation();
  const { user, logout } = useAuth();
  const { cartItems, wishlistItems } = useCart();
  
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showMegaMenu, setShowMegaMenu] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  // Close menus on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setShowProfileMenu(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setSearchOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Handle Search Input Debouncing
  useEffect(() => {
    if (!searchQuery) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const data = await api.get<{ products: Product[] }>(`/products?search=${searchQuery}&limit=5`);
        setSearchResults(data.products);
      } catch (err) {
        console.error(err);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigateTo('products', { categorySlug: undefined }); // go to products with query
      // Inject search param into page
      const customEvent = new CustomEvent('nav-search', { detail: searchQuery });
      window.dispatchEvent(customEvent);
      setSearchOpen(false);
      setMobileMenuOpen(false);
    }
  };

  const selectSearchResult = (product: Product) => {
    navigateTo('product-details', { productId: product.id });
    setSearchQuery('');
    setSearchOpen(false);
  };

  const navLinks = [
    { name: 'Home', page: 'home' as const },
    { name: 'Shop All', page: 'products' as const },
    { name: 'Categories', page: 'categories' as const },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-neutral-100 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          
          {/* LOGO */}
          <div className="flex-shrink-0 flex items-center cursor-pointer" onClick={() => navigateTo('home')}>
            <span className="text-xl font-bold tracking-tight text-neutral-900 flex items-center gap-2">
              <span className="h-6 w-6 rounded-md bg-neutral-900 text-white flex items-center justify-center font-mono text-sm">N</span>
              Nova<span className="font-light text-neutral-500">Cart</span>
            </span>
          </div>

          {/* DESKTOP NAV */}
          <div className="hidden md:flex space-x-8 items-center">
            {navLinks.map((link) => (
              <button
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

            {/* Mega Menu Button */}
            <div 
              className="relative"
              onMouseEnter={() => setShowMegaMenu(true)}
              onMouseLeave={() => setShowMegaMenu(false)}
            >
              <button className="flex items-center gap-1 text-sm font-medium text-neutral-500 hover:text-neutral-900 cursor-pointer h-16">
                Featured Collections <ChevronDown className="h-3 w-3" />
              </button>
              
              <AnimatePresence>
                {showMegaMenu && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    transition={{ duration: 0.2 }}
                    className="absolute left-1/2 -translate-x-1/2 top-16 w-[600px] bg-white border border-neutral-100 rounded-2xl shadow-xl p-6 grid grid-cols-2 gap-6 z-50"
                  >
                    <div>
                      <h4 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-3">Categories</h4>
                      <div className="space-y-3">
                        <button onClick={() => navigateTo('products', { categorySlug: 'electronics' })} className="flex items-center gap-3 w-full text-left p-2 rounded-lg hover:bg-neutral-50 transition cursor-pointer">
                          <Laptop className="h-4 w-4 text-neutral-500" />
                          <div>
                            <div className="text-sm font-medium text-neutral-900">Electronics</div>
                            <div className="text-xs text-neutral-400">Nova laptops, phones, watch & audio</div>
                          </div>
                        </button>
                        <button onClick={() => navigateTo('products', { categorySlug: 'apparel' })} className="flex items-center gap-3 w-full text-left p-2 rounded-lg hover:bg-neutral-50 transition cursor-pointer">
                          <Shirt className="h-4 w-4 text-neutral-500" />
                          <div>
                            <div className="text-sm font-medium text-neutral-900">Apparel</div>
                            <div className="text-xs text-neutral-400">Minimalist wool coats & knitwear</div>
                          </div>
                        </button>
                      </div>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-3">Essentials</h4>
                      <div className="space-y-3">
                        <button onClick={() => navigateTo('products', { categorySlug: 'accessories' })} className="flex items-center gap-3 w-full text-left p-2 rounded-lg hover:bg-neutral-50 transition cursor-pointer">
                          <Watch className="h-4 w-4 text-neutral-500" />
                          <div>
                            <div className="text-sm font-medium text-neutral-900">Accessories</div>
                            <div className="text-xs text-neutral-400">Full-grain leather backpacks & sunglasses</div>
                          </div>
                        </button>
                        <button onClick={() => navigateTo('products', { categorySlug: 'office-living' })} className="flex items-center gap-3 w-full text-left p-2 rounded-lg hover:bg-neutral-50 transition cursor-pointer">
                          <Briefcase className="h-4 w-4 text-neutral-500" />
                          <div>
                            <div className="text-sm font-medium text-neutral-900">Office & Living</div>
                            <div className="text-xs text-neutral-400">Ergonomic posture chairs & desk lamps</div>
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
          <div className="flex items-center space-x-4">
            
            {/* Search Triger */}
            <div className="relative" ref={searchRef}>
              <button 
                onClick={() => setSearchOpen(!searchOpen)}
                className="p-2 text-neutral-500 hover:text-neutral-900 rounded-full hover:bg-neutral-50 transition cursor-pointer"
                aria-label="Search"
              >
                <Search className="h-5 w-5" />
              </button>
              
              <AnimatePresence>
                {searchOpen && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95, y: -10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -10 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-neutral-100 rounded-2xl shadow-xl p-4 z-50"
                  >
                    <form onSubmit={handleSearchSubmit} className="flex gap-2">
                      <input 
                        type="text" 
                        placeholder="Search premium products..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        autoFocus
                        className="flex-1 bg-neutral-50 border border-neutral-100 rounded-xl px-3 py-2 text-sm outline-none focus:border-neutral-300 transition text-neutral-800"
                      />
                      <button type="submit" className="bg-neutral-900 text-white rounded-xl px-4 py-2 text-sm hover:bg-neutral-850 cursor-pointer">
                        Find
                      </button>
                    </form>

                    {/* Results dropdown */}
                    {searchResults.length > 0 && (
                      <div className="mt-3 border-t border-neutral-100 pt-2 max-h-64 overflow-y-auto space-y-1">
                        {searchResults.map((p) => (
                          <div 
                            key={p.id}
                            onClick={() => selectSearchResult(p)}
                            className="flex items-center gap-3 p-2 rounded-xl hover:bg-neutral-50 cursor-pointer transition"
                          >
                            <img 
                              src={p.images?.[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80'} 
                              alt={p.name} 
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80';
                              }}
                              className="h-10 w-10 object-cover rounded-lg border border-neutral-100" 
                            />
                            <div className="text-left">
                              <div className="text-xs font-semibold text-neutral-950 truncate max-w-[200px]">{p.name}</div>
                              <div className="text-[10px] text-neutral-400 font-mono">${p.price}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Wishlist Icon */}
            <button 
              onClick={() => navigateTo('wishlist')}
              className="p-2 text-neutral-500 hover:text-neutral-900 rounded-full hover:bg-neutral-50 transition cursor-pointer relative"
              aria-label="Wishlist"
            >
              <Heart className={`h-5 w-5 ${wishlistItems.length > 0 ? 'fill-red-500 text-red-500' : ''}`} />
              {wishlistItems.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white font-mono text-[9px] h-4 w-4 flex items-center justify-center rounded-full font-bold">
                  {wishlistItems.length}
                </span>
              )}
            </button>

            {/* Cart Bag Icon */}
            <button 
              onClick={() => navigateTo('cart')}
              className="p-2 text-neutral-500 hover:text-neutral-900 rounded-full hover:bg-neutral-50 transition cursor-pointer relative"
              aria-label="Shopping Cart"
            >
              <ShoppingBag className="h-5 w-5" />
              {cartItems.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-neutral-900 text-white font-mono text-[9px] h-4 w-4 flex items-center justify-center rounded-full font-bold">
                  {cartItems.reduce((sum, item) => sum + item.quantity, 0)}
                </span>
              )}
            </button>

            {/* Profile Avatar Icon */}
            <div className="relative" ref={profileRef}>
              <button 
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="p-1 border border-neutral-100 rounded-full hover:border-neutral-350 transition cursor-pointer overflow-hidden flex items-center justify-center h-8 w-8 bg-neutral-50"
              >
                {user?.avatar ? (
                  <img 
                    src={user.avatar} 
                    alt={user.name} 
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80';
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
                    initial={{ opacity: 0, scale: 0.95, y: -10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -10 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-56 bg-white border border-neutral-100 rounded-2xl shadow-xl p-3 z-50 text-neutral-800"
                  >
                    {user ? (
                      <div>
                        <div className="px-3 py-2 border-b border-neutral-50 mb-2">
                          <p className="text-xs font-semibold text-neutral-900 truncate">{user.name}</p>
                          <p className="text-[10px] text-neutral-400 truncate">{user.email}</p>
                          {user.role === 'admin' && (
                            <span className="mt-1 inline-flex items-center px-1.5 py-0.5 rounded-full text-[9px] font-medium bg-purple-50 text-purple-700 border border-purple-100">
                              <Shield className="h-2 w-2 mr-0.5" /> Admin
                            </span>
                          )}
                        </div>

                        {user.role === 'admin' && (
                          <button 
                            onClick={() => { navigateTo('admin'); setShowProfileMenu(false); }}
                            className="flex items-center gap-2 w-full text-left px-3 py-2 text-xs rounded-xl hover:bg-neutral-50 transition text-neutral-700 hover:text-neutral-950 cursor-pointer"
                          >
                            <Shield className="h-3.5 w-3.5" />
                            Admin Dashboard
                          </button>
                        )}

                        <button 
                          onClick={() => { navigateTo('profile'); setShowProfileMenu(false); }}
                          className="flex items-center gap-2 w-full text-left px-3 py-2 text-xs rounded-xl hover:bg-neutral-50 transition text-neutral-700 hover:text-neutral-950 cursor-pointer"
                        >
                          <User className="h-3.5 w-3.5" />
                          My Profile
                        </button>

                        <button 
                          onClick={() => { navigateTo('order-history'); setShowProfileMenu(false); }}
                          className="flex items-center gap-2 w-full text-left px-3 py-2 text-xs rounded-xl hover:bg-neutral-50 transition text-neutral-700 hover:text-neutral-950 cursor-pointer"
                        >
                          <ShoppingBag className="h-3.5 w-3.5" />
                          Order History
                        </button>

                        <button 
                          onClick={() => { navigateTo('settings'); setShowProfileMenu(false); }}
                          className="flex items-center gap-2 w-full text-left px-3 py-2 text-xs rounded-xl hover:bg-neutral-50 transition text-neutral-700 hover:text-neutral-950 cursor-pointer"
                        >
                          <Settings className="h-3.5 w-3.5" />
                          Settings
                        </button>

                        <button 
                          onClick={() => { logout(); navigateTo('home'); setShowProfileMenu(false); }}
                          className="mt-1 flex items-center gap-2 w-full text-left px-3 py-2 text-xs rounded-xl hover:bg-red-50 hover:text-red-600 transition text-neutral-700 cursor-pointer"
                        >
                          <LogOut className="h-3.5 w-3.5" />
                          Sign Out
                        </button>
                      </div>
                    ) : (
                      <div className="p-1 space-y-1">
                        <button 
                          onClick={() => { navigateTo('login'); setShowProfileMenu(false); }}
                          className="w-full bg-neutral-900 text-white rounded-xl py-2 text-xs font-semibold hover:bg-neutral-850 cursor-pointer"
                        >
                          Login
                        </button>
                        <button 
                          onClick={() => { navigateTo('signup'); setShowProfileMenu(false); }}
                          className="w-full bg-neutral-50 text-neutral-800 border border-neutral-100 rounded-xl py-2 text-xs font-semibold hover:bg-neutral-100 cursor-pointer text-center"
                        >
                          Sign Up
                        </button>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Mobile Menu Icon */}
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-neutral-500 hover:text-neutral-900 rounded-full hover:bg-neutral-50 transition cursor-pointer"
              aria-label="Toggle Mobile Menu"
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
            transition={{ duration: 0.25 }}
            className="md:hidden border-t border-neutral-100 bg-white"
          >
            <div className="px-4 pt-2 pb-6 space-y-4">
              
              {/* Mobile Search */}
              <form onSubmit={handleSearchSubmit} className="flex gap-2">
                <input 
                  type="text" 
                  placeholder="Search products..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 bg-neutral-50 border border-neutral-100 rounded-xl px-3 py-2 text-sm outline-none text-neutral-850"
                />
                <button type="submit" className="bg-neutral-900 text-white rounded-xl px-4 py-2 text-sm cursor-pointer">
                  Go
                </button>
              </form>

              {/* Mobile links */}
              <div className="flex flex-col space-y-2">
                {navLinks.map((link) => (
                  <button
                    key={link.name}
                    onClick={() => { navigateTo(link.page); setMobileMenuOpen(false); }}
                    className={`text-left py-2 px-3 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                      currentPage === link.page
                        ? 'bg-neutral-50 text-neutral-950 font-semibold'
                        : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-950'
                    }`}
                  >
                    {link.name}
                  </button>
                ))}
              </div>

              {/* Categories mobile quick sublist */}
              <div className="border-t border-neutral-100 pt-3">
                <p className="px-3 text-[10px] font-semibold text-neutral-400 uppercase tracking-wider mb-2">Featured Categories</p>
                <div className="grid grid-cols-2 gap-2">
                  <button onClick={() => { navigateTo('products', { categorySlug: 'electronics' }); setMobileMenuOpen(false); }} className="text-left px-3 py-2 text-xs font-medium text-neutral-700 bg-neutral-50 rounded-xl hover:bg-neutral-100 transition cursor-pointer">
                    Electronics
                  </button>
                  <button onClick={() => { navigateTo('products', { categorySlug: 'apparel' }); setMobileMenuOpen(false); }} className="text-left px-3 py-2 text-xs font-medium text-neutral-700 bg-neutral-50 rounded-xl hover:bg-neutral-100 transition cursor-pointer">
                    Apparel
                  </button>
                  <button onClick={() => { navigateTo('products', { categorySlug: 'accessories' }); setMobileMenuOpen(false); }} className="text-left px-3 py-2 text-xs font-medium text-neutral-700 bg-neutral-50 rounded-xl hover:bg-neutral-100 transition cursor-pointer">
                    Accessories
                  </button>
                  <button onClick={() => { navigateTo('products', { categorySlug: 'office-living' }); setMobileMenuOpen(false); }} className="text-left px-3 py-2 text-xs font-medium text-neutral-700 bg-neutral-50 rounded-xl hover:bg-neutral-100 transition cursor-pointer">
                    Office & Living
                  </button>
                </div>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
