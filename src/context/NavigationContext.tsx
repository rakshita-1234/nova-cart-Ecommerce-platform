import React, { createContext, useContext, useState, useEffect } from 'react';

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
  | 'not-found';

interface NavigationContextType {
  currentPage: PageName;
  activeProductId: string | null;
  activeCategorySlug: string | null;
  history: PageName[];
  navigateTo: (page: PageName, params?: { productId?: string; categorySlug?: string }) => void;
  goBack: () => void;
}

const NavigationContext = createContext<NavigationContextType | undefined>(undefined);

export function NavigationProvider({ children }: { children: React.ReactNode }) {
  const [currentPage, setCurrentPage] = useState<PageName>('home');
  const [activeProductId, setActiveProductId] = useState<string | null>(null);
  const [activeCategorySlug, setActiveCategorySlug] = useState<string | null>(null);
  const [history, setHistory] = useState<PageName[]>(['home']);

  // Sync URL search parameters on initial mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const pageParam = params.get('page');
    const productIdParam = params.get('productId') || params.get('id');
    const categorySlugParam = params.get('categorySlug') || params.get('category');

    if (productIdParam) {
      setActiveProductId(productIdParam);
      setCurrentPage('product-details');
      setHistory(['home', 'product-details']);
    } else if (pageParam) {
      setCurrentPage(pageParam as PageName);
      setHistory(['home', pageParam as PageName]);
    }

    if (categorySlugParam) {
      setActiveCategorySlug(categorySlugParam);
    }
  }, []);

  // Listen to popstate event (back/forward browser buttons)
  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      if (event.state) {
        const { page, params } = event.state;
        setCurrentPage(page || 'home');
        if (params?.productId) {
          setActiveProductId(params.productId);
        } else if (page !== 'product-details') {
          setActiveProductId(null);
        }
        if (params?.categorySlug) {
          setActiveCategorySlug(params.categorySlug);
        } else if (page !== 'products' && page !== 'categories') {
          setActiveCategorySlug(null);
        }
      } else {
        // Fallback parsing of URL
        const params = new URLSearchParams(window.location.search);
        const pageParam = params.get('page');
        const productIdParam = params.get('productId') || params.get('id');
        const categorySlugParam = params.get('categorySlug') || params.get('category');

        if (productIdParam) {
          setActiveProductId(productIdParam);
          setCurrentPage('product-details');
        } else {
          setCurrentPage((pageParam as PageName) || 'home');
          setActiveProductId(null);
        }
        setActiveCategorySlug(categorySlugParam || null);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Handle browser back behavior inside the iframe if possible, but state-based history is safer
  const navigateTo = (page: PageName, params?: { productId?: string; categorySlug?: string }) => {
    setHistory((prev) => [...prev, page]);
    setCurrentPage(page);
    
    // Sync to URL search params
    const urlParams = new URLSearchParams();
    urlParams.set('page', page);
    if (params?.productId) {
      urlParams.set('productId', params.productId);
    }
    if (params?.categorySlug) {
      urlParams.set('categorySlug', params.categorySlug);
    }

    const newUrl = `${window.location.pathname}?${urlParams.toString()}`;
    window.history.pushState({ page, params }, '', newUrl);

    if (params?.productId) {
      setActiveProductId(params.productId);
    } else if (page !== 'product-details') {
      setActiveProductId(null);
    }

    if (params?.categorySlug) {
      setActiveCategorySlug(params.categorySlug);
    } else if (page !== 'products' && page !== 'categories') {
      setActiveCategorySlug(null);
    }

    // Scroll to top on navigation
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goBack = () => {
    if (history.length > 1) {
      const newHistory = [...history];
      newHistory.pop(); // remove current
      const prevPage = newHistory[newHistory.length - 1];
      setHistory(newHistory);
      setCurrentPage(prevPage);
    } else {
      navigateTo('home');
    }
  };

  return (
    <NavigationContext.Provider
      value={{
        currentPage,
        activeProductId,
        activeCategorySlug,
        history,
        navigateTo,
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
