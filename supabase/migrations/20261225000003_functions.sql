-- ============================================================================
-- NovaCart — Server-Side PostgreSQL Functions & Triggers
-- Never trust frontend prices, discounts, GST, shipping, or payment status.
-- ============================================================================

-- 1. Automatic product rating aggregation when reviews change
CREATE OR REPLACE FUNCTION public.recalculate_product_rating()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_product_id UUID;
BEGIN
  v_product_id := COALESCE(NEW.product_id, OLD.product_id);

  UPDATE public.products
  SET
    rating = COALESCE((SELECT ROUND(AVG(rating)::numeric, 2) FROM public.reviews WHERE product_id = v_product_id), 0),
    review_count = (SELECT COUNT(*) FROM public.reviews WHERE product_id = v_product_id)
  WHERE id = v_product_id;

  RETURN COALESCE(NEW, OLD);
END;
$$;

DROP TRIGGER IF EXISTS trg_reviews_recalc ON public.reviews;
CREATE TRIGGER trg_reviews_recalc
  AFTER INSERT OR UPDATE OR DELETE ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.recalculate_product_rating();

-- 2. Verify whether a reviewer purchased the product
CREATE OR REPLACE FUNCTION public.set_verified_purchase()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.verified_purchase := EXISTS (
    SELECT 1
    FROM public.orders o
    JOIN public.order_items oi ON oi.order_id = o.id
    WHERE o.user_id = NEW.user_id
      AND oi.product_id = NEW.product_id
      AND o.order_status IN ('confirmed', 'processing', 'shipped', 'delivered')
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_review_verified_purchase ON public.reviews;
CREATE TRIGGER trg_review_verified_purchase
  BEFORE INSERT ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.set_verified_purchase();

-- 3. Validate coupon server-side (callable by authenticated users & guests)
CREATE OR REPLACE FUNCTION public.validate_coupon_code(p_code TEXT, p_subtotal NUMERIC)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_coupon public.coupons%ROWTYPE;
  v_discount NUMERIC(12, 2);
BEGIN
  IF p_code IS NULL OR TRIM(p_code) = '' THEN
    RETURN jsonb_build_object('valid', false, 'error', 'Coupon code is required.');
  END IF;

  SELECT * INTO v_coupon
  FROM public.coupons
  WHERE code = UPPER(TRIM(p_code))
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('valid', false, 'error', 'Invalid coupon code.');
  END IF;

  IF NOT v_coupon.is_active THEN
    RETURN jsonb_build_object('valid', false, 'error', 'This coupon is no longer active.');
  END IF;

  IF now() < v_coupon.starts_at OR now() > v_coupon.expires_at THEN
    RETURN jsonb_build_object('valid', false, 'error', 'This coupon has expired.');
  END IF;

  IF v_coupon.usage_limit IS NOT NULL AND v_coupon.used_count >= v_coupon.usage_limit THEN
    RETURN jsonb_build_object('valid', false, 'error', 'This coupon has reached its usage limit.');
  END IF;

  IF p_subtotal < v_coupon.min_order_amount THEN
    RETURN jsonb_build_object(
      'valid', false,
      'error', format('Minimum order amount of ₹%s required for this coupon.', TRIM(TO_CHAR(v_coupon.min_order_amount, 'FM99,99,999')))
    );
  END IF;

  IF v_coupon.discount_type = 'percentage' THEN
    v_discount := ROUND((p_subtotal * v_coupon.value) / 100.0, 2);
    IF v_coupon.max_discount_amount IS NOT NULL THEN
      v_discount := LEAST(v_discount, v_coupon.max_discount_amount);
    END IF;
  ELSE
    v_discount := LEAST(v_coupon.value, p_subtotal);
  END IF;

  RETURN jsonb_build_object(
    'valid', true,
    'code', v_coupon.code,
    'description', v_coupon.description,
    'discountType', v_coupon.discount_type,
    'value', v_coupon.value,
    'minOrderAmount', v_coupon.min_order_amount,
    'maxDiscountAmount', v_coupon.max_discount_amount,
    'discountAmount', v_discount,
    'expiryDate', v_coupon.expires_at,
    'active', v_coupon.is_active
  );
END;
$$;

-- 4. Atomic Server-Side Order Creation
-- Calculates subtotal, coupon discount, GST (18%), shipping, and total strictly from DB.
-- Never marks online payments as 'paid' here (Razorpay webhook/verify Edge Function does that).
CREATE OR REPLACE FUNCTION public.create_validated_order(
  p_shipping_address JSONB,
  p_payment_method TEXT,
  p_delivery_option TEXT DEFAULT 'standard',
  p_coupon_code TEXT DEFAULT NULL,
  p_idempotency_key TEXT DEFAULT NULL,
  p_contact_phone TEXT DEFAULT ''
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_profile public.profiles%ROWTYPE;
  v_existing_order public.orders%ROWTYPE;
  v_cart_id UUID;
  v_item RECORD;
  v_product public.products%ROWTYPE;
  v_variant public.product_variants%ROWTYPE;
  v_unit_price NUMERIC(12, 2);
  v_subtotal NUMERIC(12, 2) := 0;
  v_discount NUMERIC(12, 2) := 0;
  v_taxable NUMERIC(12, 2) := 0;
  v_gst NUMERIC(12, 2) := 0;
  v_shipping NUMERIC(12, 2) := 0;
  v_total NUMERIC(12, 2) := 0;
  v_coupon_res JSONB;
  v_applied_coupon TEXT := NULL;
  v_order_id UUID;
  v_order_number TEXT;
  v_payment_status TEXT;
  v_order_status TEXT;
  v_item_count INTEGER := 0;
  v_primary_img TEXT;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required to place an order.';
  END IF;

  IF p_payment_method NOT IN ('upi', 'card', 'netbanking', 'cod') THEN
    RAISE EXCEPTION 'Invalid payment method.';
  END IF;

  IF p_delivery_option NOT IN ('standard', 'express') THEN
    RAISE EXCEPTION 'Invalid delivery option.';
  END IF;

  -- Validate shipping address basics
  IF p_shipping_address IS NULL
     OR COALESCE(TRIM(p_shipping_address->>'name'), '') = ''
     OR COALESCE(TRIM(p_shipping_address->>'street'), '') = ''
     OR COALESCE(TRIM(p_shipping_address->>'city'), '') = ''
     OR COALESCE(TRIM(p_shipping_address->>'state'), '') = ''
     OR COALESCE(TRIM(p_shipping_address->>'postalCode'), '') !~ '^[1-9][0-9]{5}$' THEN
    RAISE EXCEPTION 'Please provide a valid Indian delivery address with a 6-digit PIN code.';
  END IF;

  -- Idempotency protection against duplicate submissions
  IF p_idempotency_key IS NOT NULL AND TRIM(p_idempotency_key) <> '' THEN
    SELECT * INTO v_existing_order
    FROM public.orders
    WHERE idempotency_key = p_idempotency_key AND user_id = v_user_id;

    IF FOUND THEN
      RETURN jsonb_build_object(
        'id', v_existing_order.id,
        'orderNumber', v_existing_order.order_number,
        'totalAmount', v_existing_order.total_amount,
        'paymentStatus', v_existing_order.payment_status,
        'orderStatus', v_existing_order.order_status,
        'duplicate', true
      );
    END IF;
  END IF;

  SELECT * INTO v_profile FROM public.profiles WHERE id = v_user_id;
  SELECT id INTO v_cart_id FROM public.carts WHERE user_id = v_user_id;

  IF v_cart_id IS NULL THEN
    RAISE EXCEPTION 'Your cart is empty.';
  END IF;

  -- Lock & validate cart items, compute authoritative subtotal
  FOR v_item IN
    SELECT ci.*
    FROM public.cart_items ci
    WHERE ci.cart_id = v_cart_id AND ci.saved_for_later = false
  LOOP
    SELECT * INTO v_product
    FROM public.products
    WHERE id = v_item.product_id AND is_active = true
    FOR UPDATE;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'One of the products in your cart is no longer available.';
    END IF;

    v_unit_price := v_product.price;

    IF v_item.variant_id IS NOT NULL THEN
      SELECT * INTO v_variant
      FROM public.product_variants
      WHERE id = v_item.variant_id AND product_id = v_product.id AND is_active = true
      FOR UPDATE;

      IF NOT FOUND THEN
        RAISE EXCEPTION 'Selected variant for % is no longer available.', v_product.name;
      END IF;

      IF v_variant.stock_quantity < v_item.quantity THEN
        RAISE EXCEPTION 'Insufficient stock for % (% / % left).', v_product.name, v_variant.stock_quantity, v_item.quantity;
      END IF;

      v_unit_price := COALESCE(v_variant.price_override, v_product.price);
    ELSE
      IF v_product.stock_quantity < v_item.quantity THEN
        RAISE EXCEPTION 'Insufficient stock for % (only % left).', v_product.name, v_product.stock_quantity;
      END IF;
    END IF;

    v_subtotal := v_subtotal + (v_unit_price * v_item.quantity);
    v_item_count := v_item_count + 1;
  END LOOP;

  IF v_item_count = 0 THEN
    RAISE EXCEPTION 'Your cart is empty.';
  END IF;

  -- Validate coupon strictly server-side
  IF p_coupon_code IS NOT NULL AND TRIM(p_coupon_code) <> '' THEN
    v_coupon_res := public.validate_coupon_code(p_coupon_code, v_subtotal);
    IF COALESCE((v_coupon_res->>'valid')::boolean, false) THEN
      v_discount := COALESCE((v_coupon_res->>'discountAmount')::numeric, 0);
      v_applied_coupon := v_coupon_res->>'code';
    ELSE
      RAISE EXCEPTION '%', v_coupon_res->>'error';
    END IF;
  END IF;

  v_taxable := GREATEST(0, v_subtotal - v_discount);
  -- Standard Indian GST calculation (18% on taxable value)
  v_gst := ROUND(v_taxable * 0.18, 2);
  -- Shipping: Express ₹199; Standard Free above ₹999 else ₹99
  IF p_delivery_option = 'express' THEN
    v_shipping := 199;
  ELSIF v_taxable >= 999 THEN
    v_shipping := 0;
  ELSE
    v_shipping := 99;
  END IF;

  v_total := ROUND(v_taxable + v_gst + v_shipping, 2);

  -- Never simulate online payment success!
  IF p_payment_method = 'cod' THEN
    v_payment_status := 'pending';
    v_order_status := 'confirmed';
  ELSE
    v_payment_status := 'pending_integration';
    v_order_status := 'pending';
  END IF;

  v_order_number := 'NC-' || TO_CHAR(now(), 'YYYYMMDD') || '-' || UPPER(SUBSTRING(REPLACE(gen_random_uuid()::text, '-', '') FROM 1 FOR 6));

  INSERT INTO public.orders (
    order_number,
    user_id,
    user_name,
    user_email,
    contact_phone,
    subtotal,
    discount_amount,
    shipping_fee,
    gst_amount,
    total_amount,
    coupon_code,
    shipping_address,
    delivery_option,
    payment_method,
    payment_status,
    order_status,
    idempotency_key,
    estimated_delivery
  ) VALUES (
    v_order_number,
    v_user_id,
    COALESCE(NULLIF(v_profile.full_name, ''), p_shipping_address->>'name', 'Customer'),
    COALESCE(v_profile.email, ''),
    COALESCE(NULLIF(p_contact_phone, ''), p_shipping_address->>'phone', ''),
    v_subtotal,
    v_discount,
    v_shipping,
    v_gst,
    v_total,
    v_applied_coupon,
    p_shipping_address,
    p_delivery_option,
    p_payment_method,
    v_payment_status,
    v_order_status,
    NULLIF(TRIM(COALESCE(p_idempotency_key, '')), ''),
    CURRENT_DATE + CASE WHEN p_delivery_option = 'express' THEN 2 ELSE 5 END
  )
  RETURNING id INTO v_order_id;

  -- Insert order items and decrement stock
  FOR v_item IN
    SELECT ci.*
    FROM public.cart_items ci
    WHERE ci.cart_id = v_cart_id AND ci.saved_for_later = false
  LOOP
    SELECT * INTO v_product FROM public.products WHERE id = v_item.product_id;
    v_unit_price := v_product.price;

    IF v_item.variant_id IS NOT NULL THEN
      SELECT * INTO v_variant FROM public.product_variants WHERE id = v_item.variant_id;
      v_unit_price := COALESCE(v_variant.price_override, v_product.price);
      UPDATE public.product_variants
      SET stock_quantity = stock_quantity - v_item.quantity
      WHERE id = v_item.variant_id;
    END IF;

    UPDATE public.products
    SET stock_quantity = stock_quantity - v_item.quantity
    WHERE id = v_product.id;

    SELECT image_url INTO v_primary_img
    FROM public.product_images
    WHERE product_id = v_product.id
    ORDER BY is_primary DESC, sort_order ASC
    LIMIT 1;

    INSERT INTO public.order_items (
      order_id, product_id, variant_id, product_name, sku,
      unit_price, quantity, line_total, color, size, image_url
    ) VALUES (
      v_order_id, v_product.id, v_item.variant_id, v_product.name, v_product.sku,
      v_unit_price, v_item.quantity, ROUND(v_unit_price * v_item.quantity, 2),
      v_item.color, v_item.size, COALESCE(v_primary_img, '')
    );
  END LOOP;

  -- Increment coupon usage
  IF v_applied_coupon IS NOT NULL THEN
    UPDATE public.coupons
    SET used_count = used_count + 1
    WHERE code = v_applied_coupon;
  END IF;

  -- Clear checked-out cart items (keep saved_for_later items)
  DELETE FROM public.cart_items
  WHERE cart_id = v_cart_id AND saved_for_later = false;

  RETURN jsonb_build_object(
    'id', v_order_id,
    'orderNumber', v_order_number,
    'subtotal', v_subtotal,
    'discountAmount', v_discount,
    'shippingFee', v_shipping,
    'gstAmount', v_gst,
    'totalAmount', v_total,
    'paymentStatus', v_payment_status,
    'orderStatus', v_order_status,
    'duplicate', false
  );
END;
$$;

-- 5. Customer order cancellation (restores stock atomically)
CREATE OR REPLACE FUNCTION public.cancel_customer_order(p_order_id UUID, p_reason TEXT DEFAULT 'Cancelled by customer')
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order public.orders%ROWTYPE;
  v_item RECORD;
BEGIN
  SELECT * INTO v_order
  FROM public.orders
  WHERE id = p_order_id
    AND (user_id = auth.uid() OR public.is_admin())
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found.';
  END IF;

  IF v_order.order_status NOT IN ('pending', 'confirmed', 'processing') THEN
    RAISE EXCEPTION 'Only pending, confirmed, or processing orders can be cancelled.';
  END IF;

  UPDATE public.orders
  SET
    order_status = 'cancelled',
    cancellation_reason = p_reason,
    cancelled_at = timezone('utc', now()),
    refund_status = CASE WHEN payment_status = 'paid' THEN 'pending' ELSE 'not_applicable' END
  WHERE id = p_order_id;

  -- Restore inventory
  FOR v_item IN SELECT * FROM public.order_items WHERE order_id = p_order_id LOOP
    IF v_item.product_id IS NOT NULL THEN
      UPDATE public.products
      SET stock_quantity = stock_quantity + v_item.quantity
      WHERE id = v_item.product_id;
    END IF;
    IF v_item.variant_id IS NOT NULL THEN
      UPDATE public.product_variants
      SET stock_quantity = stock_quantity + v_item.quantity
      WHERE id = v_item.variant_id;
    END IF;
  END LOOP;

  RETURN true;
END;
$$;

-- 6. Customer return request (for delivered orders)
CREATE OR REPLACE FUNCTION public.request_order_return(p_order_id UUID, p_reason TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order public.orders%ROWTYPE;
BEGIN
  SELECT * INTO v_order
  FROM public.orders
  WHERE id = p_order_id AND user_id = auth.uid()
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found.';
  END IF;

  IF v_order.order_status <> 'delivered' THEN
    RAISE EXCEPTION 'Returns can only be requested after delivery.';
  END IF;

  IF v_order.return_status <> 'none' THEN
    RAISE EXCEPTION 'A return request already exists for this order.';
  END IF;

  UPDATE public.orders
  SET
    return_status = 'requested',
    return_reason = LEFT(TRIM(COALESCE(p_reason, '')), 500),
    refund_status = CASE WHEN payment_status = 'paid' THEN 'pending' ELSE 'not_applicable' END
  WHERE id = p_order_id;

  RETURN true;
END;
$$;

-- 7. Admin analytics summary (strictly enforces admin role)
CREATE OR REPLACE FUNCTION public.get_admin_analytics()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_total_sales NUMERIC(14, 2);
  v_order_count INTEGER;
  v_product_count INTEGER;
  v_low_stock INTEGER;
  v_user_count INTEGER;
  v_admin_count INTEGER;
  v_top_products JSONB;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Administrator privileges required.';
  END IF;

  SELECT COALESCE(SUM(total_amount), 0), COUNT(*)
  INTO v_total_sales, v_order_count
  FROM public.orders
  WHERE order_status <> 'cancelled';

  SELECT COUNT(*), COUNT(*) FILTER (WHERE stock_quantity < 10)
  INTO v_product_count, v_low_stock
  FROM public.products;

  SELECT COUNT(*), COUNT(*) FILTER (WHERE role = 'admin')
  INTO v_user_count, v_admin_count
  FROM public.profiles;

  SELECT COALESCE(jsonb_agg(row_to_json(t)), '[]'::jsonb)
  INTO v_top_products
  FROM (
    SELECT
      oi.product_name AS name,
      MAX(oi.image_url) AS image,
      SUM(oi.quantity)::int AS "unitsSold",
      ROUND(SUM(oi.line_total), 2) AS "salesTotal"
    FROM public.order_items oi
    JOIN public.orders o ON o.id = oi.order_id
    WHERE o.order_status <> 'cancelled'
    GROUP BY oi.product_name
    ORDER BY SUM(oi.line_total) DESC
    LIMIT 5
  ) t;

  RETURN jsonb_build_object(
    'totalSales', v_total_sales,
    'totalOrders', v_order_count,
    'totalProducts', v_product_count,
    'lowStockCount', v_low_stock,
    'totalUsers', v_user_count,
    'adminCount', v_admin_count,
    'topSellers', v_top_products
  );
END;
$$;
