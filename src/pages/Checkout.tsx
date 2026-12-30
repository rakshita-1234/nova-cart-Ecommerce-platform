import React, { useState, useEffect } from 'react';
import {
  MapPin,
  CreditCard,
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
  Check,
  Plus,
  AlertCircle,
  Truck,
  Smartphone,
  Landmark,
  Banknote,
  Info,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useNavigation } from '../context/NavigationContext';
import { useToast } from '../context/ToastContext';
import { productService } from '../services/product.service';
import {
  FALLBACK_IMAGE,
  EXPRESS_SHIPPING_FEE,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
  GST_RATE,
  formatINR,
  isValidIndianPhone,
  isValidIndianPin,
} from '../lib/format';
import { Address, PaymentMethod } from '../types';

export default function Checkout() {
  const { cartItems, subtotal, discountAmount, clearCart, appliedCoupon } = useCart();
  const { user, loading: authLoading, addAddress } = useAuth();
  const { navigateTo } = useNavigation();
  const { showToast } = useToast();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [contactPhone, setContactPhone] = useState(user?.phone || '');
  const [deliveryOption, setDeliveryOption] = useState<'standard' | 'express'>('standard');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');

  const [selectedAddressId, setSelectedAddressId] = useState<string>('');
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [addressForm, setAddressForm] = useState<Address>({
    name: user?.name || '',
    phone: user?.phone || '',
    street: '',
    landmark: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
    addressType: 'home',
    isDefault: true,
  });

  const [idempotencyKey] = useState(() => `idem-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user?.addresses?.length && !selectedAddressId) {
      const def = user.addresses.find((a) => a.isDefault) || user.addresses[0];
      if (def?.id) setSelectedAddressId(def.id);
    }
    if (user?.phone && !contactPhone) {
      setContactPhone(user.phone);
    }
  }, [user, selectedAddressId, contactPhone]);

  if (authLoading) {
    return <div className="py-24 text-center text-sm text-neutral-500">Checking session...</div>;
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="text-2xl font-extrabold text-neutral-900">Sign in to Checkout</h1>
        <p className="text-sm text-neutral-500">
          Please sign in or create an account so we can securely link your delivery addresses and orders.
        </p>
        <button
          type="button"
          onClick={() => navigateTo('login', { next: 'checkout' })}
          className="bg-neutral-900 text-white rounded-xl px-6 py-3 text-xs font-semibold hover:bg-neutral-800 cursor-pointer"
        >
          Sign In
        </button>
      </div>
    );
  }

  if (!cartItems.length) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="text-2xl font-extrabold text-neutral-900">Your cart is empty</h1>
        <p className="text-sm text-neutral-500">Add products to your cart before proceeding to checkout.</p>
        <button
          type="button"
          onClick={() => navigateTo('products')}
          className="bg-neutral-900 text-white rounded-xl px-6 py-3 text-xs font-semibold hover:bg-neutral-800 cursor-pointer"
        >
          Shop All Products
        </button>
      </div>
    );
  }

  const activeAddress = user.addresses?.find((a) => a.id === selectedAddressId) || user.addresses?.[0];

  const taxableSubtotal = Math.max(0, subtotal - discountAmount);
  const effectiveShipping =
    deliveryOption === 'express'
      ? EXPRESS_SHIPPING_FEE
      : taxableSubtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : STANDARD_SHIPPING_FEE;
  const gstAmount = Number((taxableSubtotal * GST_RATE).toFixed(2));
  const grandTotal = Number((taxableSubtotal + gstAmount + effectiveShipping).toFixed(2));

  const handleAddAddressSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!isValidIndianPin(addressForm.postalCode)) {
      setError('Please enter a valid 6-digit Indian PIN code.');
      return;
    }
    if (!isValidIndianPhone(addressForm.phone)) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    try {
      await addAddress(addressForm);
      setShowAddAddress(false);
      setSelectedAddressId('');
      showToast('Delivery address saved.', 'success');
      setAddressForm({
        name: user.name || '',
        phone: user.phone || '',
        street: '',
        landmark: '',
        city: '',
        state: '',
        postalCode: '',
        country: 'India',
        addressType: 'home',
        isDefault: false,
      });
    } catch (err: any) {
      setError(err.message || 'Failed to save address.');
    }
  };

  const handlePlaceOrder = async () => {
    if (!activeAddress) {
      setError('Please select or add a delivery address.');
      setStep(1);
      return;
    }
    if (!isValidIndianPin(activeAddress.postalCode)) {
      setError('Selected address must have a valid 6-digit Indian PIN code.');
      setStep(1);
      return;
    }

    setPlacing(true);
    setError(null);

    try {
      const orderResult = await productService.createValidatedOrder({
        shippingAddress: {
          name: activeAddress.name,
          street: activeAddress.street,
          landmark: activeAddress.landmark || '',
          city: activeAddress.city,
          state: activeAddress.state,
          postalCode: activeAddress.postalCode,
          country: activeAddress.country || 'India',
          phone: contactPhone || activeAddress.phone,
        },
        paymentMethod,
        deliveryOption,
        couponCode: appliedCoupon?.code,
        idempotencyKey,
        contactPhone: contactPhone || activeAddress.phone,
      });

      // Online payment methods never simulate fake success.
      // We invoke create-razorpay-order Edge Function only when gateway secrets exist.
      if (paymentMethod !== 'cod') {
        try {
          await productService.initiateRazorpayOrder(orderResult.id);
        } catch {
          showToast(
            'Order saved with payment pending — Razorpay gateway credentials are not yet configured.',
            'info'
          );
        }
      }

      await clearCart();
      navigateTo('order-success', { orderId: orderResult.orderNumber });
    } catch (err: any) {
      setError(err.message || 'Could not place order. Please review your cart and try again.');
    } finally {
      setPlacing(false);
    }
  };

  const paymentOptions: {
    id: PaymentMethod;
    label: string;
    desc: string;
    icon: any;
    badge: string;
  }[] = [
    {
      id: 'cod',
      label: 'Cash on Delivery (COD)',
      desc: 'Pay in cash or UPI upon doorstep delivery.',
      icon: Banknote,
      badge: 'Available Now',
    },
    {
      id: 'upi',
      label: 'UPI',
      desc: 'Google Pay, PhonePe, Paytm, BHIM via Razorpay.',
      icon: Smartphone,
      badge: 'Gateway Pending',
    },
    {
      id: 'card',
      label: 'Debit / Credit Card',
      desc: 'Visa, Mastercard, RuPay via Razorpay.',
      icon: CreditCard,
      badge: 'Gateway Pending',
    },
    {
      id: 'netbanking',
      label: 'Net Banking',
      desc: 'All major Indian banks via Razorpay.',
      icon: Landmark,
      badge: 'Gateway Pending',
    },
  ];

  const stepsList = [
    { label: 'Address & Delivery', idx: 1 as const, icon: MapPin },
    { label: 'Payment Method', idx: 2 as const, icon: CreditCard },
    { label: 'Review & Place', idx: 3 as const, icon: ShoppingBag },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 min-h-screen font-sans text-neutral-800">
      {/* STEPPER */}
      <div className="max-w-2xl mx-auto mb-12 flex justify-between items-center relative">
        <div className="absolute top-4 left-6 right-6 h-0.5 bg-neutral-150 -z-10" />
        {stepsList.map((st) => (
          <div key={st.idx} className="flex flex-col items-center gap-2 bg-white px-2">
            <button
              type="button"
              onClick={() => {
                if (st.idx < step) setStep(st.idx);
              }}
              disabled={st.idx > step}
              className={`h-9 w-9 rounded-full flex items-center justify-center border font-semibold font-mono text-xs transition cursor-pointer disabled:cursor-not-allowed ${
                step === st.idx
                  ? 'bg-neutral-900 border-neutral-900 text-white shadow-sm'
                  : step > st.idx
                  ? 'bg-green-50 border-green-200 text-green-700'
                  : 'bg-white border-neutral-200 text-neutral-400'
              }`}
            >
              {step > st.idx ? <Check className="h-4 w-4" /> : st.idx}
            </button>
            <span className={`text-[10px] uppercase tracking-wider font-bold text-center ${step === st.idx ? 'text-neutral-900' : 'text-neutral-400'}`}>
              {st.label}
            </span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2 bg-white border border-neutral-150 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
          {error && (
            <div className="flex items-start gap-2 text-red-700 bg-red-50 border border-red-200 p-3.5 rounded-2xl text-xs font-medium text-left">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" /> <span>{error}</span>
            </div>
          )}

          {/* STEP 1: ADDRESS & DELIVERY */}
          {step === 1 && (
            <div className="space-y-6 text-left">
              <h1 className="text-xl font-extrabold text-neutral-950 tracking-tight">
                Contact &amp; Delivery Address
              </h1>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest block">
                  Contact Phone for Delivery Updates
                </label>
                <input
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  className="w-full sm:max-w-xs bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 text-xs outline-none focus:border-neutral-400 font-mono"
                />
              </div>

              {showAddAddress ? (
                <form
                  onSubmit={handleAddAddressSubmit}
                  className="space-y-4 border border-neutral-150 rounded-2xl p-5 bg-neutral-50/70"
                >
                  <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-900">
                    New Delivery Address
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest block">Full Name</label>
                      <input
                        type="text"
                        required
                        value={addressForm.name}
                        onChange={(e) => setAddressForm({ ...addressForm, name: e.target.value })}
                        className="w-full bg-white border border-neutral-200 rounded-xl px-3 py-2 text-xs outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest block">Mobile Number</label>
                      <input
                        type="tel"
                        required
                        placeholder="9876543210"
                        value={addressForm.phone}
                        onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                        className="w-full bg-white border border-neutral-200 rounded-xl px-3 py-2 text-xs outline-none font-mono"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest block">Street / Flat / House No.</label>
                    <input
                      type="text"
                      required
                      value={addressForm.street}
                      onChange={(e) => setAddressForm({ ...addressForm, street: e.target.value })}
                      className="w-full bg-white border border-neutral-200 rounded-xl px-3 py-2 text-xs outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest block">Landmark (Optional)</label>
                    <input
                      type="text"
                      value={addressForm.landmark}
                      onChange={(e) => setAddressForm({ ...addressForm, landmark: e.target.value })}
                      className="w-full bg-white border border-neutral-200 rounded-xl px-3 py-2 text-xs outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest block">City</label>
                      <input
                        type="text"
                        required
                        value={addressForm.city}
                        onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                        className="w-full bg-white border border-neutral-200 rounded-xl px-3 py-2 text-xs outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest block">State</label>
                      <input
                        type="text"
                        required
                        placeholder="Maharashtra"
                        value={addressForm.state}
                        onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                        className="w-full bg-white border border-neutral-200 rounded-xl px-3 py-2 text-xs outline-none"
                      />
                    </div>
                    <div className="space-y-1 col-span-2 sm:col-span-1">
                      <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest block">PIN Code</label>
                      <input
                        type="text"
                        required
                        maxLength={6}
                        inputMode="numeric"
                        placeholder="560001"
                        value={addressForm.postalCode}
                        onChange={(e) =>
                          setAddressForm({ ...addressForm, postalCode: e.target.value.replace(/\D/g, '').slice(0, 6) })
                        }
                        className="w-full bg-white border border-neutral-200 rounded-xl px-3 py-2 text-xs outline-none font-mono"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2 justify-end pt-2">
                    <button
                      type="button"
                      onClick={() => setShowAddAddress(false)}
                      className="bg-white border border-neutral-200 text-neutral-700 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="bg-neutral-900 text-white px-4 py-2 rounded-xl text-xs font-semibold hover:bg-neutral-800 cursor-pointer"
                    >
                      Save Address
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-4">
                  {user.addresses && user.addresses.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {user.addresses.map((addr) => (
                        <button
                          type="button"
                          key={addr.id}
                          onClick={() => setSelectedAddressId(addr.id || '')}
                          className={`border rounded-2xl p-4 cursor-pointer relative text-xs text-left transition ${
                            selectedAddressId === addr.id
                              ? 'border-neutral-900 bg-neutral-50 shadow-sm'
                              : 'border-neutral-200 hover:border-neutral-300'
                          }`}
                        >
                          {selectedAddressId === addr.id && (
                            <span className="absolute top-3 right-3 bg-neutral-900 text-white rounded-full p-0.5">
                              <Check className="h-3 w-3" />
                            </span>
                          )}
                          <p className="font-bold text-neutral-900">{addr.name}</p>
                          <p className="text-neutral-600 mt-1">{addr.street}</p>
                          {addr.landmark && <p className="text-neutral-500">Near {addr.landmark}</p>}
                          <p className="text-neutral-600">
                            {addr.city}, {addr.state} — {addr.postalCode}
                          </p>
                          <p className="text-neutral-400 font-mono mt-1.5">{addr.phone}</p>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="border border-dashed border-neutral-250 rounded-2xl p-6 text-center text-xs text-neutral-500 space-y-3">
                      <p>No saved delivery addresses yet.</p>
                      <button
                        type="button"
                        onClick={() => setShowAddAddress(true)}
                        className="bg-neutral-900 text-white rounded-xl py-2 px-4 font-semibold hover:bg-neutral-800 cursor-pointer"
                      >
                        Add Delivery Address
                      </button>
                    </div>
                  )}

                  {user.addresses && user.addresses.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowAddAddress(true)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-900 hover:underline cursor-pointer"
                    >
                      <Plus className="h-4 w-4" /> Add another address
                    </button>
                  )}
                </div>
              )}

              {/* DELIVERY OPTION */}
              <div className="pt-4 border-t border-neutral-100 space-y-3">
                <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-900 flex items-center gap-1.5">
                  <Truck className="h-4 w-4" /> Delivery Speed
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setDeliveryOption('standard')}
                    className={`border rounded-2xl p-4 text-left text-xs transition cursor-pointer ${
                      deliveryOption === 'standard'
                        ? 'border-neutral-900 bg-neutral-50'
                        : 'border-neutral-200 hover:border-neutral-300'
                    }`}
                  >
                    <div className="flex justify-between font-bold text-neutral-900">
                      <span>Standard Delivery</span>
                      <span className="font-mono">
                        {taxableSubtotal >= FREE_SHIPPING_THRESHOLD ? 'FREE' : formatINR(STANDARD_SHIPPING_FEE)}
                      </span>
                    </div>
                    <p className="text-neutral-500 mt-1">Estimated 3–5 business days</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliveryOption('express')}
                    className={`border rounded-2xl p-4 text-left text-xs transition cursor-pointer ${
                      deliveryOption === 'express'
                        ? 'border-neutral-900 bg-neutral-50'
                        : 'border-neutral-200 hover:border-neutral-300'
                    }`}
                  >
                    <div className="flex justify-between font-bold text-neutral-900">
                      <span>Express Delivery</span>
                      <span className="font-mono">{formatINR(EXPRESS_SHIPPING_FEE)}</span>
                    </div>
                    <p className="text-neutral-500 mt-1">Estimated 1–2 business days</p>
                  </button>
                </div>
              </div>

              <div className="pt-4 border-t border-neutral-100 flex justify-end">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  disabled={!activeAddress}
                  className="bg-neutral-900 text-white font-semibold text-xs px-5 py-2.5 rounded-xl hover:bg-neutral-800 disabled:opacity-40 flex items-center gap-1.5 cursor-pointer"
                >
                  Continue to Payment <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: PAYMENT */}
          {step === 2 && (
            <div className="space-y-6 text-left">
              <h1 className="text-xl font-extrabold text-neutral-950 tracking-tight">Payment Method</h1>

              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-2.5 text-xs text-amber-900">
                <Info className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  <strong>Online payment gateway status:</strong> Razorpay credentials are not configured in this environment yet.
                  Cash on Delivery orders are confirmed immediately. Online methods (UPI, Card, Net Banking) save your order with status{' '}
                  <span className="font-mono font-semibold">pending_integration</span> and do <strong>not</strong> simulate a successful charge.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {paymentOptions.map((opt) => {
                  const Icon = opt.icon;
                  const active = paymentMethod === opt.id;
                  return (
                    <button
                      type="button"
                      key={opt.id}
                      onClick={() => setPaymentMethod(opt.id)}
                      className={`border rounded-2xl p-4 cursor-pointer text-left relative transition space-y-2 ${
                        active ? 'border-neutral-900 bg-neutral-50 shadow-sm' : 'border-neutral-200 hover:border-neutral-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Icon className="h-5 w-5 text-neutral-700" />
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                            opt.id === 'cod'
                              ? 'bg-green-50 text-green-700 border border-green-200'
                              : 'bg-amber-50 text-amber-800 border border-amber-200'
                          }`}
                        >
                          {opt.badge}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-neutral-900">{opt.label}</p>
                      <p className="text-[11px] text-neutral-500">{opt.desc}</p>
                    </button>
                  );
                })}
              </div>

              <div className="pt-4 border-t border-neutral-100 flex justify-between">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="bg-neutral-50 border border-neutral-200 rounded-xl px-5 py-2.5 text-xs font-semibold hover:bg-neutral-100 cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="bg-neutral-900 text-white font-semibold text-xs px-5 py-2.5 rounded-xl hover:bg-neutral-800 flex items-center gap-1.5 cursor-pointer"
                >
                  Review Order <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: REVIEW & PLACE */}
          {step === 3 && (
            <div className="space-y-6 text-left">
              <h1 className="text-xl font-extrabold text-neutral-950 tracking-tight">Review Your Order</h1>

              <div className="border border-neutral-150 rounded-2xl p-4 bg-neutral-50/50 text-xs space-y-3">
                <div className="flex justify-between items-start gap-3">
                  <div>
                    <h3 className="font-bold text-neutral-900 uppercase tracking-wider text-[10px]">
                      Delivery Address
                    </h3>
                    <p className="mt-1 text-neutral-800 font-semibold">{activeAddress?.name}</p>
                    <p className="text-neutral-600">{activeAddress?.street}</p>
                    <p className="text-neutral-600">
                      {activeAddress?.city}, {activeAddress?.state} — {activeAddress?.postalCode}
                    </p>
                    <p className="text-neutral-500 font-mono mt-1">{contactPhone || activeAddress?.phone}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="text-[11px] font-bold uppercase text-neutral-500 hover:text-neutral-900 cursor-pointer"
                  >
                    Edit
                  </button>
                </div>

                <div className="border-t border-neutral-200 pt-3 flex justify-between items-start gap-3">
                  <div>
                    <h3 className="font-bold text-neutral-900 uppercase tracking-wider text-[10px]">
                      Payment &amp; Shipping
                    </h3>
                    <p className="mt-1 text-neutral-700">
                      {paymentOptions.find((p) => p.id === paymentMethod)?.label} ·{' '}
                      {deliveryOption === 'express' ? 'Express (1–2 days)' : 'Standard (3–5 days)'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="text-[11px] font-bold uppercase text-neutral-500 hover:text-neutral-900 cursor-pointer"
                  >
                    Edit
                  </button>
                </div>
              </div>

              <div className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900">Items</h3>
                <div className="border border-neutral-150 rounded-2xl divide-y divide-neutral-100 max-h-60 overflow-y-auto bg-white">
                  {cartItems.map((item) => (
                    <div key={item.id} className="p-3 flex items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={item.image || FALLBACK_IMAGE}
                          alt={item.name}
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = FALLBACK_IMAGE;
                          }}
                          className="h-10 w-10 object-cover rounded-lg shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-bold text-neutral-900 truncate">{item.name}</p>
                          <p className="text-[10px] text-neutral-500 font-mono">
                            Qty: {item.quantity}
                            {item.color ? ` · ${item.color}` : ''}
                            {item.size ? ` · ${item.size}` : ''}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono font-bold text-neutral-950 shrink-0">
                        {formatINR(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-neutral-100 flex flex-wrap gap-3 justify-between">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="bg-neutral-50 border border-neutral-200 rounded-xl px-5 py-2.5 text-xs font-semibold hover:bg-neutral-100 cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={handlePlaceOrder}
                  disabled={placing}
                  className="bg-neutral-900 text-white font-bold text-xs px-6 py-3 rounded-xl hover:bg-neutral-800 shadow-sm cursor-pointer flex items-center gap-2 disabled:opacity-50"
                >
                  <ShieldCheck className="h-4 w-4" />
                  {placing
                    ? 'Validating & Saving Order...'
                    : paymentMethod === 'cod'
                    ? `Place COD Order – ${formatINR(grandTotal)}`
                    : `Save Order (Payment Pending) – ${formatINR(grandTotal)}`}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ORDER SUMMARY */}
        <aside className="border border-neutral-150 rounded-3xl p-6 bg-neutral-50 text-left space-y-4 shadow-sm">
          <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-500">Order Summary</h2>
          <div className="space-y-2.5 text-xs">
            <div className="flex justify-between text-neutral-600">
              <span>Subtotal ({cartItems.reduce((s, i) => s + i.quantity, 0)} items)</span>
              <span className="font-mono font-medium">{formatINR(subtotal)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-green-700 font-semibold">
                <span>Coupon ({appliedCoupon?.code})</span>
                <span className="font-mono">-{formatINR(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-neutral-600">
              <span>GST (18%)</span>
              <span className="font-mono font-medium">{formatINR(gstAmount)}</span>
            </div>
            <div className="flex justify-between text-neutral-600 pb-3 border-b border-neutral-200">
              <span>Shipping ({deliveryOption})</span>
              <span className="font-mono font-medium">
                {effectiveShipping === 0 ? <strong className="text-green-700 uppercase">Free</strong> : formatINR(effectiveShipping)}
              </span>
            </div>
            <div className="flex justify-between text-neutral-950 font-bold text-base pt-1 font-mono">
              <span>Total Payable</span>
              <span>{formatINR(grandTotal)}</span>
            </div>
          </div>
          <p className="text-[11px] text-neutral-400 leading-relaxed">
            Authoritative totals and stock checks are enforced server-side in PostgreSQL inside an atomic transaction.
          </p>
        </aside>
      </div>
    </div>
  );
}
