import { Product, Category, Order, Review, Coupon } from '../types';
import { api } from '../lib/api';

export const productService = {
  // 1. CATEGORIES
  async getCategories(): Promise<Category[]> {
    return api.get<Category[]>('/categories/');
  },

  async addCategory(category: Omit<Category, 'id'> & { id?: string }): Promise<Category> {
    return api.post<Category>('/categories/', category);
  },

  async updateCategory(id: string, updates: Partial<Category>): Promise<Category> {
    return api.put<Category>(`/categories/${id}/`, updates);
  },

  async deleteCategory(id: string): Promise<void> {
    return api.delete<void>(`/categories/${id}/`);
  },

  // 2. PRODUCTS
  async getProducts(filters: {
    search?: string;
    category?: string;
    brand?: string;
    rating?: string;
    minPrice?: string;
    maxPrice?: string;
    sort?: string;
    page?: number;
    limit?: number;
  } = {}): Promise<{ products: Product[]; pagination: { total: number; page: number; limit: number; totalPages: number } }> {
    const params = new URLSearchParams();
    if (filters.search) params.append('search', filters.search);
    if (filters.category) params.append('category', filters.category);
    if (filters.brand) params.append('brand', filters.brand);
    if (filters.rating) params.append('rating', filters.rating);
    if (filters.minPrice) params.append('minPrice', filters.minPrice);
    if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);
    if (filters.sort) params.append('sort', filters.sort);
    if (filters.page) params.append('page', filters.page.toString());
    if (filters.limit) params.append('limit', filters.limit.toString());

    const queryString = params.toString();
    const url = `/products/${queryString ? `?${queryString}` : ''}`;
    return api.get<{ products: Product[]; pagination: { total: number; page: number; limit: number; totalPages: number } }>(url);
  },

  async getProductById(id: string): Promise<Product | null> {
    if (!id) return null;
    const cleanId = id.trim().replace(/^\/+|\/+$/g, '');
    try {
      return await api.get<Product>(`/products/${cleanId}/`);
    } catch (e1) {
      console.warn(`Failed to fetch product by ID ${cleanId} with trailing slash. Retrying without...`, e1);
      try {
        return await api.get<Product>(`/products/${cleanId}`);
      } catch (e2) {
        console.warn(`Failed to fetch product by ID ${cleanId} without trailing slash. Trying fallback scan...`, e2);
        try {
          const res = await this.getProducts({ limit: 100 });
          const matched = res.products.find(p => p.id === cleanId);
          if (matched) return matched;
        } catch (e3) {
          console.error(`Fallback scan failed for product ID ${cleanId}`, e3);
        }
        return null;
      }
    }
  },

  async addProduct(product: Omit<Product, 'id' | 'createdAt'> & { id?: string }): Promise<Product> {
    return api.post<Product>('/products/', product);
  },

  async updateProduct(id: string, updates: Partial<Product>): Promise<Product> {
    return api.put<Product>(`/products/${id}/`, updates);
  },

  async deleteProduct(id: string): Promise<void> {
    return api.delete<void>(`/products/${id}/`);
  },

  // 3. REVIEWS
  async getReviewsForProduct(productId: string): Promise<Review[]> {
    return api.get<Review[]>(`/products/${productId}/reviews/`);
  },

  async addReview(productId: string, review: Omit<Review, 'id' | 'date'>): Promise<Review> {
    return api.post<Review>(`/products/${productId}/reviews/`, review);
  },

  // 4. ORDERS
  async createOrder(orderData: Omit<Order, 'id' | 'createdAt'>): Promise<Order> {
    return api.post<Order>('/orders/', orderData);
  },

  async getOrders(userId?: string): Promise<Order[]> {
    const url = `/orders/${userId ? `?userId=${userId}` : ''}`;
    return api.get<Order[]>(url);
  },

  async updateOrderStatus(orderId: string, status: Order['orderStatus']): Promise<Order> {
    return api.put<Order>(`/orders/${orderId}/status/`, { orderStatus: status });
  },

  // 5. COUPONS
  async getCoupons(): Promise<Coupon[]> {
    return api.get<Coupon[]>('/coupons/');
  },

  async validateCoupon(code: string): Promise<Coupon> {
    return api.post<Coupon>('/coupons/validate/', { code });
  },

  async addCoupon(coupon: Coupon): Promise<Coupon> {
    return api.post<Coupon>('/coupons/', coupon);
  },

  async deleteCoupon(code: string): Promise<void> {
    return api.delete<void>(`/coupons/${code}/`);
  },

  // 6. UPLOAD IMAGE
  async uploadImage(file: File): Promise<string> {
    const formData = new FormData();
    formData.append('file', file);

    const token = localStorage.getItem('novacart_token');
    const headers: HeadersInit = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch('/api/upload/', {
      method: 'POST',
      headers,
      body: formData,
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || `Upload failed: ${res.status}`);
    }

    const data = await res.json();
    return data.url;
  }
};
