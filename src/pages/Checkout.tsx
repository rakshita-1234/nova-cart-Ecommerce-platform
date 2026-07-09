import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  ChevronRight, MapPin, CreditCard, ShoppingBag, ArrowRight, ShieldCheck, Check, Plus, AlertCircle, Trash2
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useNavigation } from '../context/NavigationContext';
import { api } from '../lib/api';
import { productService } from '../services/product.service';
import { Address, Order } from '../types';

export default function Checkout() {
  const { cartItems, subtotal, discountAmount, tax, shippingFee, total, clearCart, appliedCoupon } = useCart();
  const { user, addAddress } = useAuth();
  const { navigateTo } = useNavigation();

  // Step manager: 1 = Shipping, 2 = Payment, 3 = Review
  const [step, setStep] = useState(1);

  // Addresses selection / adding
  const [selectedAddressId, setSelectedAddressId] = useState<string>(
    user?.addresses?.find(a => a.isDefault)?.id || user?.addresses?.[0]?.id || ''
  );
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [addressForm, setAddressForm] = useState<Address>({
    name: '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'United States',
    phone: '',
  });

  // Payment method
  const [paymentMethod, setPaymentMethod] = useState('Credit Card');
  const [cardForm, setCardForm] = useState({
    number: '',
    name: '',
    expiry: '',
    cvv: '',
  });

  // Submitting order
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Address add form handler
  const handleAddAddressSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addressForm.name || !addressForm.street || !addressForm.city || !addressForm.postalCode || !addressForm.phone) {
      return;
    }

    try {
      await addAddress(addressForm);
      setShowAddAddress(false);
      // reset form
      setAddressForm({
        name: '',
        street: '',
        city: '',
        state: '',
        postalCode: '',
        country: 'United States',
        phone: '',
      });
      // Pick first address or re-select
      if (user?.addresses?.length) {
        setSelectedAddressId(user.addresses[user.addresses.length - 1].id || '');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to add shipping address');
    }
  };

  const activeAddress = user?.addresses?.find((a) => a.id === selectedAddressId) || user?.addresses?.[0];

  const handleCompleteOrder = async () => {
    if (!activeAddress) {
      setError('Please select or configure a shipping address.');
      setStep(1);
      return;
    }

    setPlacing(true);
    setError(null);

    try {
      // Build order body
      const orderPayload = {
        items: cartItems.map((item) => ({
          productId: item.productId,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          color: item.color || '',
          size: item.size || '',
          image: item.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80',
        })),
        shippingAddress: activeAddress,
        paymentMethod,
        couponCode: appliedCoupon?.code || '',
        discountAmount,
        subtotal,
        tax,
        shippingFee,
        totalAmount: total,
      };

      const createdOrder = await productService.createOrder({
        ...orderPayload,
        userId: user?.id || 'anonymous',
        userName: user?.name || 'Guest User',
        userEmail: user?.email || 'guest@novacart.com',
        paymentStatus: 'paid',
        orderStatus: 'processing'
      });

      // Successfully placed order
      await clearCart();
      // Go to success page, pass order details
      navigateTo('order-success', { productId: createdOrder.id });
    } catch (err: any) {
      setError(err.message || 'An error occurred during order submission.');
    } finally {
      setPlacing(false);
    }
  };

  if (!cartItems.length) {
    return <div className="py-20 text-center text-sm text-neutral-500 font-sans">No items in cart for checkout.</div>;
  }

  const stepsList = [
    { label: "Transit Destination", idx: 1, icon: MapPin },
    { label: "Secured Funding", idx: 2, icon: CreditCard },
    { label: "Acoustic Audit", idx: 3, icon: ShoppingBag },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 min-h-screen font-sans text-neutral-800">
      
      {/* 1. VISUAL STEPS STEPPERS */}
      <div className="max-w-3xl mx-auto mb-12 flex justify-between items-center relative">
        <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-neutral-100 -translate-y-1/2 -z-10" />
        
        {stepsList.map((st) => {
          const Icon = st.icon;
          return (
            <div key={st.idx} className="flex flex-col items-center gap-2 bg-white px-3 z-10">
              <button
                onClick={() => { if (st.idx < step) setStep(st.idx); }}
                disabled={st.idx > step}
                className={`h-9 w-9 rounded-full flex items-center justify-center border font-semibold font-mono text-xs transition cursor-pointer disabled:cursor-not-allowed ${
                  step === st.idx
                    ? 'bg-neutral-900 border-neutral-900 text-white shadow-md'
                    : step > st.idx
                    ? 'bg-green-50 border-green-200 text-green-700'
                    : 'bg-white border-neutral-200 text-neutral-400'
                }`}
              >
                {step > st.idx ? <Check className="h-4 w-4" /> : st.idx}
              </button>
              <span className={`text-[10px] uppercase tracking-wider font-bold ${
                step === st.idx ? 'text-neutral-900' : 'text-neutral-400'
              }`}>
                {st.label}
              </span>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* LEFT COLUMN: ACTIVE STEP VIEWS */}
        <div className="lg:col-span-2 bg-white border border-neutral-100 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
          
          {error && (
            <div className="flex items-center gap-2 text-red-600 bg-red-50 border border-red-100 p-3 rounded-2xl text-xs font-semibold text-left">
              <AlertCircle className="h-4 w-4" /> {error}
            </div>
          )}

          {/* STEP 1: SHIPPING DETAILS */}
          {step === 1 && (
            <div className="space-y-6 text-left">
              <h2 className="text-xl font-extrabold text-neutral-950 tracking-tight">Shipping Destination</h2>
              
              {showAddAddress ? (
                <form onSubmit={handleAddAddressSubmit} className="space-y-4 border border-neutral-100 rounded-2xl p-5 bg-neutral-50/50">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900">Add New Address</h3>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">Recipient Name</label>
                      <input
                        type="text" required placeholder="John Doe"
                        value={addressForm.name}
                        onChange={(e) => setAddressForm({ ...addressForm, name: e.target.value })}
                        className="w-full bg-white border border-neutral-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-neutral-300 transition"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">Phone Number</label>
                      <input
                        type="text" required placeholder="+1 (555) 012-3456"
                        value={addressForm.phone}
                        onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                        className="w-full bg-white border border-neutral-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-neutral-300 transition"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">Street Address</label>
                    <input
                      type="text" required placeholder="123 Main St, Apt 4"
                      value={addressForm.street}
                      onChange={(e) => setAddressForm({ ...addressForm, street: e.target.value })}
                      className="w-full bg-white border border-neutral-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-neutral-300 transition"
                    />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">City</label>
                      <input
                        type="text" required placeholder="San Francisco"
                        value={addressForm.city}
                        onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                        className="w-full bg-white border border-neutral-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-neutral-300 transition"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">State/Region</label>
                      <input
                        type="text" required placeholder="CA"
                        value={addressForm.state}
                        onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                        className="w-full bg-white border border-neutral-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-neutral-300 transition"
                      />
                    </div>
                    <div className="space-y-1 col-span-2 sm:col-span-1">
                      <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">Postal Code</label>
                      <input
                        type="text" required placeholder="94103"
                        value={addressForm.postalCode}
                        onChange={(e) => setAddressForm({ ...addressForm, postalCode: e.target.value })}
                        className="w-full bg-white border border-neutral-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-neutral-300 transition"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2 justify-end pt-2">
                    <button type="button" onClick={() => setShowAddAddress(false)} className="bg-white hover:bg-neutral-50 text-neutral-700 px-4 py-2 rounded-xl text-xs font-semibold border border-neutral-200 cursor-pointer">
                      Cancel
                    </button>
                    <button type="submit" className="bg-neutral-900 text-white hover:bg-neutral-800 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer">
                      Save Address
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-4">
                  {user?.addresses && user.addresses.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {user.addresses.map((addr) => (
                        <div
                          key={addr.id}
                          onClick={() => setSelectedAddressId(addr.id || '')}
                          className={`border rounded-2xl p-4 cursor-pointer relative text-xs text-left transition flex flex-col justify-between ${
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

                          <div className="space-y-1 pr-6">
                            <p className="font-bold text-neutral-900">{addr.name}</p>
                            <p className="text-neutral-500">{addr.street}</p>
                            <p className="text-neutral-500">{addr.city}, {addr.state} {addr.postalCode}</p>
                            <p className="text-neutral-500">{addr.country}</p>
                            <p className="text-neutral-400 font-mono mt-2">{addr.phone}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="border border-dashed border-neutral-200 rounded-2xl p-6 text-center text-xs text-neutral-400 space-y-3">
                      <p>You have no shipping addresses configured.</p>
                      <button onClick={() => setShowAddAddress(true)} className="bg-neutral-900 text-white rounded-xl py-2 px-4 font-semibold hover:bg-neutral-800 cursor-pointer">
                        Add Shipping Destination
                      </button>
                    </div>
                  )}

                  {user?.addresses && user.addresses.length > 0 && (
                    <button
                      onClick={() => setShowAddAddress(true)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-900 hover:text-neutral-700 cursor-pointer"
                    >
                      <Plus className="h-4 w-4" /> Ship to another destination
                    </button>
                  )}

                  <div className="pt-4 border-t border-neutral-100 flex justify-end">
                    <button
                      onClick={() => setStep(2)}
                      disabled={!selectedAddressId}
                      className="bg-neutral-900 text-white font-semibold text-xs px-5 py-2.5 rounded-xl hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 cursor-pointer select-none"
                    >
                      Proceed to Funding <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 2: PAYMENT METHOD */}
          {step === 2 && (
            <div className="space-y-6 text-left">
              <h2 className="text-xl font-extrabold text-neutral-950 tracking-tight">Secured Funding</h2>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {['Credit Card', 'Apple Pay', 'PayPal'].map((method) => (
                  <div
                    key={method}
                    onClick={() => setPaymentMethod(method)}
                    className={`border rounded-2xl p-4 cursor-pointer text-center relative transition flex flex-col items-center gap-3 ${
                      paymentMethod === method
                        ? 'border-neutral-900 bg-neutral-50'
                        : 'border-neutral-200 hover:border-neutral-300'
                    }`}
                  >
                    {paymentMethod === method && (
                      <span className="absolute top-3 right-3 bg-neutral-900 text-white rounded-full p-0.5">
                        <Check className="h-3 w-3" />
                      </span>
                    )}
                    <CreditCard className="h-5 w-5 text-neutral-500" />
                    <span className="text-xs font-bold text-neutral-900">{method}</span>
                  </div>
                ))}
              </div>

              {/* MOCK CARD DETAILS INPUT */}
              {paymentMethod === 'Credit Card' && (
                <div className="space-y-4 border border-neutral-100 rounded-2xl p-5 bg-neutral-50/50">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900">Card Specifications</h3>
                  
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">Cardholder Name</label>
                    <input
                      type="text" placeholder="Johnathan Doe"
                      value={cardForm.name}
                      onChange={(e) => setCardForm({ ...cardForm, name: e.target.value })}
                      className="w-full bg-white border border-neutral-200 rounded-xl px-3 py-2 text-xs outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">Card Number</label>
                    <input
                      type="text" placeholder="•••• •••• •••• ••••"
                      value={cardForm.number}
                      onChange={(e) => setCardForm({ ...cardForm, number: e.target.value })}
                      className="w-full bg-white border border-neutral-200 rounded-xl px-3 py-2 text-xs outline-none font-mono"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">Expiration</label>
                      <input
                        type="text" placeholder="MM/YY"
                        value={cardForm.expiry}
                        onChange={(e) => setCardForm({ ...cardForm, expiry: e.target.value })}
                        className="w-full bg-white border border-neutral-200 rounded-xl px-3 py-2 text-xs outline-none font-mono"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">CVV</label>
                      <input
                        type="text" placeholder="•••"
                        value={cardForm.cvv}
                        onChange={(e) => setCardForm({ ...cardForm, cvv: e.target.value })}
                        className="w-full bg-white border border-neutral-200 rounded-xl px-3 py-2 text-xs outline-none font-mono"
                      />
                    </div>
                  </div>
                </div>
              )}

              {paymentMethod === 'Apple Pay' && (
                <div className="bg-neutral-50 rounded-2xl p-6 text-center border border-neutral-100 text-xs text-neutral-500 leading-relaxed font-light">
                  <p>Apple Pay details are seamlessly validated via pre-saved wallet keys inside the iframe context.</p>
                </div>
              )}

              {paymentMethod === 'PayPal' && (
                <div className="bg-neutral-50 rounded-2xl p-6 text-center border border-neutral-100 text-xs text-neutral-500 leading-relaxed font-light">
                  <p>Redirecting to PayPal portal is bypassed. Balance validation occurs on order compilation.</p>
                </div>
              )}

              <div className="pt-4 border-t border-neutral-100 flex justify-between">
                <button
                  onClick={() => setStep(1)}
                  className="bg-neutral-50 border border-neutral-200 rounded-xl px-5 py-2.5 text-xs font-semibold hover:bg-neutral-100 cursor-pointer"
                >
                  Back
                </button>
                <button
                  onClick={() => setStep(3)}
                  className="bg-neutral-900 text-white font-semibold text-xs px-5 py-2.5 rounded-xl hover:bg-neutral-800 flex items-center gap-1 cursor-pointer select-none animate-pulse"
                >
                  Proceed to Audit <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: ORDER AUDIT / REVIEW */}
          {step === 3 && (
            <div className="space-y-6 text-left">
              <h2 className="text-xl font-extrabold text-neutral-950 tracking-tight">Compilation Audit</h2>
              
              <div className="border border-neutral-100 rounded-2xl p-4 bg-neutral-50/40 text-xs space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-neutral-900 uppercase tracking-wider text-[10px]">Shipping Destination</h3>
                    <p className="mt-1 text-neutral-600 font-medium">{activeAddress?.name}</p>
                    <p className="text-neutral-500">{activeAddress?.street}</p>
                    <p className="text-neutral-500">{activeAddress?.city}, {activeAddress?.state} {activeAddress?.postalCode}</p>
                  </div>
                  <button onClick={() => setStep(1)} className="text-[10px] font-bold uppercase text-neutral-400 hover:text-neutral-900 cursor-pointer">Edit</button>
                </div>

                <div className="border-t border-neutral-100 pt-3 flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-neutral-900 uppercase tracking-wider text-[10px]">Funding Source</h3>
                    <p className="mt-1 text-neutral-600 font-mono font-medium">{paymentMethod}</p>
                  </div>
                  <button onClick={() => setStep(2)} className="text-[10px] font-bold uppercase text-neutral-400 hover:text-neutral-900 cursor-pointer">Edit</button>
                </div>
              </div>

              {/* LIST ITEMS IN CHECKOUT LIST */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900">Drops in order</h3>
                <div className="border border-neutral-100 rounded-2xl divide-y divide-neutral-50 max-h-48 overflow-y-auto bg-white">
                  {cartItems.map((item) => (
                    <div key={item.id} className="p-3 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-3 min-w-0">
                        <img 
                          src={item.image || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80'} 
                          alt={item.name} 
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80';
                          }}
                          className="h-8 w-8 object-cover rounded-lg" 
                        />
                        <div className="truncate text-left">
                          <p className="font-bold text-neutral-900 truncate max-w-[200px]">{item.name}</p>
                          <p className="text-[9px] text-neutral-400 font-mono uppercase">Qty: {item.quantity} {item.color && `| Color: ${item.color}`}</p>
                        </div>
                      </div>
                      <span className="font-mono font-bold text-neutral-950">${item.price * item.quantity}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-neutral-100 flex justify-between">
                <button
                  onClick={() => setStep(2)}
                  className="bg-neutral-50 border border-neutral-200 rounded-xl px-5 py-2.5 text-xs font-semibold hover:bg-neutral-100 cursor-pointer"
                >
                  Back
                </button>
                <button
                  onClick={handleCompleteOrder}
                  disabled={placing}
                  className="bg-neutral-900 text-white font-bold text-xs px-6 py-3 rounded-xl hover:bg-neutral-850 shadow-lg cursor-pointer flex items-center gap-2 select-none"
                >
                  <ShieldCheck className="h-4 w-4" />
                  {placing ? 'Fusing Transaction...' : `Finalize Order – $${total}`}
                </button>
              </div>
            </div>
          )}

        </div>

        {/* RIGHT COLUMN: PRICE RE-SUMMARY (ALWAYS VISIBLE) */}
        <div className="border border-neutral-100 rounded-3xl p-6 bg-neutral-50 text-left space-y-4 shadow-sm">
          <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400">Transaction summary</h3>
          
          <div className="space-y-2.5 text-xs">
            <div className="flex justify-between text-neutral-500 py-1">
              <span>Drops Subtotal</span>
              <span className="font-mono font-medium">${subtotal}</span>
            </div>

            {discountAmount > 0 && (
              <div className="flex justify-between text-red-600 font-semibold py-1">
                <span>Applied Discount</span>
                <span className="font-mono">-${discountAmount}</span>
              </div>
            )}

            <div className="flex justify-between text-neutral-500 py-1 border-b border-neutral-100 pb-3">
              <span>Taxes (8%)</span>
              <span className="font-mono font-medium">${tax}</span>
            </div>

            <div className="flex justify-between text-neutral-500 py-1 border-b border-neutral-100 pb-3">
              <span>Estimated Shipping</span>
              <span className="font-mono font-medium">
                {shippingFee === 0 ? <strong className="text-green-600 uppercase">Free</strong> : `$${shippingFee}`}
              </span>
            </div>

            <div className="flex justify-between text-neutral-950 font-bold text-sm pt-2 font-mono">
              <span>Total Capital</span>
              <span>${total}</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
