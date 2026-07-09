import React, { createContext, useContext, useState, useEffect } from 'react';
import { CartItem, Product, Coupon } from '../types';
import { api } from '../lib/api';
import { productService } from '../services/product.service';
import { useAuth } from './AuthContext';

interface CartContextType {
  cartItems: CartItem[];
  wishlistItems: Product[];
  appliedCoupon: Coupon | null;
  couponError: string | null;
  subtotal: number;
  discountAmount: number;
  tax: number;
  shippingFee: number;
  total: number;
  addToCart: (product: Product, quantity?: number, color?: string, size?: string) => void | Promise<void>;
  removeFromCart: (cartItemId: string) => void | Promise<void>;
  updateQuantity: (cartItemId: string, quantity: number) => void | Promise<void>;
  clearCart: () => void | Promise<void>;
  toggleWishlist: (product: Product) => void;
  isInWishlist: (productId: string) => boolean;
  applyCoupon: (code: string) => Promise<boolean>;
  removeCoupon: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();

  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('novacart_cart');
    return saved ? JSON.parse(saved) : [];
  });

  const [wishlistItems, setWishlistItems] = useState<Product[]>(() => {
    const saved = localStorage.getItem('novacart_wishlist');
    return saved ? JSON.parse(saved) : [];
  });

  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(() => {
    const saved = localStorage.getItem('novacart_coupon');
    return saved ? JSON.parse(saved) : null;
  });

  const [couponError, setCouponError] = useState<string | null>(null);

  // Fetch cart from backend and merge local items if authenticated
  useEffect(() => {
    if (user) {
      const fetchCartAndMerge = async () => {
        try {
          const localSaved = localStorage.getItem('novacart_cart');
          const localItems: CartItem[] = localSaved ? JSON.parse(localSaved) : [];

          if (localItems.length > 0) {
            for (const item of localItems) {
              try {
                await api.post('/cart/add/', {
                  productId: item.productId,
                  quantity: item.quantity,
                  color: item.color || '',
                  size: item.size || '',
                });
              } catch (e) {
                console.warn('Failed to merge local item to backend cart', item, e);
              }
            }
            localStorage.removeItem('novacart_cart');
          }

          const res = await api.get<{ items: CartItem[] }>('/cart/');
          setCartItems(res.items || []);
        } catch (err) {
          console.error('Failed to fetch/merge cart from backend', err);
        }
      };
      fetchCartAndMerge();
    } else {
      const saved = localStorage.getItem('novacart_cart');
      setCartItems(saved ? JSON.parse(saved) : []);
    }
  }, [user]);

  // Sync with local storage (only for guest users to prevent overwriting during fetch transitions)
  useEffect(() => {
    if (!user) {
      localStorage.setItem('novacart_cart', JSON.stringify(cartItems));
    } else {
      localStorage.removeItem('novacart_cart');
    }
  }, [cartItems, user]);

  useEffect(() => {
    localStorage.setItem('novacart_wishlist', JSON.stringify(wishlistItems));
  }, [wishlistItems]);

  useEffect(() => {
    if (appliedCoupon) {
      localStorage.setItem('novacart_coupon', JSON.stringify(appliedCoupon));
    } else {
      localStorage.removeItem('novacart_coupon');
    }
  }, [appliedCoupon]);

  // Calculations
  const subtotal = Number(cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2));

  let discountAmount = 0;
  if (appliedCoupon && subtotal > 0) {
    if (appliedCoupon.discountType === 'percentage') {
      discountAmount = Number(((subtotal * appliedCoupon.value) / 100).toFixed(2));
    } else {
      discountAmount = Number(Math.min(appliedCoupon.value, subtotal).toFixed(2));
    }
  }

  const subtotalAfterDiscount = Number(Math.max(0, subtotal - discountAmount).toFixed(2));
  // Free shipping over $150, flat $15 shipping, $0 if cart is empty
  const shippingFee = subtotal === 0 ? 0 : subtotalAfterDiscount > 150 ? 0 : 15;
  const tax = Number((subtotalAfterDiscount * 0.08).toFixed(2));
  const total = Number((subtotalAfterDiscount + shippingFee + tax).toFixed(2));

  const addToCart = async (product: Product, quantity = 1, color?: string, size?: string) => {
    if (user) {
      try {
        const res = await api.post<{ items: CartItem[] }>('/cart/add/', {
          productId: product.id,
          quantity,
          color: color || '',
          size: size || '',
        });
        setCartItems(res.items || []);
      } catch (err) {
        console.error('Failed to add to cart on backend', err);
      }
    } else {
      setCartItems((prev) => {
        // Create a unique key for the item based on ID, color, and size
        const cartItemId = `${product.id}-${color || ''}-${size || ''}`;
        const existing = prev.find((item) => item.id === cartItemId);

        if (existing) {
          return prev.map((item) =>
            item.id === cartItemId
              ? { ...item, quantity: Math.min(item.maxStock, item.quantity + quantity) }
              : item
          );
        }

        return [
          ...prev,
          {
            id: cartItemId,
            productId: product.id,
            name: product.name,
            price: product.price,
            quantity,
            color,
            size,
            image: product.images?.[0] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80',
            maxStock: product.stock,
          },
        ];
      });
    }
  };

  const removeFromCart = async (cartItemId: string) => {
    if (user) {
      try {
        const res = await api.delete<{ items: CartItem[] }>(`/cart/remove/${cartItemId}/`);
        setCartItems(res.items || []);
      } catch (err) {
        console.error('Failed to remove from cart on backend', err);
      }
    } else {
      setCartItems((prev) => prev.filter((item) => item.id !== cartItemId));
    }
  };

  const updateQuantity = async (cartItemId: string, quantity: number) => {
    if (user) {
      try {
        const res = await api.post<{ items: CartItem[] }>('/cart/update/', {
          cartItemId,
          quantity,
        });
        setCartItems(res.items || []);
      } catch (err) {
        console.error('Failed to update quantity on backend', err);
      }
    } else {
      setCartItems((prev) =>
        prev.map((item) =>
          item.id === cartItemId
            ? { ...item, quantity: Math.max(1, Math.min(item.maxStock, quantity)) }
            : item
        )
      );
    }
  };

  const clearCart = async () => {
    if (user) {
      try {
        const res = await api.post<{ items: CartItem[] }>('/cart/clear/', {});
        setCartItems(res.items || []);
      } catch (err) {
        console.error('Failed to clear cart on backend', err);
      }
    } else {
      setCartItems([]);
    }
    setAppliedCoupon(null);
  };

  const toggleWishlist = (product: Product) => {
    setWishlistItems((prev) => {
      const exists = prev.some((item) => item.id === product.id);
      if (exists) {
        return prev.filter((item) => item.id !== product.id);
      } else {
        return [...prev, product];
      }
    });
  };

  const isInWishlist = (productId: string) => {
    return wishlistItems.some((item) => item.id === productId);
  };

  const applyCoupon = async (code: string): Promise<boolean> => {
    setCouponError(null);
    try {
      const coupon = await productService.validateCoupon(code);
      setAppliedCoupon(coupon);
      return true;
    } catch (err: any) {
      setCouponError(err.message || 'Invalid coupon code');
      setAppliedCoupon(null);
      return false;
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponError(null);
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        wishlistItems,
        appliedCoupon,
        couponError,
        subtotal,
        discountAmount,
        tax,
        shippingFee,
        total,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        toggleWishlist,
        isInWishlist,
        applyCoupon,
        removeCoupon,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
