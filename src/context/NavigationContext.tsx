import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

export type PageName =
  | 'home'
  | 'products'
  | 'product-details'
  | 'categories'
  | 'wishlist'
  | 'cart'
  | 'checkout'
  | 'order-success'
  | 'order-history'
  | 'profile'
  | 'settings'
  | 'login'
  | 'signup'
  | 'forgot-password'
  | 'reset-password'
  | 'admin'
  | 'about'
  | 'contact'
  | 'customer-service'
  | 'returns'
  | 'shipping'
  | 'faqs'
  | 'privacy'
  | 'terms'
  | 'sitemap'
  | 'not-found';

const VALID_PAGES = new Set<string>([
  'home',
  'products',
  'product-details',
  'categories',
  'wishlist',
  'cart',
  'checkout',
  'order-success',
  'order-history',
  'profile',
  'settings',
  'login',
  'signup',
  'forgot-password',
  'reset-password',
  'admin',
  'about',
  'contact',
  'customer-service',
  'returns',
  'shipping',
  'faqs',
  'privacy',
  'terms',
  'sitemap',
  'not-found',
]);

const PAGE_TITLES: Record<PageName, string> = {
  home: 'NovaCart — Modern Electronics, Apparel & Workspace Essentials',
  products: 'Shop All Products | NovaCart',
  'product-details': 'Product Details | NovaCart',
  categories: 'Categories | NovaCart',
  wishlist: 'Wishlist | NovaCart',
  cart: 'Shopping Cart | NovaCart',
  checkout: 'Checkout | NovaCart',
  'order-success': 'Order Confirmation | NovaCart',
  'order-history': 'Order History | NovaCart',
  profile: 'My Profile | NovaCart',
  settings: 'Account Settings | NovaCart',
  login: 'Sign In | NovaCart',
  signup: 'Create Account | NovaCart',
  'forgot-password': 'Forgot Password | NovaCart',
  'reset-password': 'Reset Password | NovaCart',
  admin: 'Admin Dashboard | NovaCart',
  about: 'About NovaCart | NovaCart',
  contact: 'Contact Us | NovaCart',
  'customer-service': 'Customer Service | NovaCart',
  returns: 'Returns & Exchanges | NovaCart',
  shipping: 'Shipping Policy | NovaCart',
  faqs: 'FAQs | NovaCart',
  privacy: 'Privacy Policy | NovaCart',
  terms: 'Terms of Service | NovaCart',
  sitemap: 'Sitemap | NovaCart',
  'not-found': 'Page Not Found | NovaCart',
};

export interface NavParams {
  productId?: string;
  categorySlug?: string;
  search?: string;
  orderId?: string;
  next?: PageName;
  brand?: string;
  rating?: string;
  minPrice?: string;
  maxPrice?: string;
  inStock?: boolean;
  sort?: string;
  pageNum?: number;
}

interface NavigationContextType {
  currentPage: PageName;
  activeProductId: string | null;
  activeCategorySlug: string | null;
  activeSearch: string;
  activeOrderId: string | null;
  redirectAfterLogin: PageName | null;
  history: PageName[];
  navigateTo: (page: PageName, params?: NavParams) => void;
  replaceQueryParams: (params: Record<string, string | undefined>) => void;
  goBack: () => void;
}

const NavigationContext = createContext<NavigationContextType | undefined>(undefined);

function parseUrlState() {
  const params = new URLSearchParams(window.location.search);
  const rawPage = params.get('page');
  const productId = params.get('productId') || params.get('id');
  const categorySlug = params.get('categorySlug') || params.get('category');
  const search = params.get('search') || '';
  const orderId = params.get('orderId');
  const next = params.get('next');

  let page: PageName = 'home';
  if (rawPage) {
    page = VALID_PAGES.has(rawPage) ? (rawPage as PageName) : 'not-found';
  } else if (productId) {
    page = 'product-details';
  } else if (categorySlug || search) {
    page = 'products';
  }

  return {
    page,
    productId: productId || null,
    categorySlug: categorySlug || null,
    search,
    orderId: orderId || null,
    next: next && VALID_PAGES.has(next) ? (next as PageName) : null,
  };
}

export function NavigationProvider({ children }: { children: React.ReactNode }) {
  const initial = parseUrlState();
  const [currentPage, setCurrentPage] = useState<PageName>(initial.page);
  const [activeProductId, setActiveProductId] = useState<string | null>(initial.productId);
  const [activeCategorySlug, setActiveCategorySlug] = useState<string | null>(initial.categorySlug);
  const [activeSearch, setActiveSearch] = useState<string>(initial.search);
  const [activeOrderId, setActiveOrderId] = useState<string | null>(initial.orderId);
  const [redirectAfterLogin, setRedirectAfterLogin] = useState<PageName | null>(initial.next);
  const [history, setHistory] = useState<PageName[]>([initial.page]);

  // Update browser tab title on route change
  useEffect(() => {
    document.title = PAGE_TITLES[currentPage] || 'NovaCart';
  }, [currentPage]);

  // Handle browser back / forward buttons
  useEffect(() => {
    const handlePopState = () => {
      const next = parseUrlState();
      setCurrentPage(next.page);
      setActiveProductId(next.productId);
      setActiveCategorySlug(next.categorySlug);
      setActiveSearch(next.search);
      setActiveOrderId(next.orderId);
      setRedirectAfterLogin(next.next);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateTo = useCallback((page: PageName, params?: NavParams) => {
    setHistory((prev) => [...prev, page]);
    setCurrentPage(page);

    const urlParams = new URLSearchParams();
    urlParams.set('page', page);

    if (params?.productId) urlParams.set('productId', params.productId);
    if (params?.categorySlug) urlParams.set('category', params.categorySlug);
    if (params?.search) urlParams.set('search', params.search);
    if (params?.orderId) urlParams.set('orderId', params.orderId);
    if (params?.next) urlParams.set('next', params.next);
    if (params?.brand) urlParams.set('brand', params.brand);
    if (params?.rating) urlParams.set('rating', params.rating);
    if (params?.minPrice) urlParams.set('minPrice', params.minPrice);
    if (params?.maxPrice) urlParams.set('maxPrice', params.maxPrice);
    if (params?.inStock) urlParams.set('inStock', '1');
    if (params?.sort) urlParams.set('sort', params.sort);
    if (params?.pageNum && params.pageNum > 1) urlParams.set('p', String(params.pageNum));

    const newUrl = `${window.location.pathname}?${urlParams.toString()}`;
    window.history.pushState({ page, params }, '', newUrl);

    setActiveProductId(params?.productId || null);
    setActiveCategorySlug(page === 'products' || page === 'categories' ? params?.categorySlug || null : null);
    setActiveSearch(page === 'products' ? params?.search || '' : '');
    setActiveOrderId(params?.orderId || null);
    setRedirectAfterLogin(params?.next || null);

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const replaceQueryParams = useCallback((params: Record<string, string | undefined>) => {
    const urlParams = new URLSearchParams(window.location.search);
    Object.entries(params).forEach(([k, v]) => {
      if (v === undefined || v === '') {
        urlParams.delete(k);
      } else {
        urlParams.set(k, v);
      }
    });
    const newUrl = `${window.location.pathname}?${urlParams.toString()}`;
    window.history.replaceState(window.history.state, '', newUrl);
    if ('search' in params) setActiveSearch(params.search || '');
    if ('category' in params) setActiveCategorySlug(params.category || null);
  }, []);

  const goBack = useCallback(() => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      navigateTo('home');
    }
  }, [navigateTo]);

  return (
    <NavigationContext.Provider
      value={{
        currentPage,
        activeProductId,
        activeCategorySlug,
        activeSearch,
        activeOrderId,
        redirectAfterLogin,
        history,
        navigateTo,
        replaceQueryParams,
        goBack,
      }}
    >
      {children}
    </NavigationContext.Provider>
  );
}

export function useNavigation() {
  const context = useContext(NavigationContext);
  if (!context) {
    throw new Error('useNavigation must be used within a NavigationProvider');
  }
  return context;
}
