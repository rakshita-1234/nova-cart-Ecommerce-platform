import {
  Product,
  Category,
  Order,
  Review,
  Coupon,
  CartItem,
  AnalyticsSummary,
  PaymentMethod,
} from '../types';
import { requireSupabase, isSupabaseConfigured } from '../lib/supabase';
import { FALLBACK_IMAGE, slugify } from '../lib/format';

function mapCategoryRow(row: any, productCount?: number): Category {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description || '',
    image: row.image_url || FALLBACK_IMAGE,
    icon: row.icon || 'Layers',
    displayOrder: row.display_order ?? 0,
    productCount: productCount ?? 0,
  };
}

function mapProductRow(row: any): Product {
  const imagesSorted = [...(row.product_images || [])].sort(
    (a: any, b: any) =>
      Number(Boolean(b.is_primary)) - Number(Boolean(a.is_primary)) ||
      (a.sort_order ?? 0) - (b.sort_order ?? 0)
  );
  const imageUrls = imagesSorted.map((img: any) => img.image_url).filter(Boolean);

  const variants = (row.product_variants || [])
    .filter((v: any) => v.is_active !== false)
    .map((v: any) => ({
      id: v.id,
      productId: v.product_id,
      sku: v.sku,
      color: v.color || undefined,
      size: v.size || undefined,
      priceOverride: v.price_override != null ? Number(v.price_override) : null,
      stockQuantity: Number(v.stock_quantity ?? 0),
      isActive: Boolean(v.is_active),
    }));

  const colors = Array.from(new Set(variants.map((v: any) => v.color).filter(Boolean))) as string[];
  const sizes = Array.from(new Set(variants.map((v: any) => v.size).filter(Boolean))) as string[];

  const price = Number(row.price);
  const mrp = row.mrp != null ? Number(row.mrp) : undefined;
  const discountPercentage =
    row.discount_percentage != null
      ? Number(row.discount_percentage)
      : mrp && mrp > price
      ? Math.round(((mrp - price) / mrp) * 100)
      : 0;

  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    sku: row.sku,
    shortDescription: row.short_description || '',
    description: row.description || '',
    price,
    originalPrice: mrp && mrp > price ? mrp : undefined,
    discountPercentage: discountPercentage > 0 ? discountPercentage : undefined,
    category: row.categories?.name || 'General',
    categorySlug: row.categories?.slug || 'general',
    categoryId: row.category_id || undefined,
    brand: row.brand,
    rating: Number(row.rating ?? 0),
    reviewCount: Number(row.review_count ?? 0),
    images: imageUrls.length > 0 ? imageUrls : [FALLBACK_IMAGE],
    colors,
    sizes,
    variants,
    specifications: row.specifications || {},
    warrantyInfo: row.warranty_info || '',
    stock: Number(row.stock_quantity ?? 0),
    featured: Boolean(row.featured),
    isNew: Boolean(row.is_new),
    deal: Boolean(row.deal),
    isActive: row.is_active !== false,
    createdAt: row.created_at,
  };
}

function mapOrderRow(row: any): Order {
  return {
    id: row.id,
    orderNumber: row.order_number,
    userId: row.user_id,
    userName: row.user_name,
    userEmail: row.user_email,
    contactPhone: row.contact_phone || '',
    items: (row.order_items || []).map((item: any) => ({
      id: item.id,
      productId: item.product_id || '',
      name: item.product_name,
      sku: item.sku || '',
      price: Number(item.unit_price),
      quantity: Number(item.quantity),
      lineTotal: Number(item.line_total),
      color: item.color || undefined,
      size: item.size || undefined,
      image: item.image_url || FALLBACK_IMAGE,
    })),
    subtotal: Number(row.subtotal),
    discountAmount: Number(row.discount_amount ?? 0),
    shippingFee: Number(row.shipping_fee ?? 0),
    tax: Number(row.gst_amount ?? 0),
    totalAmount: Number(row.total_amount),
    couponCode: row.coupon_code || undefined,
    shippingAddress: row.shipping_address,
    deliveryOption: row.delivery_option || 'standard',
    paymentMethod: row.payment_method,
    paymentStatus: row.payment_status,
    orderStatus: row.order_status,
    razorpayOrderId: row.razorpay_order_id || undefined,
    razorpayPaymentId: row.razorpay_payment_id || undefined,
    trackingNumber: row.tracking_number || undefined,
    estimatedDelivery: row.estimated_delivery || undefined,
    cancellationReason: row.cancellation_reason || undefined,
    returnStatus: row.return_status || 'none',
    returnReason: row.return_reason || undefined,
    refundStatus: row.refund_status || 'none',
    createdAt: row.created_at,
  };
}

const PRODUCT_SELECT = `
  *,
  categories ( id, name, slug ),
  product_images ( id, image_url, alt_text, sort_order, is_primary ),
  product_variants ( id, product_id, sku, color, size, price_override, stock_quantity, is_active )
`;

async function getOrCreateCartId(userId: string): Promise<string> {
  const sb = requireSupabase();
  const { data: existing } = await sb.from('carts').select('id').eq('user_id', userId).maybeSingle();
  if (existing?.id) return existing.id;
  const { data: created, error } = await sb
    .from('carts')
    .insert({ user_id: userId })
    .select('id')
    .single();
  if (error) throw new Error(error.message);
  return created.id;
}

async function getOrCreateWishlistId(userId: string): Promise<string> {
  const sb = requireSupabase();
  const { data: existing } = await sb
    .from('wishlists')
    .select('id')
    .eq('user_id', userId)
    .maybeSingle();
  if (existing?.id) return existing.id;
  const { data: created, error } = await sb
    .from('wishlists')
    .insert({ user_id: userId })
    .select('id')
    .single();
  if (error) throw new Error(error.message);
  return created.id;
}

export const productService = {
  isConfigured(): boolean {
    return isSupabaseConfigured;
  },

  // 1. CATEGORIES
  async getCategories(): Promise<Category[]> {
    const sb = requireSupabase();
    const [{ data: categories, error }, { data: prodCounts }] = await Promise.all([
      sb.from('categories').select('*').order('display_order', { ascending: true }).order('name'),
      sb.from('products').select('category_id').eq('is_active', true),
    ]);
    if (error) throw new Error(error.message);

    const countMap = new Map<string, number>();
    (prodCounts || []).forEach((p: any) => {
      if (p.category_id) {
        countMap.set(p.category_id, (countMap.get(p.category_id) || 0) + 1);
      }
    });

    return (categories || []).map((row: any) => mapCategoryRow(row, countMap.get(row.id) || 0));
  },

  async addCategory(category: {
    name: string;
    slug?: string;
    description: string;
    image: string;
    icon?: string;
  }): Promise<Category> {
    const sb = requireSupabase();
    const { data, error } = await sb
      .from('categories')
      .insert({
        name: category.name.trim(),
        slug: slugify(category.slug || category.name),
        description: category.description.trim(),
        image_url: category.image.trim(),
        icon: category.icon || 'Layers',
      })
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return mapCategoryRow(data, 0);
  },

  async updateCategory(
    id: string,
    updates: Partial<{ name: string; slug: string; description: string; image: string; icon: string }>
  ): Promise<Category> {
    const sb = requireSupabase();
    const payload: Record<string, any> = {};
    if (updates.name !== undefined) payload.name = updates.name.trim();
    if (updates.slug !== undefined) payload.slug = slugify(updates.slug);
    if (updates.description !== undefined) payload.description = updates.description.trim();
    if (updates.image !== undefined) payload.image_url = updates.image.trim();
    if (updates.icon !== undefined) payload.icon = updates.icon;

    const { data, error } = await sb.from('categories').update(payload).eq('id', id).select('*').single();
    if (error) throw new Error(error.message);
    return mapCategoryRow(data);
  },

  async deleteCategory(id: string): Promise<void> {
    const sb = requireSupabase();
    const { error } = await sb.from('categories').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },

  // 2. PRODUCTS
  async getProducts(
    filters: {
      search?: string;
      category?: string;
      brand?: string;
      rating?: string;
      minPrice?: string;
      maxPrice?: string;
      inStock?: boolean;
      featured?: boolean;
      isNew?: boolean;
      deal?: boolean;
      sort?: string;
      page?: number;
      limit?: number;
      includeInactive?: boolean;
    } = {}
  ): Promise<{
    products: Product[];
    pagination: { total: number; page: number; limit: number; totalPages: number };
  }> {
    const sb = requireSupabase();
    const page = Math.max(1, filters.page || 1);
    const limit = Math.max(1, filters.limit || 12);
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    let query = sb.from('products').select(PRODUCT_SELECT, { count: 'exact' });

    if (!filters.includeInactive) {
      query = query.eq('is_active', true);
    }

    if (filters.category && filters.category.trim()) {
      const catVal = filters.category.trim().toLowerCase();
      // Match by slug first, fallback to name
      const { data: catRows } = await sb
        .from('categories')
        .select('id, slug, name');
      const matchedCat = (catRows || []).find(
        (c: any) => c.slug.toLowerCase() === catVal || c.name.toLowerCase() === catVal
      );
      if (matchedCat) {
        query = query.eq('category_id', matchedCat.id);
      } else {
        return {
          products: [],
          pagination: { total: 0, page, limit, totalPages: 1 },
        };
      }
    }

    if (filters.search && filters.search.trim()) {
      const safeTerm = filters.search.trim().replace(/[,%()]/g, '');
      if (safeTerm) {
        query = query.or(
          `name.ilike.%${safeTerm}%,brand.ilike.%${safeTerm}%,short_description.ilike.%${safeTerm}%,description.ilike.%${safeTerm}%`
        );
      }
    }

    if (filters.brand && filters.brand.trim()) {
      query = query.ilike('brand', filters.brand.trim());
    }

    if (filters.rating && Number.isFinite(Number(filters.rating))) {
      query = query.gte('rating', Number(filters.rating));
    }

    if (filters.minPrice && Number.isFinite(Number(filters.minPrice))) {
      query = query.gte('price', Number(filters.minPrice));
    }

    if (filters.maxPrice && Number.isFinite(Number(filters.maxPrice))) {
      query = query.lte('price', Number(filters.maxPrice));
    }

    if (filters.inStock) {
      query = query.gt('stock_quantity', 0);
    }

    if (filters.featured) {
      query = query.eq('featured', true);
    }

    if (filters.isNew) {
      query = query.eq('is_new', true);
    }

    if (filters.deal) {
      query = query.eq('deal', true);
    }

    switch (filters.sort) {
      case 'price-low-high':
        query = query.order('price', { ascending: true });
        break;
      case 'price-high-low':
        query = query.order('price', { ascending: false });
        break;
      case 'rating':
        query = query.order('rating', { ascending: false }).order('review_count', { ascending: false });
        break;
      case 'featured':
        query = query.order('featured', { ascending: false }).order('created_at', { ascending: false });
        break;
      default:
        query = query.order('created_at', { ascending: false });
        break;
    }

    const { data, error, count } = await query.range(from, to);
    if (error) throw new Error(error.message);

    const total = count ?? 0;
    return {
      products: (data || []).map(mapProductRow),
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  },

  async getBrands(): Promise<string[]> {
    const sb = requireSupabase();
    const { data, error } = await sb.from('products').select('brand').eq('is_active', true);
    if (error) throw new Error(error.message);
    return Array.from(new Set((data || []).map((r: any) => r.brand).filter(Boolean))).sort();
  },

  async getProductById(idOrSlug: string): Promise<Product | null> {
    if (!idOrSlug) return null;
    const sb = requireSupabase();
    const clean = idOrSlug.trim();
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(clean);

    const { data, error } = await sb
      .from('products')
      .select(PRODUCT_SELECT)
      .eq(isUuid ? 'id' : 'slug', clean)
      .maybeSingle();

    if (error) {
      console.error('Failed to load product:', error);
      return null;
    }
    return data ? mapProductRow(data) : null;
  },

  async addProduct(input: {
    name: string;
    sku?: string;
    brand: string;
    categoryId: string;
    price: number;
    originalPrice?: number;
    stock: number;
    shortDescription?: string;
    description: string;
    warrantyInfo?: string;
    images: string[];
    featured?: boolean;
    isNew?: boolean;
    deal?: boolean;
    specifications?: Record<string, string>;
  }): Promise<Product> {
    const sb = requireSupabase();
    const slug = `${slugify(input.name)}-${Math.random().toString(36).slice(2, 6)}`;
    const sku = input.sku?.trim() || `NC-${Date.now().toString(36).toUpperCase()}`;

    const { data: product, error } = await sb
      .from('products')
      .insert({
        name: input.name.trim(),
        slug,
        sku,
        brand: input.brand.trim(),
        category_id: input.categoryId,
        price: Number(input.price),
        mrp: input.originalPrice && input.originalPrice >= input.price ? Number(input.originalPrice) : null,
        stock_quantity: Math.max(0, Number(input.stock)),
        short_description: input.shortDescription?.trim() || input.description.slice(0, 140),
        description: input.description.trim(),
        warranty_info: input.warrantyInfo?.trim() || '',
        specifications: input.specifications || {},
        featured: Boolean(input.featured),
        is_new: Boolean(input.isNew),
        deal: Boolean(input.deal),
      })
      .select('id')
      .single();

    if (error) throw new Error(error.message);

    const cleanImages = input.images.map((u) => u.trim()).filter(Boolean);
    if (cleanImages.length > 0) {
      await sb.from('product_images').insert(
        cleanImages.map((url, idx) => ({
          product_id: product.id,
          image_url: url,
          alt_text: input.name.trim(),
          sort_order: idx,
          is_primary: idx === 0,
        }))
      );
    }

    const loaded = await this.getProductById(product.id);
    if (!loaded) throw new Error('Product created but failed to reload.');
    return loaded;
  },

  async updateProduct(
    id: string,
    updates: Partial<{
      name: string;
      sku: string;
      brand: string;
      categoryId: string;
      price: number;
      originalPrice: number;
      stock: number;
      shortDescription: string;
      description: string;
      warrantyInfo: string;
      images: string[];
      featured: boolean;
      isNew: boolean;
      deal: boolean;
      isActive: boolean;
      specifications: Record<string, string>;
    }>
  ): Promise<Product> {
    const sb = requireSupabase();
    const payload: Record<string, any> = {};
    if (updates.name !== undefined) payload.name = updates.name.trim();
    if (updates.sku !== undefined) payload.sku = updates.sku.trim();
    if (updates.brand !== undefined) payload.brand = updates.brand.trim();
    if (updates.categoryId !== undefined) payload.category_id = updates.categoryId;
    if (updates.price !== undefined) payload.price = Number(updates.price);
    if (updates.originalPrice !== undefined) {
      payload.mrp = updates.originalPrice > 0 ? Number(updates.originalPrice) : null;
    }
    if (updates.stock !== undefined) payload.stock_quantity = Math.max(0, Number(updates.stock));
    if (updates.shortDescription !== undefined) payload.short_description = updates.shortDescription.trim();
    if (updates.description !== undefined) payload.description = updates.description.trim();
    if (updates.warrantyInfo !== undefined) payload.warranty_info = updates.warrantyInfo.trim();
    if (updates.specifications !== undefined) payload.specifications = updates.specifications;
    if (updates.featured !== undefined) payload.featured = updates.featured;
    if (updates.isNew !== undefined) payload.is_new = updates.isNew;
    if (updates.deal !== undefined) payload.deal = updates.deal;
    if (updates.isActive !== undefined) payload.is_active = updates.isActive;

    const { error } = await sb.from('products').update(payload).eq('id', id);
    if (error) throw new Error(error.message);

    if (updates.images) {
      const cleanImages = updates.images.map((u) => u.trim()).filter(Boolean);
      await sb.from('product_images').delete().eq('product_id', id);
      if (cleanImages.length > 0) {
        await sb.from('product_images').insert(
          cleanImages.map((url, idx) => ({
            product_id: id,
            image_url: url,
            alt_text: updates.name || 'Product image',
            sort_order: idx,
            is_primary: idx === 0,
          }))
        );
      }
    }

    const reloaded = await this.getProductById(id);
    if (!reloaded) throw new Error('Product updated but failed to reload.');
    return reloaded;
  },

  async deleteProduct(id: string): Promise<void> {
    const sb = requireSupabase();
    const { error } = await sb.from('products').delete().eq('id', id);
    if (error) throw new Error(error.message);
  },

  // 3. REVIEWS
  async getReviewsForProduct(productId: string): Promise<Review[]> {
    const sb = requireSupabase();
    const { data, error } = await sb
      .from('reviews')
      .select('*')
      .eq('product_id', productId)
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return (data || []).map((r: any) => ({
      id: r.id,
      productId: r.product_id,
      userId: r.user_id,
      userName: r.user_name,
      rating: Number(r.rating),
      title: r.title || undefined,
      comment: r.comment,
      verifiedPurchase: Boolean(r.verified_purchase),
      date: r.created_at,
    }));
  },

  async addReview(
    productId: string,
    review: { userId: string; userName: string; rating: number; title?: string; comment: string }
  ): Promise<Review> {
    const sb = requireSupabase();
    const { data, error } = await sb
      .from('reviews')
      .upsert(
        {
          product_id: productId,
          user_id: review.userId,
          user_name: review.userName,
          rating: review.rating,
          title: review.title || '',
          comment: review.comment.trim(),
        },
        { onConflict: 'product_id,user_id' }
      )
      .select('*')
      .single();

    if (error) throw new Error(error.message);
    return {
      id: data.id,
      productId: data.product_id,
      userId: data.user_id,
      userName: data.user_name,
      rating: Number(data.rating),
      title: data.title || undefined,
      comment: data.comment,
      verifiedPurchase: Boolean(data.verified_purchase),
      date: data.created_at,
    };
  },

  // 4. CART (server-backed for authenticated users)
  async getCartItems(userId: string): Promise<CartItem[]> {
    const sb = requireSupabase();
    const cartId = await getOrCreateCartId(userId);
    const { data, error } = await sb
      .from('cart_items')
      .select(
        `
        id, product_id, variant_id, color, size, quantity, saved_for_later,
        products (
          id, name, slug, price, stock_quantity,
          product_images ( image_url, is_primary, sort_order )
        ),
        product_variants ( id, price_override, stock_quantity )
      `
      )
      .eq('cart_id', cartId)
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return (data || [])
      .filter((row: any) => row.products)
      .map((row: any) => {
        const imgs = [...(row.products.product_images || [])].sort(
          (a: any, b: any) =>
            Number(Boolean(b.is_primary)) - Number(Boolean(a.is_primary)) ||
            (a.sort_order ?? 0) - (b.sort_order ?? 0)
        );
        const unitPrice = row.product_variants?.price_override ?? row.products.price;
        const maxStock = row.product_variants?.stock_quantity ?? row.products.stock_quantity;
        return {
          id: row.id,
          productId: row.product_id,
          variantId: row.variant_id || null,
          name: row.products.name,
          slug: row.products.slug,
          price: Number(unitPrice),
          quantity: Number(row.quantity),
          color: row.color || undefined,
          size: row.size || undefined,
          image: imgs[0]?.image_url || FALLBACK_IMAGE,
          maxStock: Number(maxStock ?? 0),
          savedForLater: Boolean(row.saved_for_later),
        };
      });
  },

  async upsertCartItem(
    userId: string,
    payload: { productId: string; variantId?: string | null; color?: string; size?: string; quantity: number; maxStock: number }
  ): Promise<CartItem[]> {
    const sb = requireSupabase();
    const cartId = await getOrCreateCartId(userId);
    const color = payload.color || '';
    const size = payload.size || '';

    const { data: existing } = await sb
      .from('cart_items')
      .select('id, quantity')
      .eq('cart_id', cartId)
      .eq('product_id', payload.productId)
      .eq('color', color)
      .eq('size', size)
      .maybeSingle();

    if (existing) {
      const nextQty = Math.min(Math.max(1, payload.maxStock), existing.quantity + payload.quantity);
      const { error } = await sb
        .from('cart_items')
        .update({ quantity: nextQty, saved_for_later: false })
        .eq('id', existing.id);
      if (error) throw new Error(error.message);
    } else {
      const { error } = await sb.from('cart_items').insert({
        cart_id: cartId,
        product_id: payload.productId,
        variant_id: payload.variantId || null,
        color,
        size,
        quantity: Math.min(Math.max(1, payload.maxStock || 1), payload.quantity),
        saved_for_later: false,
      });
      if (error) throw new Error(error.message);
    }

    return this.getCartItems(userId);
  },

  async updateCartItemQuantity(userId: string, cartItemId: string, quantity: number): Promise<CartItem[]> {
    const sb = requireSupabase();
    if (quantity <= 0) {
      await sb.from('cart_items').delete().eq('id', cartItemId);
    } else {
      const { error } = await sb.from('cart_items').update({ quantity }).eq('id', cartItemId);
      if (error) throw new Error(error.message);
    }
    return this.getCartItems(userId);
  },

  async toggleCartItemSavedForLater(userId: string, cartItemId: string, saved: boolean): Promise<CartItem[]> {
    const sb = requireSupabase();
    const { error } = await sb.from('cart_items').update({ saved_for_later: saved }).eq('id', cartItemId);
    if (error) throw new Error(error.message);
    return this.getCartItems(userId);
  },

  async removeCartItem(userId: string, cartItemId: string): Promise<CartItem[]> {
    const sb = requireSupabase();
    const { error } = await sb.from('cart_items').delete().eq('id', cartItemId);
    if (error) throw new Error(error.message);
    return this.getCartItems(userId);
  },

  async clearActiveCart(userId: string): Promise<CartItem[]> {
    const sb = requireSupabase();
    const cartId = await getOrCreateCartId(userId);
    const { error } = await sb.from('cart_items').delete().eq('cart_id', cartId).eq('saved_for_later', false);
    if (error) throw new Error(error.message);
    return this.getCartItems(userId);
  },

  // 5. WISHLIST (server-backed for authenticated users)
  async getWishlistProducts(userId: string): Promise<Product[]> {
    const sb = requireSupabase();
    const wishlistId = await getOrCreateWishlistId(userId);
    const { data, error } = await sb
      .from('wishlist_items')
      .select(`product_id, products ( ${PRODUCT_SELECT} )`)
      .eq('wishlist_id', wishlistId)
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return (data || [])
      .filter((row: any) => row.products)
      .map((row: any) => mapProductRow(row.products));
  },

  async toggleWishlistItem(userId: string, productId: string): Promise<boolean> {
    const sb = requireSupabase();
    const wishlistId = await getOrCreateWishlistId(userId);
    const { data: existing } = await sb
      .from('wishlist_items')
      .select('id')
      .eq('wishlist_id', wishlistId)
      .eq('product_id', productId)
      .maybeSingle();

    if (existing?.id) {
      await sb.from('wishlist_items').delete().eq('id', existing.id);
      return false;
    }
    await sb.from('wishlist_items').insert({ wishlist_id: wishlistId, product_id: productId });
    return true;
  },

  // 6. ORDERS (strictly validated on server via RPC)
  async createValidatedOrder(params: {
    shippingAddress: any;
    paymentMethod: PaymentMethod;
    deliveryOption: 'standard' | 'express';
    couponCode?: string;
    idempotencyKey: string;
    contactPhone?: string;
  }): Promise<{
    id: string;
    orderNumber: string;
    totalAmount: number;
    paymentStatus: string;
    orderStatus: string;
    duplicate: boolean;
  }> {
    const sb = requireSupabase();
    const { data, error } = await sb.rpc('create_validated_order', {
      p_shipping_address: params.shippingAddress,
      p_payment_method: params.paymentMethod,
      p_delivery_option: params.deliveryOption,
      p_coupon_code: params.couponCode || null,
      p_idempotency_key: params.idempotencyKey,
      p_contact_phone: params.contactPhone || '',
    });
    if (error) throw new Error(error.message);
    return data;
  },

  async initiateRazorpayOrder(orderId: string): Promise<{
    razorpayOrderId: string;
    keyId: string;
    amount: number;
    currency: string;
  }> {
    const sb = requireSupabase();
    const { data, error } = await sb.functions.invoke('create-razorpay-order', {
      body: { orderId },
    });
    if (error) throw new Error(error.message || 'Payment gateway is not configured yet.');
    if (data?.error) throw new Error(data.error);
    return data;
  },

  async verifyRazorpayPayment(payload: {
    orderId: string;
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }): Promise<{ verified: boolean }> {
    const sb = requireSupabase();
    const { data, error } = await sb.functions.invoke('verify-razorpay-payment', {
      body: payload,
    });
    if (error) throw new Error(error.message || 'Payment verification failed.');
    if (data?.error) throw new Error(data.error);
    return data;
  },

  async getOrders(userId?: string): Promise<Order[]> {
    const sb = requireSupabase();
    let query = sb
      .from('orders')
      .select('*, order_items (*)')
      .order('created_at', { ascending: false });
    if (userId) {
      query = query.eq('user_id', userId);
    }
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data || []).map(mapOrderRow);
  },

  async updateOrderStatus(
    orderId: string,
    updates: { orderStatus?: Order['orderStatus']; paymentStatus?: Order['paymentStatus']; trackingNumber?: string }
  ): Promise<void> {
    const sb = requireSupabase();
    const payload: Record<string, any> = {};
    if (updates.orderStatus) payload.order_status = updates.orderStatus;
    if (updates.paymentStatus) payload.payment_status = updates.paymentStatus;
    if (updates.trackingNumber !== undefined) payload.tracking_number = updates.trackingNumber.trim() || null;

    const { error } = await sb.from('orders').update(payload).eq('id', orderId);
    if (error) throw new Error(error.message);
  },

  async cancelOrder(orderId: string, reason: string): Promise<void> {
    const sb = requireSupabase();
    const { error } = await sb.rpc('cancel_customer_order', {
      p_order_id: orderId,
      p_reason: reason,
    });
    if (error) throw new Error(error.message);
  },

  async requestOrderReturn(orderId: string, reason: string): Promise<void> {
    const sb = requireSupabase();
    const { error } = await sb.rpc('request_order_return', {
      p_order_id: orderId,
      p_reason: reason,
    });
    if (error) throw new Error(error.message);
  },

  // 7. COUPONS
  async validateCoupon(code: string, subtotal: number): Promise<Coupon> {
    const sb = requireSupabase();
    const { data, error } = await sb.rpc('validate_coupon_code', {
      p_code: code.trim().toUpperCase(),
      p_subtotal: subtotal,
    });
    if (error) throw new Error(error.message);
    if (!data?.valid) throw new Error(data?.error || 'Invalid coupon code.');
    return {
      code: data.code,
      description: data.description,
      discountType: data.discountType,
      value: Number(data.value),
      minOrderAmount: Number(data.minOrderAmount ?? 0),
      maxDiscountAmount: data.maxDiscountAmount != null ? Number(data.maxDiscountAmount) : null,
      discountAmount: Number(data.discountAmount ?? 0),
      expiryDate: data.expiryDate,
      active: Boolean(data.active),
    };
  },

  async getCoupons(): Promise<Coupon[]> {
    const sb = requireSupabase();
    const { data, error } = await sb.from('coupons').select('*').order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return (data || []).map((c: any) => ({
      id: c.id,
      code: c.code,
      description: c.description || '',
      discountType: c.discount_type,
      value: Number(c.value),
      minOrderAmount: Number(c.min_order_amount ?? 0),
      maxDiscountAmount: c.max_discount_amount != null ? Number(c.max_discount_amount) : null,
      expiryDate: c.expires_at,
      active: Boolean(c.is_active),
    }));
  },

  async addCoupon(coupon: Coupon): Promise<void> {
    const sb = requireSupabase();
    const { error } = await sb.from('coupons').insert({
      code: coupon.code.trim().toUpperCase(),
      description: coupon.description || '',
      discount_type: coupon.discountType,
      value: Number(coupon.value),
      min_order_amount: Number(coupon.minOrderAmount ?? 0),
      max_discount_amount: coupon.maxDiscountAmount ?? null,
      expires_at: coupon.expiryDate,
      is_active: coupon.active,
    });
    if (error) throw new Error(error.message);
  },

  async deleteCoupon(code: string): Promise<void> {
    const sb = requireSupabase();
    const { error } = await sb.from('coupons').delete().eq('code', code.toUpperCase());
    if (error) throw new Error(error.message);
  },

  // 8. ADMIN ANALYTICS RPC
  async getAdminAnalytics(): Promise<AnalyticsSummary> {
    const sb = requireSupabase();
    const { data, error } = await sb.rpc('get_admin_analytics');
    if (error) throw new Error(error.message);
    return data as AnalyticsSummary;
  },

  // 9. IMAGE UPLOAD (Supabase Storage bucket: product-images, admin-only via RLS)
  async uploadImage(file: File): Promise<string> {
    const sb = requireSupabase();
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      throw new Error('Only JPG, PNG, and WebP images are supported.');
    }
    if (file.size > 5 * 1024 * 1024) {
      throw new Error('Image must be smaller than 5 MB.');
    }

    const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const safePath = `products/${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`;

    const { error } = await sb.storage.from('product-images').upload(safePath, file, {
      contentType: file.type,
      upsert: false,
    });
    if (error) throw new Error(error.message);

    const { data } = sb.storage.from('product-images').getPublicUrl(safePath);
    return data.publicUrl;
  },
};
