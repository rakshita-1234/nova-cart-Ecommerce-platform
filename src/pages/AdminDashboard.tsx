import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, LayoutDashboard, ShoppingBag, FolderTree, ClipboardList, Users, TrendingUp, AlertTriangle, 
  Plus, Edit, Trash, Check, X, Search, Eye, Filter, ArrowUpDown, ChevronRight, RefreshCw, Star
} from 'lucide-react';
import { api } from '../lib/api';
import { productService } from '../services/product.service';
import { authService } from '../services/auth.service';
import { Product, Category, Order, User } from '../types';
import { useAuth } from '../context/AuthContext';
import { useNavigation } from '../context/NavigationContext';

export default function AdminDashboard() {
  const { user } = useAuth();
  const { navigateTo } = useNavigation();

  // If not admin, block view
  if (!user || user.role !== 'admin') {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center font-sans space-y-6">
        <div className="h-14 w-14 bg-red-50 rounded-full border border-red-100 flex items-center justify-center mx-auto text-red-600 animate-bounce">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <div className="space-y-1.5">
          <h1 className="text-2xl font-extrabold text-neutral-900 tracking-tight">Access Prohibited</h1>
          <p className="text-xs text-neutral-400 font-light font-mono leading-relaxed">
            Your credentials lack admin-root privileges required to bind with this analytics workspace.
          </p>
        </div>
        <button 
          onClick={() => navigateTo('home')} 
          className="bg-neutral-900 text-white rounded-xl py-2 px-6 text-xs font-semibold hover:bg-neutral-800 cursor-pointer"
        >
          Return Home
        </button>
      </div>
    );
  }

  // Active admin tab
  const [activeTab, setActiveTab] = useState<'analytics' | 'products' | 'categories' | 'orders' | 'users'>('analytics');

  // Unified Loading
  const [loading, setLoading] = useState(true);

  // States
  const [analytics, setAnalytics] = useState<any>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  // Search & Filter overrides
  const [searchQuery, setSearchQuery] = useState('');

  // Forms / Modals
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showProductForm, setShowProductForm] = useState(false);
  const [productForm, setProductForm] = useState({
    name: '',
    price: 0,
    originalPrice: 0,
    description: '',
    category: '',
    images: [''],
    brand: '',
    stock: 0,
    colors: [''],
    sizes: [''],
    rating: 4.5
  });

  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [categoryForm, setCategoryForm] = useState({
    name: '',
    slug: '',
    description: '',
    image: '',
  });

  // Load all dashboard requirements
  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // Load products
      const prodRes = await productService.getProducts({ limit: 100 });
      const productsList = prodRes.products;
      setProducts(productsList);

      // Load categories
      const categoriesList = await productService.getCategories();
      setCategories(categoriesList);

      // Load orders
      const ordersList = await productService.getOrders();
      setOrders(ordersList);

      // Load users
      const usersList = await authService.getAllUsers();
      setUsers(usersList);

      // Calculate Analytics client-side using Firestore collections
      const totalSales = ordersList
        .filter(o => o.paymentStatus === 'paid')
        .reduce((sum, o) => sum + o.totalAmount, 0);

      const totalOrders = ordersList.length;
      const totalProducts = productsList.length;
      const totalUsers = usersList.length;
      const lowStockCount = productsList.filter(p => p.stock < 10).length;
      const adminCount = usersList.filter(u => u.role === 'admin').length;

      const salesByMonthMap: Record<string, number> = {};
      const categoriesMap: Record<string, number> = {};
      const productSalesMap: Record<string, { quantity: number; revenue: number }> = {};

      ordersList.forEach(o => {
        if (o.paymentStatus !== 'paid') return;
        
        const date = new Date(o.createdAt);
        const monthStr = date.toLocaleString('default', { month: 'short' }) + ' ' + date.getFullYear();
        salesByMonthMap[monthStr] = (salesByMonthMap[monthStr] || 0) + o.totalAmount;

        o.items.forEach(item => {
          const prod = productsList.find(p => p.id === item.productId);
          const cat = prod ? prod.category : 'Other';
          categoriesMap[cat] = (categoriesMap[cat] || 0) + (item.price * item.quantity);

          const pSales = productSalesMap[item.name] || { quantity: 0, revenue: 0 };
          pSales.quantity += item.quantity;
          pSales.revenue += item.price * item.quantity;
          productSalesMap[item.name] = pSales;
        });
      });

      const salesByMonth = Object.entries(salesByMonthMap).map(([month, amount]) => ({
        month,
        amount: Number(amount.toFixed(2))
      }));

      const salesByCategory = Object.entries(categoriesMap).map(([category, amount]) => ({
        category,
        amount: Number(amount.toFixed(2))
      }));

      const topSellingProducts = Object.entries(productSalesMap)
        .map(([name, data]) => ({
          name,
          quantity: data.quantity,
          revenue: Number(data.revenue.toFixed(2))
        }))
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 5);

      const computedAnalytics = {
        sales: {
          totalSales: totalSales.toFixed(2),
          totalOrders,
        },
        catalog: {
          totalProducts,
          lowStockCount,
          topSellers: topSellingProducts.map(item => {
            const p = productsList.find(prod => prod.name === item.name);
            return {
              name: item.name,
              image: p?.images[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
              salesTotal: item.revenue,
              unitsSold: item.quantity
            };
          })
        },
        users: {
          totalUsers,
          adminCount
        },
        salesByMonth,
        salesByCategory,
      };

      setAnalytics(computedAnalytics);

    } catch (err) {
      console.error('Failed to compile admin parameters', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  // 1. PRODUCTS CRUD OPERATIONS
  const handleProductDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      await productService.deleteProduct(id);
      setProducts(products.filter((p) => p.id !== id));
      loadDashboardData(); // Refresh analytics too
    } catch (err) {
      alert('Failed to delete product');
    }
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        ...productForm,
        images: productForm.images.filter(img => img.trim() !== ''),
        colors: productForm.colors.filter(col => col.trim() !== ''),
        sizes: productForm.sizes.filter(sz => sz.trim() !== ''),
      };

      if (editingProduct) {
        await productService.updateProduct(editingProduct.id, payload);
      } else {
        await productService.addProduct(payload);
      }

      setShowProductForm(false);
      setEditingProduct(null);
      // Reset
      setProductForm({
        name: '',
        price: 0,
        originalPrice: 0,
        description: '',
        category: '',
        images: [''],
        brand: '',
        stock: 0,
        colors: [''],
        sizes: [''],
        rating: 4.5
      });
      loadDashboardData();
    } catch (err) {
      alert('Failed to save product details.');
    }
  };

  const handleEditProductClick = (p: Product) => {
    setEditingProduct(p);
    setProductForm({
      name: p.name,
      price: p.price,
      originalPrice: p.originalPrice || 0,
      description: p.description,
      category: p.category,
      images: p.images,
      brand: p.brand,
      stock: p.stock,
      colors: p.colors || [''],
      sizes: p.sizes || [''],
      rating: p.rating
    });
    setShowProductForm(true);
  };

  // 2. CATEGORIES CRUD OPERATIONS
  const handleCategoryDelete = async (id: string) => {
    if (!confirm('Delete this collection? This may cause product misalignment.')) return;
    try {
      await productService.deleteCategory(id);
      setCategories(categories.filter((c) => c.id !== id));
      loadDashboardData();
    } catch (err) {
      alert('Failed to delete category');
    }
  };

  const handleCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingCategory) {
        await productService.updateCategory(editingCategory.id, categoryForm);
      } else {
        await productService.addCategory(categoryForm);
      }
      setShowCategoryForm(false);
      setEditingCategory(null);
      setCategoryForm({ name: '', slug: '', description: '', image: '' });
      loadDashboardData();
    } catch (err) {
      alert('Failed to save category');
    }
  };

  const handleEditCategoryClick = (c: Category) => {
    setEditingCategory(c);
    setCategoryForm({
      name: c.name,
      slug: c.slug,
      description: c.description,
      image: c.image
    });
    setShowCategoryForm(true);
  };

  // 3. ORDERS STATUS UPDATE
  const handleOrderStatusUpdate = async (id: string, status: string) => {
    try {
      await productService.updateOrderStatus(id, status as any);
      // Update locally
      setOrders(orders.map((o) => o.id === id ? { ...o, orderStatus: status as any } : o));
      loadDashboardData();
    } catch (err) {
      alert('Failed to update order status');
    }
  };

  // 4. USERS ROLE PROMOTION
  const handleUserRoleUpdate = async (id: string, role: string) => {
    try {
      await authService.updateProfile(id, undefined, undefined, role as any);
      setUsers(users.map((u) => u.id === id ? { ...u, role: role as any } : u));
    } catch (err) {
      alert('Failed to update user role');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans min-h-screen text-neutral-800">
      
      {/* HEADER SECTION */}
      <div className="text-left border-b border-neutral-100 pb-6 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-neutral-900 tracking-tight flex items-center gap-2">
            <ShieldCheck className="h-8 w-8 text-neutral-900" /> Admin Core
          </h1>
          <p className="text-xs text-neutral-400 font-light mt-1 font-mono uppercase">
            Fulfill orders, oversee catalogs, and trace transactions
          </p>
        </div>

        <button 
          onClick={loadDashboardData}
          className="bg-neutral-50 hover:bg-neutral-100 border border-neutral-200 text-neutral-800 rounded-xl px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Synchronize Data
        </button>
      </div>

      {/* HORIZONTAL CONTROLS TABS */}
      <div className="flex border-b border-neutral-150 gap-1.5 overflow-x-auto pb-px mb-8">
        {[
          { key: 'analytics', label: 'Analytics Engine', icon: LayoutDashboard },
          { key: 'products', label: 'Product Inventory', icon: ShoppingBag },
          { key: 'categories', label: 'Category Maps', icon: FolderTree },
          { key: 'orders', label: 'Order Pipeline', icon: ClipboardList },
          { key: 'users', label: 'User Directory', icon: Users },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              onClick={() => { setActiveTab(tab.key as any); setSearchQuery(''); }}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                activeTab === tab.key
                  ? 'bg-neutral-900 text-white border-t border-x border-neutral-900'
                  : 'text-neutral-500 hover:text-neutral-900 hover:bg-neutral-50'
              }`}
            >
              <Icon className="h-4 w-4" /> {tab.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="py-20 text-center text-xs text-neutral-450 font-mono animate-pulse">
          Fusing dashboard datasets...
        </div>
      ) : (
        <div className="space-y-6">
          
          {/* ================================== */}
          {/* TAB 1: ANALYTICS ENGINE */}
          {/* ================================== */}
          {activeTab === 'analytics' && analytics && (
            <div className="space-y-8 text-left">
              {/* TOP HERO METRIC CARDS */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                {[
                  { label: 'Total Revenue Generated', val: `$${analytics.sales.totalSales}`, trend: '+14% month-over-month', color: 'text-neutral-950' },
                  { label: 'Order Dispatches', val: analytics.sales.totalOrders, trend: 'Fulfillment rate 98.4%', color: 'text-neutral-850' },
                  { label: 'Registered Inventory', val: analytics.catalog.totalProducts, trend: `${analytics.catalog.lowStockCount} Low stock alerts`, color: 'text-neutral-800' },
                  { label: 'Customer Base', val: analytics.users.totalUsers, trend: `${analytics.users.adminCount} Security administrators`, color: 'text-neutral-750' },
                ].map((card, idx) => (
                  <div key={idx} className="border border-neutral-100 bg-white rounded-3xl p-5 shadow-sm space-y-2">
                    <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">{card.label}</p>
                    <p className={`text-2xl sm:text-3xl font-extrabold font-mono ${card.color}`}>{card.val}</p>
                    <p className="text-[9px] text-neutral-400 font-semibold font-mono uppercase">{card.trend}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* TOP SELLERS */}
                <div className="border border-neutral-100 bg-white rounded-3xl p-6 shadow-sm space-y-4">
                  <h3 className="text-sm font-extrabold text-neutral-900 uppercase tracking-tight flex items-center gap-1.5">
                    <TrendingUp className="h-4.5 w-4.5" /> High Velocity Inventory
                  </h3>
                  
                  <div className="space-y-3.5">
                    {analytics.catalog.topSellers.map((item: any, idx: number) => (
                      <div key={idx} className="flex justify-between items-center text-xs">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="font-mono text-neutral-350 font-bold">#{idx + 1}</span>
                          <img 
                            src={item.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80'} 
                            alt={item.name} 
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80';
                            }}
                            className="h-8 w-8 object-cover rounded-lg bg-neutral-50" 
                          />
                          <p className="font-bold text-neutral-900 truncate max-w-[180px] sm:max-w-xs">{item.name}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-mono font-bold text-neutral-950">${item.salesTotal}</p>
                          <p className="text-[9px] text-neutral-450 font-mono">{item.unitsSold} units drop</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* RECENT ACTIONS OR AUDIT LOG */}
                <div className="border border-neutral-100 bg-white rounded-3xl p-6 shadow-sm space-y-4">
                  <h3 className="text-sm font-extrabold text-neutral-900 uppercase tracking-tight">Recent Dispatched Pipelines</h3>
                  
                  <div className="space-y-3">
                    {orders.slice(0, 5).map((ord) => (
                      <div key={ord.id} className="flex justify-between items-center text-xs py-1.5 border-b border-neutral-50 last:border-0">
                        <div className="text-left">
                          <p className="font-mono font-bold text-neutral-900">{ord.id}</p>
                          <p className="text-[10px] text-neutral-450">{new Date(ord.createdAt).toLocaleDateString()} • {ord.items.length} Drops</p>
                        </div>
                        <div className="text-right">
                          <p className="font-mono font-bold text-neutral-950">${ord.totalAmount}</p>
                          <span className={`inline-block text-[8px] font-bold px-2 py-0.5 rounded-full border uppercase ${
                            ord.orderStatus === 'delivered' ? 'bg-green-50 border-green-200 text-green-700' : 'bg-yellow-50 border-yellow-200 text-yellow-700'
                          }`}>
                            {ord.orderStatus}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================================== */}
          {/* TAB 2: PRODUCTS INVENTORY CRUD */}
          {/* ================================== */}
          {activeTab === 'products' && (
            <div className="space-y-6 text-left">
              {/* TOP SUBBAR */}
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-neutral-50 border border-neutral-100 rounded-2xl p-4">
                <div className="relative flex-1 max-w-sm">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
                  <input 
                    type="text" 
                    placeholder="Search drops name, brand..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-white border border-neutral-150 rounded-xl pl-9 pr-4 py-2 text-xs text-neutral-800 outline-none"
                  />
                </div>

                <button 
                  onClick={() => {
                    setEditingProduct(null);
                    setProductForm({
                      name: '', price: 0, originalPrice: 0, description: '', category: '', images: [''], brand: '', stock: 0, colors: [''], sizes: [''], rating: 4.5
                    });
                    setShowProductForm(true);
                  }}
                  className="bg-neutral-900 text-white rounded-xl py-2 px-4 text-xs font-bold hover:bg-neutral-850 flex items-center justify-center gap-1.5 cursor-pointer self-start sm:self-auto"
                >
                  <Plus className="h-4 w-4" /> Add Premium Drop
                </button>
              </div>

              {/* PRODUCTS LIST TABLE */}
              <div className="border border-neutral-100 rounded-3xl bg-white overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-neutral-50 border-b border-neutral-100 text-neutral-500 font-bold uppercase font-mono text-[10px]">
                        <th className="p-4">Drop Info</th>
                        <th className="p-4">Category</th>
                        <th className="p-4">Stock Level</th>
                        <th className="p-4">Pricing</th>
                        <th className="p-4">Ratings</th>
                        <th className="p-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-50">
                      {products
                        .filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.brand.toLowerCase().includes(searchQuery.toLowerCase()))
                        .map((p) => (
                          <tr key={p.id} className="hover:bg-neutral-50/40 transition">
                            <td className="p-4 flex items-center gap-3">
                              <img 
                                src={p.images?.[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80'} 
                                alt={p.name} 
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80';
                                }}
                                className="h-10 w-10 object-cover rounded-xl bg-neutral-100" 
                              />
                              <div>
                                <p className="font-bold text-neutral-900 text-xs sm:text-sm">{p.name}</p>
                                <p className="text-[10px] text-neutral-400 font-mono uppercase">{p.brand}</p>
                              </div>
                            </td>
                            <td className="p-4 font-semibold text-neutral-600">{p.category}</td>
                            <td className="p-4">
                              <span className={`font-mono font-bold ${p.stock < 10 ? 'text-red-600' : 'text-neutral-700'}`}>
                                {p.stock} units
                              </span>
                            </td>
                            <td className="p-4 font-mono font-bold text-neutral-900">${p.price}</td>
                            <td className="p-4 flex items-center gap-1 mt-3">
                              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                              <span className="font-mono font-bold text-neutral-700">{p.rating}</span>
                            </td>
                            <td className="p-4 text-right">
                              <div className="flex gap-2 justify-end">
                                <button 
                                  onClick={() => handleEditProductClick(p)}
                                  className="p-1.5 rounded-lg border border-neutral-100 hover:bg-neutral-50 hover:text-neutral-950 transition cursor-pointer text-neutral-500"
                                >
                                  <Edit className="h-3.5 w-3.5" />
                                </button>
                                <button 
                                  onClick={() => handleProductDelete(p.id)}
                                  className="p-1.5 rounded-lg border border-neutral-100 hover:bg-neutral-50 hover:text-red-500 transition cursor-pointer text-neutral-400"
                                >
                                  <Trash className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* INVENTORY MODAL FORM */}
              <AnimatePresence>
                {showProductForm && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto"
                  >
                    <motion.div 
                      initial={{ scale: 0.95 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0.95 }}
                      className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto text-left relative"
                    >
                      <button 
                        onClick={() => { setShowProductForm(false); setEditingProduct(null); }}
                        className="absolute top-6 right-6 p-1.5 rounded-full hover:bg-neutral-100 transition cursor-pointer"
                      >
                        <X className="h-5 w-5" />
                      </button>

                      <div>
                        <h2 className="text-xl font-extrabold text-neutral-900 tracking-tight">
                          {editingProduct ? 'Edit Premium Drop' : 'Create Premium Drop'}
                        </h2>
                        <p className="text-[10px] text-neutral-400 font-mono uppercase mt-0.5">Define catalog drops specifications</p>
                      </div>

                      <form onSubmit={handleProductSubmit} className="space-y-4 text-xs text-neutral-800">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">Drop Name</label>
                            <input 
                              type="text" required placeholder="Nova Pro-X Headphones"
                              value={productForm.name}
                              onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                              className="w-full bg-neutral-50 border border-neutral-150 rounded-xl px-3 py-2 outline-none focus:border-neutral-350"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">Brand</label>
                            <input 
                              type="text" required placeholder="Nova Active"
                              value={productForm.brand}
                              onChange={(e) => setProductForm({ ...productForm, brand: e.target.value })}
                              className="w-full bg-neutral-50 border border-neutral-150 rounded-xl px-3 py-2 outline-none focus:border-neutral-350"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">Price ($)</label>
                            <input 
                              type="number" required
                              value={productForm.price}
                              onChange={(e) => setProductForm({ ...productForm, price: Number(e.target.value) })}
                              className="w-full bg-neutral-50 border border-neutral-150 rounded-xl px-3 py-2 outline-none focus:border-neutral-350 font-mono"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">Original Price ($)</label>
                            <input 
                              type="number"
                              value={productForm.originalPrice}
                              onChange={(e) => setProductForm({ ...productForm, originalPrice: Number(e.target.value) })}
                              className="w-full bg-neutral-50 border border-neutral-150 rounded-xl px-3 py-2 outline-none focus:border-neutral-350 font-mono"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">Stock Limit</label>
                            <input 
                              type="number" required
                              value={productForm.stock}
                              onChange={(e) => setProductForm({ ...productForm, stock: Number(e.target.value) })}
                              className="w-full bg-neutral-50 border border-neutral-150 rounded-xl px-3 py-2 outline-none focus:border-neutral-350 font-mono"
                            />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">Category</label>
                          <select
                            required
                            value={productForm.category}
                            onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                            className="w-full bg-neutral-50 border border-neutral-150 rounded-xl px-3 py-2 outline-none focus:border-neutral-350 font-sans font-bold"
                          >
                            <option value="">Select Collection</option>
                            {categories.map((c) => (
                              <option key={c.id} value={c.name}>{c.name}</option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">Main Image URL</label>
                          <input 
                            type="text" required placeholder="https://images.unsplash.com..."
                            value={productForm.images[0]}
                            onChange={(e) => {
                              const updated = [...productForm.images];
                              updated[0] = e.target.value;
                              setProductForm({ ...productForm, images: updated });
                            }}
                            className="w-full bg-neutral-50 border border-neutral-150 rounded-xl px-3 py-2 outline-none"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">Catalog Description</label>
                          <textarea 
                            required rows={3} placeholder="Acoustic description..."
                            value={productForm.description}
                            onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                            className="w-full bg-neutral-50 border border-neutral-150 rounded-xl p-3 outline-none focus:border-neutral-350 resize-none font-sans"
                          />
                        </div>

                        <div className="pt-4 border-t border-neutral-100 flex justify-end gap-3">
                          <button 
                            type="button" 
                            onClick={() => { setShowProductForm(false); setEditingProduct(null); }}
                            className="bg-white border border-neutral-200 text-neutral-700 rounded-xl px-4 py-2 font-semibold hover:bg-neutral-50 cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button 
                            type="submit" 
                            className="bg-neutral-900 text-white rounded-xl px-4 py-2 font-semibold hover:bg-neutral-855 cursor-pointer"
                          >
                            Save Drop Details
                          </button>
                        </div>
                      </form>

                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>

            </div>
          )}

          {/* ================================== */}
          {/* TAB 3: CATEGORIES CRUDS */}
          {/* ================================== */}
          {activeTab === 'categories' && (
            <div className="space-y-6 text-left">
              {/* TOP SUBBAR */}
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-neutral-50 border border-neutral-100 rounded-2xl p-4">
                <p className="text-xs text-neutral-450 font-mono font-medium uppercase">{categories.length} Collections Map registered</p>
                <button 
                  onClick={() => {
                    setEditingCategory(null);
                    setCategoryForm({ name: '', slug: '', description: '', image: '' });
                    setShowCategoryForm(true);
                  }}
                  className="bg-neutral-900 text-white rounded-xl py-2 px-4 text-xs font-bold hover:bg-neutral-850 flex items-center justify-center gap-1.5 cursor-pointer self-start sm:self-auto"
                >
                  <Plus className="h-4 w-4" /> Add Collection Map
                </button>
              </div>

              {/* LIST CATEGORIES */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {categories.map((cat) => (
                  <div key={cat.id} className="border border-neutral-100 rounded-2xl p-4 flex gap-4 bg-white shadow-sm relative items-center text-left">
                    <img 
                      src={cat.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80'} 
                      alt={cat.name} 
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80';
                      }}
                      className="h-16 w-16 object-cover rounded-xl bg-neutral-50" 
                    />
                    
                    <div className="space-y-1 pr-14 min-w-0">
                      <h4 className="font-extrabold text-neutral-900 text-sm">{cat.name}</h4>
                      <p className="text-[10px] text-neutral-400 font-mono uppercase">{cat.slug}</p>
                      <p className="text-xs text-neutral-450 font-light truncate max-w-xs">{cat.description}</p>
                    </div>

                    <div className="absolute top-4 right-4 flex gap-1">
                      <button 
                        onClick={() => handleEditCategoryClick(cat)}
                        className="p-1 rounded-full border border-neutral-100 hover:bg-neutral-50 text-neutral-500 cursor-pointer"
                      >
                        <Edit className="h-3.5 w-3.5" />
                      </button>
                      <button 
                        onClick={() => handleCategoryDelete(cat.id)}
                        className="p-1 rounded-full border border-neutral-100 hover:bg-neutral-50 text-neutral-400 hover:text-red-500 cursor-pointer"
                      >
                        <Trash className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* CATEGORY FORM MODAL */}
              <AnimatePresence>
                {showCategoryForm && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                  >
                    <motion.div 
                      initial={{ scale: 0.95 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0.95 }}
                      className="bg-white rounded-3xl max-w-md w-full p-6 space-y-6 text-left relative"
                    >
                      <button 
                        onClick={() => { setShowCategoryForm(false); setEditingCategory(null); }}
                        className="absolute top-6 right-6 p-1.5 rounded-full hover:bg-neutral-100 transition cursor-pointer"
                      >
                        <X className="h-5 w-5" />
                      </button>

                      <h2 className="text-xl font-extrabold text-neutral-900 tracking-tight">
                        {editingCategory ? 'Edit Collection' : 'Create Collection'}
                      </h2>

                      <form onSubmit={handleCategorySubmit} className="space-y-4 text-xs text-neutral-800">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">Collection Name</label>
                          <input 
                            type="text" required placeholder="Audio Systems"
                            value={categoryForm.name}
                            onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value, slug: e.target.value.toLowerCase().replace(/ /g, '-') })}
                            className="w-full bg-neutral-50 border border-neutral-150 rounded-xl px-3 py-2 outline-none"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">Collection Image URL</label>
                          <input 
                            type="text" required placeholder="https://images.unsplash.com..."
                            value={categoryForm.image}
                            onChange={(e) => setCategoryForm({ ...categoryForm, image: e.target.value })}
                            className="w-full bg-neutral-50 border border-neutral-150 rounded-xl px-3 py-2 outline-none"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">Description</label>
                          <textarea 
                            required rows={3} placeholder="Provide details..."
                            value={categoryForm.description}
                            onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                            className="w-full bg-neutral-50 border border-neutral-150 rounded-xl p-3 outline-none resize-none"
                          />
                        </div>

                        <button type="submit" className="w-full bg-neutral-900 text-white rounded-xl py-2.5 font-semibold hover:bg-neutral-800 cursor-pointer">
                          Save Collection
                        </button>
                      </form>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>

            </div>
          )}

          {/* ================================== */}
          {/* TAB 4: ORDER MANAGER PIPELINE */}
          {/* ================================== */}
          {activeTab === 'orders' && (
            <div className="space-y-6 text-left">
              <div className="bg-neutral-50 border border-neutral-100 rounded-2xl p-4 flex items-center justify-between text-xs">
                <span className="font-mono uppercase font-bold text-neutral-450">{orders.length} Active Pipelines Tracked</span>
              </div>

              <div className="border border-neutral-100 rounded-3xl bg-white overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-neutral-50 border-b border-neutral-100 text-neutral-500 font-bold uppercase font-mono text-[10px]">
                        <th className="p-4">Pipeline Ref</th>
                        <th className="p-4">Customer Details</th>
                        <th className="p-4">Fractions Total</th>
                        <th className="p-4">Fulfillment State</th>
                        <th className="p-4 text-right">Fulfill / Route Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-50">
                      {orders.map((ord) => (
                        <tr key={ord.id} className="hover:bg-neutral-50/40 transition">
                          <td className="p-4">
                            <span className="font-mono font-bold text-neutral-900">{ord.id}</span>
                            <p className="text-[10px] text-neutral-400 font-mono mt-0.5">{new Date(ord.createdAt).toLocaleDateString()}</p>
                          </td>
                          <td className="p-4">
                            <p className="font-bold text-neutral-800">{ord.shippingAddress?.name}</p>
                            <p className="text-[10px] text-neutral-400 font-mono">{ord.shippingAddress?.phone}</p>
                          </td>
                          <td className="p-4 font-mono font-bold text-neutral-900">${ord.totalAmount}</td>
                          <td className="p-4">
                            <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase ${
                              ord.orderStatus === 'delivered' ? 'bg-green-50 border-green-200 text-green-700' : 'bg-yellow-50 border-yellow-200 text-yellow-700'
                            }`}>
                              {ord.orderStatus}
                            </span>
                          </td>
                          <td className="p-4 text-right">
                            <select
                              value={ord.orderStatus}
                              onChange={(e) => handleOrderStatusUpdate(ord.id, e.target.value)}
                              className="bg-neutral-50 border border-neutral-150 rounded-lg text-xs font-semibold pl-2 pr-6 py-1 appearance-none outline-none cursor-pointer"
                            >
                              <option value="pending">Pending</option>
                              <option value="processing">Processing</option>
                              <option value="shipped">Shipped</option>
                              <option value="delivered">Delivered</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ================================== */}
          {/* TAB 5: USERS DIRECTORY */}
          {/* ================================== */}
          {activeTab === 'users' && (
            <div className="space-y-6 text-left">
              <div className="bg-neutral-50 border border-neutral-100 rounded-2xl p-4 flex items-center justify-between text-xs">
                <span className="font-mono uppercase font-bold text-neutral-450">{users.length} Active Identity Nodes</span>
              </div>

              <div className="border border-neutral-100 rounded-3xl bg-white overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-neutral-50 border-b border-neutral-100 text-neutral-500 font-bold uppercase font-mono text-[10px]">
                        <th className="p-4">Identity Node</th>
                        <th className="p-4">Registration Mail</th>
                        <th className="p-4">Fractions Role</th>
                        <th className="p-4 text-right">Adjust Access Rights</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-50">
                      {users.map((u) => (
                        <tr key={u.id} className="hover:bg-neutral-50/40 transition">
                          <td className="p-4 flex items-center gap-3">
                            <div className="h-8 w-8 rounded-full border overflow-hidden bg-neutral-100 flex items-center justify-center">
                              {u.avatar ? (
                                <img 
                                  src={u.avatar} 
                                  alt={u.name} 
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80';
                                  }}
                                  className="h-full w-full object-cover" 
                                />
                              ) : (
                                <Users className="h-4 w-4 text-neutral-400" />
                              )}
                            </div>
                            <p className="font-bold text-neutral-900">{u.name}</p>
                          </td>
                          <td className="p-4 font-mono font-medium text-neutral-500">{u.email}</td>
                          <td className="p-4">
                            <span className={`inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase ${
                              u.role === 'admin' ? 'bg-purple-50 text-purple-700 border border-purple-150' : 'bg-neutral-50 text-neutral-600 border border-neutral-150'
                            }`}>
                              {u.role}
                            </span>
                          </td>
                          <td className="p-4 text-right">
                            {user.email !== u.email ? (
                              <select
                                value={u.role}
                                onChange={(e) => handleUserRoleUpdate(u.id, e.target.value)}
                                className="bg-neutral-50 border border-neutral-150 rounded-lg text-xs font-semibold pl-2 pr-6 py-1 appearance-none outline-none cursor-pointer"
                              >
                                <option value="customer">Customer</option>
                                <option value="admin">Administrator</option>
                              </select>
                            ) : (
                              <span className="text-neutral-400 italic">Self (Unmodifiable)</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

        </div>
      )}

    </div>
  );
}
