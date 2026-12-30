export interface Address {
  id?: string;
  name: string;
  street: string;
  landmark?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone: string;
  addressType?: 'home' | 'work' | 'other';
  isDefault?: boolean;
}

export interface NotificationPrefs {
  orders: boolean;
  promo: boolean;
  security: boolean;
}

export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  role: 'admin' | 'customer';
  avatar?: string;
  addresses?: Address[];
  notificationPrefs?: NotificationPrefs;
  createdAt: string;
}

export interface ProductVariant {
  id: string;
  productId: string;
  sku: string;
  color?: string;
  size?: string;
  priceOverride?: number | null;
  stockQuantity: number;
  isActive: boolean;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string;
  shortDescription?: string;
  description: string;
  price: number;
  originalPrice?: number;
  discountPercentage?: number;
  category: string;
  categorySlug: string;
  categoryId?: string;
  brand: string;
  rating: number;
  reviewCount: number;
  images: string[];
  colors?: string[];
  sizes?: string[];
  variants?: ProductVariant[];
  specifications?: Record<string, string>;
  warrantyInfo?: string;
  stock: number;
  featured?: boolean;
  isNew?: boolean;
  deal?: boolean;
  isActive?: boolean;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  icon: string;
  productCount?: number;
  displayOrder?: number;
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  title?: string;
  comment: string;
  verifiedPurchase?: boolean;
  date: string;
}

export interface Coupon {
  id?: string;
  code: string;
  description?: string;
  discountType: 'percentage' | 'fixed';
  value: number;
  minOrderAmount?: number;
  maxDiscountAmount?: number | null;
  discountAmount?: number;
  expiryDate: string;
  active: boolean;
}

export interface CartItem {
  id: string;
  productId: string;
  variantId?: string | null;
  name: string;
  slug?: string;
  price: number;
  quantity: number;
  color?: string;
  size?: string;
  image: string;
  maxStock: number;
  savedForLater?: boolean;
}

export interface OrderItem {
  id?: string;
  productId: string;
  name: string;
  sku?: string;
  price: number;
  quantity: number;
  lineTotal?: number;
  color?: string;
  size?: string;
  image: string;
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export type PaymentStatus =
  | 'pending'
  | 'pending_integration'
  | 'paid'
  | 'failed'
  | 'refunded';

export type PaymentMethod = 'upi' | 'card' | 'netbanking' | 'cod';

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  userName: string;
  userEmail: string;
  contactPhone?: string;
  items: OrderItem[];
  totalAmount: number;
  subtotal: number;
  tax: number;
  shippingFee: number;
  discountAmount: number;
  couponCode?: string;
  shippingAddress: Address;
  deliveryOption: 'standard' | 'express';
  paymentMethod: PaymentMethod | string;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  trackingNumber?: string;
  estimatedDelivery?: string;
  cancellationReason?: string;
  returnStatus?: 'none' | 'requested' | 'approved' | 'rejected' | 'completed';
  returnReason?: string;
  refundStatus?: 'none' | 'pending' | 'processed' | 'not_applicable';
  createdAt: string;
}

export interface AnalyticsSummary {
  totalSales: number;
  totalOrders: number;
  totalProducts: number;
  lowStockCount: number;
  totalUsers: number;
  adminCount: number;
  topSellers: {
    name: string;
    image: string;
    unitsSold: number;
    salesTotal: number;
  }[];
}
