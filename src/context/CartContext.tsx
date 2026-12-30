import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { CartItem, Product, Coupon } from '../types';
import { productService } from '../services/product.service';
import { isSupabaseConfigured } from '../lib/supabase';
import {
  FALLBACK_IMAGE,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
  GST_RATE,
} from '../lib/format';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

interface CartContextType {
  cartItems: CartItem[];
  savedForLaterItems: CartItem[];
  wishlistItems: Product[];
  appliedCoupon: Coupon | null;
  couponError: string | null;
  subtotal: number;
  discountAmount: number;
  tax: number;
  shippingFee: number;
  total: number;
  addToCart: (product: Product, quantity?: number, color?: string, size?: string) => Promise<void>;
  removeFromCart: (cartItemId: string) => Promise<void>;
  updateQuantity: (cartItemId: string, quantity: number) => Promise<void>;
  saveForLater: (cartItemId: string) => Promise<void>;
  moveToCartFromSaved: (cartItemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  toggleWishlist: (product: Product) => Promise<void>;
  isInWishlist: (productId: string) => boolean;
  applyCoupon: (code: string) => Promise<boolean>;
  removeCoupon: () => void;
  refreshCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

function readLocalJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [allCartRows, setAllCartRows] = useState<CartItem[]>(() =>
    readLocalJson<CartItem[]>('novacart_cart', [])
  );
  const [wishlistItems, setWishlistItems] = useState<Product[]>(() =>
    readLocalJson<Product[]>('novacart_wishlist', [])
  );
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(() =>
    readLocalJson<Coupon | null>('novacart_coupon', null)
  );
  const [couponError, setCouponError] = useState<string | null>(null);

  const cartItems = allCartRows.filter((item) => !item.savedForLater);
  const savedForLaterItems = allCartRows.filter((item) => item.savedForLater);

  const refreshCart = useCallback(async () => {
    if (!user || !isSupabaseConfigured) return;
    try {
      const items = await productService.getCartItems(user.id);
      setAllCartRows(items);
    } catch (err) {
      console.error('Failed to refresh cart:', err);
    }
  }, [user]);

  // Sync guest cart & wishlist into Supabase upon login
  useEffect(() => {
    if (user && isSupabaseConfigured) {
      const syncAuthenticatedData = async () => {
        try {
          const guestCart = readLocalJson<CartItem[]>('novacart_cart', []);
          for (const item of guestCart) {
            if (item.savedForLater) continue;
            try {
              await productService.upsertCartItem(user.id, {
                productId: item.productId,
                variantId: item.variantId || null,
                color: item.color || '',
                size: item.size || '',
                quantity: item.quantity,
                maxStock: item.maxStock || 10,
              });
            } catch (e) {
              console.warn('Could not merge guest cart item:', e);
            }
          }
          if (guestCart.length > 0) {
            localStorage.removeItem('novacart_cart');
          }
          const remoteCart = await productService.getCartItems(user.id);
          setAllCartRows(remoteCart);

          const remoteWishlist = await productService.getWishlistProducts(user.id);
          setWishlistItems(remoteWishlist);
        } catch (err) {
          console.error('Failed to sync authenticated cart/wishlist:', err);
        }
      };
      syncAuthenticatedData();
    } else {
      setAllCartRows(readLocalJson<CartItem[]>('novacart_cart', []));
      setWishlistItems(readLocalJson<Product[]>('novacart_wishlist', []));
    }
  }, [user]);

  // Persist guest state locally
  useEffect(() => {
    if (!user) {
      localStorage.setItem('novacart_cart', JSON.stringify(allCartRows));
    }
  }, [allCartRows, user]);

  useEffect(() => {
    if (!user) {
      localStorage.setItem('novacart_wishlist', JSON.stringify(wishlistItems));
    }
  }, [wishlistItems, user]);

  useEffect(() => {
    if (appliedCoupon) {
      localStorage.setItem('novacart_coupon', JSON.stringify(appliedCoupon));
    } else {
      localStorage.removeItem('novacart_coupon');
    }
  }, [appliedCoupon]);

  // Authoritative client display preview (server recomputes strictly inside create_validated_order RPC)
  const subtotal = Number(
    cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)
  );

  let discountAmount = 0;
  if (appliedCoupon && subtotal > 0) {
    const minOrder = appliedCoupon.minOrderAmount || 0;
    if (subtotal >= minOrder) {
      if (appliedCoupon.discountType === 'percentage') {
        discountAmount = Number(((subtotal * appliedCoupon.value) / 100).toFixed(2));
        if (appliedCoupon.maxDiscountAmount) {
          discountAmount = Math.min(discountAmount, appliedCoupon.maxDiscountAmount);
        }
      } else {
        discountAmount = Number(Math.min(appliedCoupon.value, subtotal).toFixed(2));
      }
    }
  }

  const taxableSubtotal = Number(Math.max(0, subtotal - discountAmount).toFixed(2));
  const shippingFee =
    subtotal === 0 ? 0 : taxableSubtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
  const tax = Number((taxableSubtotal * GST_RATE).toFixed(2));
  const total = Number((taxableSubtotal + shippingFee + tax).toFixed(2));

  const addToCart = async (product: Product, quantity = 1, color?: string, size?: string) => {
    if (product.stock <= 0) {
      showToast('This product is currently out of stock.', 'error');
      return;
    }

    const matchedVariant = product.variants?.find(
      (v) => (v.color || '') === (color || '') && (v.size || '') === (size || '')
    );
    const maxStock = matchedVariant ? matchedVariant.stockQuantity : product.stock;
    const unitPrice = matchedVariant?.priceOverride ?? product.price;

    if (maxStock <= 0) {
      showToast('Selected variant is out of stock.', 'error');
      return;
    }

    if (user && isSupabaseConfigured) {
      try {
        const updated = await productService.upsertCartItem(user.id, {
          productId: product.id,
          variantId: matchedVariant?.id || null,
          color: color || '',
          size: size || '',
          quantity,
          maxStock,
        });
        setAllCartRows(updated);
        showToast(`${product.name} added to cart.`, 'success');
      } catch (err: any) {
        showToast(err.message || 'Could not update cart.', 'error');
      }
    } else {
      const cartItemId = `${product.id}-${color || ''}-${size || ''}`;
      setAllCartRows((prev) => {
        const existing = prev.find((item) => item.id === cartItemId);
        if (existing) {
          return prev.map((item) =>
            item.id === cartItemId
              ? {
                  ...item,
                  savedForLater: false,
                  quantity: Math.min(maxStock, item.quantity + quantity),
                }
              : item
          );
        }
        return [
          ...prev,
          {
            id: cartItemId,
            productId: product.id,
            variantId: matchedVariant?.id || null,
            name: product.name,
            slug: product.slug,
            price: unitPrice,
            quantity: Math.min(maxStock, quantity),
            color,
            size,
            image: product.images?.[0] || FALLBACK_IMAGE,
            maxStock,
            savedForLater: false,
          },
        ];
      });
      showToast(`${product.name} added to cart.`, 'success');
    }
  };

  const removeFromCart = async (cartItemId: string) => {
    if (user && isSupabaseConfigured) {
      try {
        const updated = await productService.removeCartItem(user.id, cartItemId);
        setAllCartRows(updated);
      } catch (err: any) {
        showToast(err.message || 'Could not remove item.', 'error');
      }
    } else {
      setAllCartRows((prev) => prev.filter((item) => item.id !== cartItemId));
    }
  };

  const updateQuantity = async (cartItemId: string, quantity: number) => {
    const item = allCartRows.find((i) => i.id === cartItemId);
    const bounded = item ? Math.max(1, Math.min(item.maxStock || 50, quantity)) : Math.max(1, quantity);

    if (user && isSupabaseConfigured) {
      try {
        const updated = await productService.updateCartItemQuantity(user.id, cartItemId, bounded);
        setAllCartRows(updated);
      } catch (err: any) {
        showToast(err.message || 'Could not update quantity.', 'error');
      }
    } else {
      setAllCartRows((prev) =>
        prev.map((i) => (i.id === cartItemId ? { ...i, quantity: bounded } : i))
      );
    }
  };

  const saveForLater = async (cartItemId: string) => {
    if (user && isSupabaseConfigured) {
      try {
        const updated = await productService.toggleCartItemSavedForLater(user.id, cartItemId, true);
        setAllCartRows(updated);
        showToast('Saved for later.', 'info');
      } catch (err: any) {
        showToast(err.message || 'Could not save item.', 'error');
      }
    } else {
      setAllCartRows((prev) =>
        prev.map((i) => (i.id === cartItemId ? { ...i, savedForLater: true } : i))
      );
      showToast('Saved for later.', 'info');
    }
  };

  const moveToCartFromSaved = async (cartItemId: string) => {
    if (user && isSupabaseConfigured) {
      try {
        const updated = await productService.toggleCartItemSavedForLater(user.id, cartItemId, false);
        setAllCartRows(updated);
        showToast('Moved back to cart.', 'success');
      } catch (err: any) {
        showToast(err.message || 'Could not move item.', 'error');
      }
    } else {
      setAllCartRows((prev) =>
        prev.map((i) => (i.id === cartItemId ? { ...i, savedForLater: false } : i))
      );
      showToast('Moved back to cart.', 'success');
    }
  };

  const clearCart = async () => {
    if (user && isSupabaseConfigured) {
      try {
        const updated = await productService.clearActiveCart(user.id);
        setAllCartRows(updated);
      } catch (err) {
        console.error('Failed to clear cart:', err);
      }
    } else {
      setAllCartRows((prev) => prev.filter((i) => i.savedForLater));
    }
    setAppliedCoupon(null);
  };

  const toggleWishlist = async (product: Product) => {
    if (user && isSupabaseConfigured) {
      try {
        const added = await productService.toggleWishlistItem(user.id, product.id);
        const list = await productService.getWishlistProducts(user.id);
        setWishlistItems(list);
        showToast(
          added ? `${product.name} saved to wishlist.` : `${product.name} removed from wishlist.`,
          'info'
        );
      } catch (err: any) {
        showToast(err.message || 'Could not update wishlist.', 'error');
      }
    } else {
      setWishlistItems((prev) => {
        const exists = prev.some((item) => item.id === product.id);
        showToast(
          exists ? `${product.name} removed from wishlist.` : `${product.name} saved to wishlist.`,
          'info'
        );
        return exists ? prev.filter((item) => item.id !== product.id) : [...prev, product];
      });
    }
  };

  const isInWishlist = (productId: string) => wishlistItems.some((item) => item.id === productId);

  const applyCoupon = async (code: string): Promise<boolean> => {
    setCouponError(null);
    if (!isSupabaseConfigured) {
      setCouponError('Supabase is not configured. Connect your project to validate coupons.');
      return false;
    }
    try {
      const coupon = await productService.validateCoupon(code, subtotal);
      setAppliedCoupon(coupon);
      showToast(`Coupon ${coupon.code} applied.`, 'success');
      return true;
    } catch (err: any) {
      setCouponError(err.message || 'Invalid coupon code.');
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
        savedForLaterItems,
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
        saveForLater,
        moveToCartFromSaved,
        clearCart,
        toggleWishlist,
        isInWishlist,
        applyCoupon,
        removeCoupon,
        refreshCart,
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
