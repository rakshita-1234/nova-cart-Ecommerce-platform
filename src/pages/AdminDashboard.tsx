import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShieldCheck,
  LayoutDashboard,
  ShoppingBag,
  FolderTree,
  ClipboardList,
  Users,
  TrendingUp,
  AlertTriangle,
  Plus,
  Edit,
  Trash,
  X,
  Search,
  RefreshCw,
  Star,
  Tag,
  Upload,
} from 'lucide-react';
import { productService } from '../services/product.service';
import { authService } from '../services/auth.service';
import { Product, Category, Order, User, Coupon, AnalyticsSummary } from '../types';
import { useAuth } from '../context/AuthContext';
import { useNavigation } from '../context/NavigationContext';
import { useToast } from '../context/ToastContext';
import { FALLBACK_AVATAR, FALLBACK_IMAGE, formatINR, slugify } from '../lib/format';

export default function AdminDashboard() {
  const { user, loading: authLoading } = useAuth();
  const { navigateTo } = useNavigation();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<
    'analytics' | 'products' | 'categories' | 'orders' | 'users' | 'coupons'
  >('analytics');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  // Product modal
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showProductForm, setShowProductForm] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [productForm, setProductForm] = useState({
    name: '',
    sku: '',
    brand: '',
    categoryId: '',
    price: 0,
    originalPrice: 0,
    stock: 0,
    shortDescription: '',
    description: '',
    warrantyInfo: '',
    imageUrl: '',
    featured: false,
    isNew: true,
    deal: false,
  });

  // Category modal
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [categoryForm, setCategoryForm] = useState({
    name: '',
    slug: '',
    description: '',
    image: '',
  });

  // Coupon modal
  const [showCouponForm, setShowCouponForm] = useState(false);
  const [couponForm, setCouponForm] = useState({
    code: '',
    description: '',
    discountType: 'percentage' as 'percentage' | 'fixed',
    value: 10,
    minOrderAmount: 999,
    expiryDate: new Date(Date.now() + 90 * 24 * 3600 * 1000).toISOString().slice(0, 10),
  });

  // Custom delete confirmation modal
  const [confirmDelete, setConfirmDelete] = useState<{
    label: string;
    onConfirm: () => Promise<void>;
  } | null>(null);

  const loadDashboardData = useCallback(async () => {
    if (!user || user.role !== 'admin') return;
    setLoading(true);
    setError(null);
    try {
      const [prodRes, catList, orderList, userList, couponList, stats] = await Promise.all([
        productService.getProducts({ limit: 100, includeInactive: true }),
        productService.getCategories(),
        productService.getOrders(),
        authService.getAllUsers(),
        productService.getCoupons(),
        productService.getAdminAnalytics(),
      ]);
      setProducts(prodRes.products);
      setCategories(catList);
      setOrders(orderList);
      setUsers(userList);
      setCoupons(couponList);
      setAnalytics(stats);
    } catch (err: any) {
      setError(err.message || 'Failed to load admin workspace data.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading && user?.role === 'admin') {
      loadDashboardData();
    }
  }, [authLoading, user, loadDashboardData]);

  if (authLoading) {
    return <div className="py-24 text-center text-sm text-neutral-500">Verifying administrator session...</div>;
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center font-sans space-y-5">
        <div className="h-14 w-14 bg-red-50 rounded-full border border-red-200 flex items-center justify-center mx-auto text-red-600">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <div className="space-y-1.5">
          <h1 className="text-2xl font-extrabold text-neutral-900 tracking-tight">Admin Access Required</h1>
          <p className="text-xs text-neutral-500 leading-relaxed">
            This dashboard is restricted to authorized administrators. Role enforcement is verified on the database server using Row Level Security.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigateTo('home')}
          className="bg-neutral-900 text-white rounded-xl py-2.5 px-6 text-xs font-semibold hover:bg-neutral-800 cursor-pointer"
        >
          Return Home
        </button>
      </div>
    );
  }

  const handleImageFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    try {
      const publicUrl = await productService.uploadImage(file);
      setProductForm((prev) => ({ ...prev, imageUrl: publicUrl }));
      showToast('Image uploaded to Supabase Storage.', 'success');
    } catch (err: any) {
      showToast(err.message || 'Image upload failed.', 'error');
    } finally {
      setUploadingImg(false);
    }
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        name: productForm.name,
        sku: productForm.sku || undefined,
        brand: productForm.brand,
        categoryId: productForm.categoryId,
        price: Number(productForm.price),
        originalPrice: Number(productForm.originalPrice) || undefined,
        stock: Number(productForm.stock),
        shortDescription: productForm.shortDescription,
        description: productForm.description,
        warrantyInfo: productForm.warrantyInfo,
        images: productForm.imageUrl ? [productForm.imageUrl] : [],
        featured: productForm.featured,
        isNew: productForm.isNew,
        deal: productForm.deal,
      };
      if (editingProduct) {
        await productService.updateProduct(editingProduct.id, payload);
        showToast('Product updated.', 'success');
      } else {
        await productService.addProduct(payload);
        showToast('Product created.', 'success');
      }
      setShowProductForm(false);
      setEditingProduct(null);
      await loadDashboardData();
    } catch (err: any) {
      showToast(err.message || 'Failed to save product.', 'error');
    }
  };

  const handleCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingCategory) {
        await productService.updateCategory(editingCategory.id, categoryForm);
        showToast('Category updated.', 'success');
      } else {
        await productService.addCategory(categoryForm);
        showToast('Category created.', 'success');
      }
      setShowCategoryForm(false);
      setEditingCategory(null);
      await loadDashboardData();
    } catch (err: any) {
      showToast(err.message || 'Failed to save category.', 'error');
    }
  };

  const handleCouponSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await productService.addCoupon({
        code: couponForm.code.toUpperCase().trim(),
        description: couponForm.description.trim(),
        discountType: couponForm.discountType,
        value: Number(couponForm.value),
        minOrderAmount: Number(couponForm.minOrderAmount),
        expiryDate: new Date(couponForm.expiryDate).toISOString(),
        active: true,
      });
      setShowCouponForm(false);
      setCouponForm({
        code: '',
        description: '',
        discountType: 'percentage',
        value: 10,
        minOrderAmount: 999,
        expiryDate: new Date(Date.now() + 90 * 24 * 3600 * 1000).toISOString().slice(0, 10),
      });
      showToast('Coupon created.', 'success');
      await loadDashboardData();
    } catch (err: any) {
      showToast(err.message || 'Failed to create coupon.', 'error');
    }
  };

  const tabs = [
    { key: 'analytics', label: 'Overview', icon: LayoutDashboard },
    { key: 'products', label: 'Products', icon: ShoppingBag },
    { key: 'categories', label: 'Categories', icon: FolderTree },
    { key: 'orders', label: 'Orders', icon: ClipboardList },
    { key: 'coupons', label: 'Coupons', icon: Tag },
    { key: 'users', label: 'Customers', icon: Users },
  ] as const;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans min-h-screen text-neutral-800">
      <div className="text-left border-b border-neutral-100 pb-6 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-neutral-900 tracking-tight flex items-center gap-2">
            <ShieldCheck className="h-8 w-8 text-neutral-900" /> Admin Dashboard
          </h1>
          <p className="text-xs text-neutral-500 font-light mt-1 font-mono uppercase">
            Manage catalog, orders, coupons, and customer accounts
          </p>
        </div>

        <button
          type="button"
          onClick={loadDashboardData}
          className="bg-neutral-50 hover:bg-neutral-100 border border-neutral-200 text-neutral-800 rounded-xl px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Refresh Data
        </button>
      </div>

      {/* TABS */}
      <div className="flex border-b border-neutral-200 gap-1 overflow-x-auto pb-px mb-8">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              type="button"
              key={tab.key}
              onClick={() => {
                setActiveTab(tab.key);
                setSearchQuery('');
              }}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-t-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                activeTab === tab.key
                  ? 'bg-neutral-900 text-white'
                  : 'text-neutral-500 hover:text-neutral-900 hover:bg-neutral-50'
              }`}
            >
              <Icon className="h-4 w-4" /> {tab.label}
            </button>
          );
        })}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-4 text-xs mb-6 flex items-center justify-between gap-4">
          <span>{error}</span>
          <button type="button" onClick={loadDashboardData} className="font-bold underline cursor-pointer">
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="py-20 text-center text-xs text-neutral-500 font-mono animate-pulse">
          Loading dashboard metrics...
        </div>
      ) : (
        <div className="space-y-6 text-left">
          {/* OVERVIEW */}
          {activeTab === 'analytics' && analytics && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                {[
                  { label: 'Total Revenue', val: formatINR(analytics.totalSales), note: 'Excludes cancelled orders' },
                  { label: 'Orders', val: String(analytics.totalOrders), note: 'Active order records' },
                  { label: 'Products', val: String(analytics.totalProducts), note: `${analytics.lowStockCount} low stock (<10)` },
                  { label: 'Accounts', val: String(analytics.totalUsers), note: `${analytics.adminCount} admin account(s)` },
                ].map((c) => (
                  <div key={c.label} className="border border-neutral-150 bg-white rounded-3xl p-5 shadow-sm space-y-1.5">
                    <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">{c.label}</p>
                    <p className="text-2xl font-extrabold font-mono text-neutral-950">{c.val}</p>
                    <p className="text-[11px] text-neutral-500">{c.note}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="border border-neutral-150 bg-white rounded-3xl p-6 shadow-sm space-y-4">
                  <h2 className="text-sm font-extrabold text-neutral-900 uppercase flex items-center gap-1.5">
                    <TrendingUp className="h-4 w-4" /> Top Selling Products
                  </h2>
                  {analytics.topSellers.length === 0 ? (
                    <p className="text-xs text-neutral-500">No sales recorded yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {analytics.topSellers.map((item, idx) => (
                        <div key={item.name} className="flex justify-between items-center text-xs gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="font-mono text-neutral-400 font-bold">#{idx + 1}</span>
                            <img
                              src={item.image || FALLBACK_IMAGE}
                              alt={item.name}
                              className="h-8 w-8 object-cover rounded-lg bg-neutral-50 shrink-0"
                            />
                            <span className="font-bold text-neutral-900 truncate">{item.name}</span>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="font-mono font-bold text-neutral-950">{formatINR(item.salesTotal)}</p>
                            <p className="text-[10px] text-neutral-400 font-mono">{item.unitsSold} sold</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="border border-neutral-150 bg-white rounded-3xl p-6 shadow-sm space-y-4">
                  <h2 className="text-sm font-extrabold text-neutral-900 uppercase">Recent Orders</h2>
                  {orders.length === 0 ? (
                    <p className="text-xs text-neutral-500">No orders placed yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {orders.slice(0, 5).map((ord) => (
                        <div key={ord.id} className="flex justify-between items-center text-xs py-1.5 border-b border-neutral-100 last:border-0">
                          <div>
                            <p className="font-mono font-bold text-neutral-900">{ord.orderNumber}</p>
                            <p className="text-[10px] text-neutral-500">
                              {new Date(ord.createdAt).toLocaleDateString('en-IN')} · {ord.userName}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-mono font-bold text-neutral-950">{formatINR(ord.totalAmount)}</p>
                            <span className="text-[10px] font-semibold uppercase text-neutral-500">{ord.orderStatus}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* PRODUCTS */}
          {activeTab === 'products' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 bg-neutral-50 border border-neutral-150 rounded-2xl p-4">
                <div className="relative flex-1 max-w-sm">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
                  <input
                    type="search"
                    placeholder="Filter by name, brand, or SKU..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-white border border-neutral-200 rounded-xl pl-9 pr-4 py-2 text-xs outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingProduct(null);
                    setProductForm({
                      name: '',
                      sku: '',
                      brand: '',
                      categoryId: categories[0]?.id || '',
                      price: 0,
                      originalPrice: 0,
                      stock: 10,
                      shortDescription: '',
                      description: '',
                      warrantyInfo: '',
                      imageUrl: '',
                      featured: false,
                      isNew: true,
                      deal: false,
                    });
                    setShowProductForm(true);
                  }}
                  className="bg-neutral-900 text-white rounded-xl py-2 px-4 text-xs font-bold hover:bg-neutral-800 flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
                >
                  <Plus className="h-4 w-4" /> Add Product
                </button>
              </div>

              <div className="border border-neutral-150 rounded-3xl bg-white overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-neutral-50 border-b border-neutral-150 text-neutral-500 font-bold uppercase font-mono text-[10px]">
                        <th className="p-4">Product</th>
                        <th className="p-4">Category</th>
                        <th className="p-4">Stock</th>
                        <th className="p-4">Price (INR)</th>
                        <th className="p-4">Rating</th>
                        <th className="p-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {products
                        .filter((p) => {
                          const q = searchQuery.toLowerCase();
                          return (
                            p.name.toLowerCase().includes(q) ||
                            p.brand.toLowerCase().includes(q) ||
                            p.sku.toLowerCase().includes(q)
                          );
                        })
                        .map((p) => (
                          <tr key={p.id} className="hover:bg-neutral-50/50">
                            <td className="p-4">
                              <div className="flex items-center gap-3">
                                <img
                                  src={p.images?.[0] || FALLBACK_IMAGE}
                                  alt={p.name}
                                  className="h-10 w-10 object-cover rounded-xl bg-neutral-100 shrink-0"
                                />
                                <div>
                                  <p className="font-bold text-neutral-900">{p.name}</p>
                                  <p className="text-[10px] text-neutral-400 font-mono">
                                    {p.brand} · {p.sku}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="p-4 text-neutral-600">{p.category}</td>
                            <td className="p-4">
                              <span className={`font-mono font-bold ${p.stock < 10 ? 'text-red-600' : 'text-neutral-800'}`}>
                                {p.stock}
                              </span>
                            </td>
                            <td className="p-4 font-mono font-bold text-neutral-900">{formatINR(p.price)}</td>
                            <td className="p-4">
                              <span className="inline-flex items-center gap-1 font-mono">
                                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                                {p.rating.toFixed(1)}
                              </span>
                            </td>
                            <td className="p-4 text-right">
                              <div className="flex gap-1.5 justify-end">
                                <button
                                  type="button"
                                  aria-label={`Edit ${p.name}`}
                                  onClick={() => {
                                    setEditingProduct(p);
                                    setProductForm({
                                      name: p.name,
                                      sku: p.sku,
                                      brand: p.brand,
                                      categoryId: p.categoryId || categories[0]?.id || '',
                                      price: p.price,
                                      originalPrice: p.originalPrice || 0,
                                      stock: p.stock,
                                      shortDescription: p.shortDescription || '',
                                      description: p.description,
                                      warrantyInfo: p.warrantyInfo || '',
                                      imageUrl: p.images?.[0] || '',
                                      featured: Boolean(p.featured),
                                      isNew: Boolean(p.isNew),
                                      deal: Boolean(p.deal),
                                    });
                                    setShowProductForm(true);
                                  }}
                                  className="p-1.5 rounded-lg border border-neutral-200 hover:bg-neutral-100 cursor-pointer"
                                >
                                  <Edit className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  aria-label={`Delete ${p.name}`}
                                  onClick={() =>
                                    setConfirmDelete({
                                      label: `product "${p.name}"`,
                                      onConfirm: async () => {
                                        await productService.deleteProduct(p.id);
                                        showToast('Product deleted.', 'success');
                                        await loadDashboardData();
                                      },
                                    })
                                  }
                                  className="p-1.5 rounded-lg border border-neutral-200 hover:bg-red-50 hover:text-red-600 cursor-pointer"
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
            </div>
          )}

          {/* CATEGORIES */}
          {activeTab === 'categories' && (
            <div className="space-y-5">
              <div className="flex justify-between items-center bg-neutral-50 border border-neutral-150 rounded-2xl p-4">
                <span className="text-xs font-mono font-bold text-neutral-500 uppercase">
                  {categories.length} Categories
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setEditingCategory(null);
                    setCategoryForm({ name: '', slug: '', description: '', image: '' });
                    setShowCategoryForm(true);
                  }}
                  className="bg-neutral-900 text-white rounded-xl py-2 px-4 text-xs font-bold hover:bg-neutral-800 flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="h-4 w-4" /> Add Category
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {categories.map((cat) => (
                  <div key={cat.id} className="border border-neutral-150 rounded-2xl p-4 flex gap-4 bg-white items-center relative">
                    <img
                      src={cat.image || FALLBACK_IMAGE}
                      alt={cat.name}
                      className="h-16 w-16 object-cover rounded-xl bg-neutral-50 shrink-0"
                    />
                    <div className="space-y-1 pr-14 min-w-0">
                      <h3 className="font-extrabold text-neutral-900 text-sm">{cat.name}</h3>
                      <p className="text-[10px] text-neutral-400 font-mono">{cat.slug} · {cat.productCount ?? 0} products</p>
                      <p className="text-xs text-neutral-500 line-clamp-1">{cat.description}</p>
                    </div>
                    <div className="absolute top-4 right-4 flex gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCategory(cat);
                          setCategoryForm({
                            name: cat.name,
                            slug: cat.slug,
                            description: cat.description,
                            image: cat.image,
                          });
                          setShowCategoryForm(true);
                        }}
                        className="p-1.5 rounded-lg border border-neutral-200 hover:bg-neutral-50 cursor-pointer"
                      >
                        <Edit className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmDelete({
                            label: `category "${cat.name}"`,
                            onConfirm: async () => {
                              await productService.deleteCategory(cat.id);
                              showToast('Category deleted.', 'success');
                              await loadDashboardData();
                            },
                          })
                        }
                        className="p-1.5 rounded-lg border border-neutral-200 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                      >
                        <Trash className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ORDERS */}
          {activeTab === 'orders' && (
            <div className="border border-neutral-150 rounded-3xl bg-white overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-neutral-50 border-b border-neutral-150 text-neutral-500 font-bold uppercase font-mono text-[10px]">
                      <th className="p-4">Order</th>
                      <th className="p-4">Customer</th>
                      <th className="p-4">Total</th>
                      <th className="p-4">Payment</th>
                      <th className="p-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {orders.map((ord) => (
                      <tr key={ord.id}>
                        <td className="p-4 font-mono font-bold text-neutral-900">
                          {ord.orderNumber}
                          <div className="text-[10px] text-neutral-400 font-normal">
                            {new Date(ord.createdAt).toLocaleDateString('en-IN')}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="font-semibold text-neutral-900">{ord.userName}</div>
                          <div className="text-[10px] text-neutral-500 font-mono">{ord.userEmail}</div>
                        </td>
                        <td className="p-4 font-mono font-bold">{formatINR(ord.totalAmount)}</td>
                        <td className="p-4">
                          <span className="text-[11px] font-medium uppercase">{ord.paymentMethod}</span>
                          <div className="text-[10px] text-neutral-500">{ord.paymentStatus}</div>
                        </td>
                        <td className="p-4">
                          <select
                            value={ord.orderStatus}
                            onChange={async (e) => {
                              try {
                                await productService.updateOrderStatus(ord.id, {
                                  orderStatus: e.target.value as Order['orderStatus'],
                                });
                                showToast('Order status updated.', 'success');
                                await loadDashboardData();
                              } catch (err: any) {
                                showToast(err.message || 'Update failed.', 'error');
                              }
                            }}
                            className="bg-neutral-50 border border-neutral-200 rounded-lg text-xs font-semibold px-2.5 py-1.5 cursor-pointer"
                          >
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="processing">Processing</option>
                            <option value="shipped">Shipped</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* COUPONS */}
          {activeTab === 'coupons' && (
            <div className="space-y-5">
              <div className="flex justify-between items-center bg-neutral-50 border border-neutral-150 rounded-2xl p-4">
                <span className="text-xs font-mono font-bold text-neutral-500 uppercase">
                  {coupons.length} Coupons
                </span>
                <button
                  type="button"
                  onClick={() => setShowCouponForm(true)}
                  className="bg-neutral-900 text-white rounded-xl py-2 px-4 text-xs font-bold hover:bg-neutral-800 flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="h-4 w-4" /> Create Coupon
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {coupons.map((c) => (
                  <div key={c.code} className="border border-neutral-150 rounded-2xl p-5 bg-white flex justify-between items-start gap-4">
                    <div className="space-y-1">
                      <span className="font-mono font-bold text-sm text-neutral-950 bg-neutral-100 px-2.5 py-0.5 rounded-lg">
                        {c.code}
                      </span>
                      <p className="text-xs text-neutral-600 pt-1">
                        {c.discountType === 'percentage' ? `${c.value}% off` : `${formatINR(c.value)} flat off`}
                        {c.minOrderAmount ? ` · Min ${formatINR(c.minOrderAmount)}` : ''}
                      </p>
                      <p className="text-[11px] text-neutral-400">
                        Expires: {new Date(c.expiryDate).toLocaleDateString('en-IN')}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setConfirmDelete({
                          label: `coupon "${c.code}"`,
                          onConfirm: async () => {
                            await productService.deleteCoupon(c.code);
                            showToast('Coupon deleted.', 'success');
                            await loadDashboardData();
                          },
                        })
                      }
                      className="p-1.5 rounded-lg border border-neutral-200 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                    >
                      <Trash className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* USERS */}
          {activeTab === 'users' && (
            <div className="border border-neutral-150 rounded-3xl bg-white overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-neutral-50 border-b border-neutral-150 text-neutral-500 font-bold uppercase font-mono text-[10px]">
                      <th className="p-4">User</th>
                      <th className="p-4">Email</th>
                      <th className="p-4">Role</th>
                      <th className="p-4 text-right">Update Role</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={u.avatar || FALLBACK_AVATAR}
                              alt={u.name}
                              className="h-8 w-8 rounded-full object-cover bg-neutral-100"
                            />
                            <span className="font-bold text-neutral-900">{u.name}</span>
                          </div>
                        </td>
                        <td className="p-4 font-mono text-neutral-600">{u.email}</td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            u.role === 'admin' ? 'bg-neutral-900 text-white' : 'bg-neutral-100 text-neutral-600'
                          }`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          {u.id === user.id ? (
                            <span className="text-neutral-400 italic">Current Admin</span>
                          ) : (
                            <select
                              value={u.role}
                              onChange={async (e) => {
                                try {
                                  await authService.updateUserRole(u.id, e.target.value as 'admin' | 'customer');
                                  showToast('Role updated.', 'success');
                                  await loadDashboardData();
                                } catch (err: any) {
                                  showToast(err.message || 'Could not update role.', 'error');
                                }
                              }}
                              className="bg-neutral-50 border border-neutral-200 rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer"
                            >
                              <option value="customer">Customer</option>
                              <option value="admin">Admin</option>
                            </select>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* PRODUCT MODAL */}
      <AnimatePresence>
        {showProductForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.96 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.96 }}
              className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-5 max-h-[90vh] overflow-y-auto text-left relative"
            >
              <button
                type="button"
                onClick={() => setShowProductForm(false)}
                className="absolute top-5 right-5 p-1.5 rounded-full hover:bg-neutral-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
              <h2 className="text-xl font-extrabold text-neutral-900">
                {editingProduct ? 'Edit Product' : 'Add Product'}
              </h2>
              <form onSubmit={handleProductSubmit} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-neutral-500 uppercase block">Name</label>
                    <input
                      type="text"
                      required
                      value={productForm.name}
                      onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-neutral-500 uppercase block">Brand</label>
                    <input
                      type="text"
                      required
                      value={productForm.brand}
                      onChange={(e) => setProductForm({ ...productForm, brand: e.target.value })}
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-neutral-500 uppercase block">Price (₹)</label>
                    <input
                      type="number"
                      min="0"
                      required
                      value={productForm.price}
                      onChange={(e) => setProductForm({ ...productForm, price: Number(e.target.value) })}
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-neutral-500 uppercase block">MRP (₹)</label>
                    <input
                      type="number"
                      min="0"
                      value={productForm.originalPrice}
                      onChange={(e) => setProductForm({ ...productForm, originalPrice: Number(e.target.value) })}
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-neutral-500 uppercase block">Stock</label>
                    <input
                      type="number"
                      min="0"
                      required
                      value={productForm.stock}
                      onChange={(e) => setProductForm({ ...productForm, stock: Number(e.target.value) })}
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-neutral-500 uppercase block">SKU</label>
                    <input
                      type="text"
                      value={productForm.sku}
                      onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })}
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 font-mono"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-neutral-500 uppercase block">Category</label>
                  <select
                    required
                    value={productForm.categoryId}
                    onChange={(e) => setProductForm({ ...productForm, categoryId: e.target.value })}
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2"
                  >
                    <option value="">Select Category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-neutral-500 uppercase block">Product Image (URL or Upload)</label>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      placeholder="https://..."
                      value={productForm.imageUrl}
                      onChange={(e) => setProductForm({ ...productForm, imageUrl: e.target.value })}
                      className="flex-1 bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2"
                    />
                    <label className="bg-neutral-100 border border-neutral-200 hover:bg-neutral-200 rounded-xl px-3 py-2 cursor-pointer inline-flex items-center gap-1.5 font-semibold shrink-0">
                      <Upload className="h-3.5 w-3.5" />
                      {uploadingImg ? 'Uploading...' : 'Upload'}
                      <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleImageFileUpload} />
                    </label>
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-neutral-500 uppercase block">Description</label>
                  <textarea
                    required
                    rows={3}
                    value={productForm.description}
                    onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-3 resize-none"
                  />
                </div>
                <div className="flex flex-wrap gap-4 pt-1">
                  {[
                    { key: 'featured', label: 'Featured' },
                    { key: 'isNew', label: 'New Arrival' },
                    { key: 'deal', label: 'Deal Drop' },
                  ].map((flag) => (
                    <label key={flag.key} className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean((productForm as any)[flag.key])}
                        onChange={(e) => setProductForm({ ...productForm, [flag.key]: e.target.checked })}
                        className="h-4 w-4 accent-neutral-900"
                      />
                      <span>{flag.label}</span>
                    </label>
                  ))}
                </div>
                <div className="flex justify-end gap-2 pt-3 border-t border-neutral-100">
                  <button
                    type="button"
                    onClick={() => setShowProductForm(false)}
                    className="border border-neutral-200 rounded-xl px-4 py-2 font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-neutral-900 text-white rounded-xl px-5 py-2 font-semibold hover:bg-neutral-800 cursor-pointer"
                  >
                    Save Product
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CATEGORY MODAL */}
      <AnimatePresence>
        {showCategoryForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.96 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.96 }}
              className="bg-white rounded-3xl max-w-md w-full p-6 space-y-5 text-left relative"
            >
              <button
                type="button"
                onClick={() => setShowCategoryForm(false)}
                className="absolute top-5 right-5 p-1.5 rounded-full hover:bg-neutral-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
              <h2 className="text-xl font-extrabold text-neutral-900">
                {editingCategory ? 'Edit Category' : 'Add Category'}
              </h2>
              <form onSubmit={handleCategorySubmit} className="space-y-4 text-xs">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-neutral-500 uppercase block">Name</label>
                  <input
                    type="text"
                    required
                    value={categoryForm.name}
                    onChange={(e) =>
                      setCategoryForm({
                        ...categoryForm,
                        name: e.target.value,
                        slug: editingCategory ? categoryForm.slug : slugify(e.target.value),
                      })
                    }
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-neutral-500 uppercase block">Image URL</label>
                  <input
                    type="url"
                    required
                    value={categoryForm.image}
                    onChange={(e) => setCategoryForm({ ...categoryForm, image: e.target.value })}
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-neutral-500 uppercase block">Description</label>
                  <textarea
                    required
                    rows={3}
                    value={categoryForm.description}
                    onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-3 resize-none"
                  />
                </div>
                <button type="submit" className="w-full bg-neutral-900 text-white rounded-xl py-2.5 font-semibold cursor-pointer">
                  Save Category
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* COUPON MODAL */}
      <AnimatePresence>
        {showCouponForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.96 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.96 }}
              className="bg-white rounded-3xl max-w-md w-full p-6 space-y-5 text-left relative"
            >
              <button
                type="button"
                onClick={() => setShowCouponForm(false)}
                className="absolute top-5 right-5 p-1.5 rounded-full hover:bg-neutral-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
              <h2 className="text-xl font-extrabold text-neutral-900">Create Coupon</h2>
              <form onSubmit={handleCouponSubmit} className="space-y-4 text-xs">
                <input
                  type="text"
                  required
                  placeholder="Code (e.g. SAVE20)"
                  value={couponForm.code}
                  onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 font-mono uppercase"
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={couponForm.discountType}
                    onChange={(e) => setCouponForm({ ...couponForm, discountType: e.target.value as any })}
                    className="bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Amount (₹)</option>
                  </select>
                  <input
                    type="number"
                    min="1"
                    required
                    placeholder="Value"
                    value={couponForm.value}
                    onChange={(e) => setCouponForm({ ...couponForm, value: Number(e.target.value) })}
                    className="bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 font-mono"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="number"
                    min="0"
                    placeholder="Min Order (₹)"
                    value={couponForm.minOrderAmount}
                    onChange={(e) => setCouponForm({ ...couponForm, minOrderAmount: Number(e.target.value) })}
                    className="bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 font-mono"
                  />
                  <input
                    type="date"
                    required
                    value={couponForm.expiryDate}
                    onChange={(e) => setCouponForm({ ...couponForm, expiryDate: e.target.value })}
                    className="bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 font-mono"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Short description"
                  value={couponForm.description}
                  onChange={(e) => setCouponForm({ ...couponForm, description: e.target.value })}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2"
                />
                <button type="submit" className="w-full bg-neutral-900 text-white rounded-xl py-2.5 font-semibold cursor-pointer">
                  Save Coupon
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* DELETE CONFIRMATION MODAL */}
      <AnimatePresence>
        {confirmDelete && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.96 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.96 }}
              className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 text-left"
            >
              <h3 className="text-base font-extrabold text-neutral-900">Confirm Deletion</h3>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Are you sure you want to permanently delete {confirmDelete.label}? This action cannot be undone.
              </p>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(null)}
                  className="border border-neutral-200 rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const action = confirmDelete.onConfirm;
                    setConfirmDelete(null);
                    try {
                      await action();
                    } catch (err: any) {
                      showToast(err.message || 'Delete failed.', 'error');
                    }
                  }}
                  className="bg-red-600 text-white rounded-xl px-4 py-2 text-xs font-semibold hover:bg-red-700 cursor-pointer"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
