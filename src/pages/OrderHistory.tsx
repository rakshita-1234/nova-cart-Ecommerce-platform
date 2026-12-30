import { useState, useEffect, useCallback } from 'react';
import {
  ShoppingBag,
  ChevronDown,
  ChevronUp,
  Calendar,
  Clock,
  Truck,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Download,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import { productService } from '../services/product.service';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useNavigation } from '../context/NavigationContext';
import { useToast } from '../context/ToastContext';
import {
  FALLBACK_IMAGE,
  formatINR,
  formatPaymentMethodLabel,
  formatPaymentStatusLabel,
} from '../lib/format';
import { Order } from '../types';

function downloadInvoice(order: Order) {
  const lines = [
    'NOVACART COMMERCE PVT. LTD. — ORDER INVOICE',
    '==========================================',
    `Order Number : ${order.orderNumber}`,
    `Order Date   : ${new Date(order.createdAt).toLocaleString('en-IN')}`,
    `Customer     : ${order.userName} (${order.userEmail})`,
    `Payment      : ${formatPaymentMethodLabel(order.paymentMethod)} [${formatPaymentStatusLabel(order.paymentStatus)}]`,
    `Order Status : ${order.orderStatus.toUpperCase()}`,
    '',
    'SHIPPING ADDRESS',
    `${order.shippingAddress?.name}`,
    `${order.shippingAddress?.street}`,
    `${order.shippingAddress?.city}, ${order.shippingAddress?.state} - ${order.shippingAddress?.postalCode}`,
    `${order.shippingAddress?.country || 'India'} | ${order.shippingAddress?.phone || ''}`,
    '',
    'ITEMS',
    ...order.items.map(
      (i) =>
        `- ${i.name} (${i.quantity} x ${formatINR(i.price)}) = ${formatINR(i.price * i.quantity)}${
          i.color ? ` [${i.color}]` : ''
        }${i.size ? ` [${i.size}]` : ''}`
    ),
    '',
    `Subtotal     : ${formatINR(order.subtotal)}`,
    `Discount     : -${formatINR(order.discountAmount)}`,
    `GST (18%)    : ${formatINR(order.tax)}`,
    `Shipping     : ${order.shippingFee === 0 ? 'FREE' : formatINR(order.shippingFee)}`,
    `Grand Total  : ${formatINR(order.totalAmount)}`,
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `NovaCart-Invoice-${order.orderNumber}.txt`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function OrderHistory() {
  const { user, loading: authLoading } = useAuth();
  const { addToCart } = useCart();
  const { navigateTo } = useNavigation();
  const { showToast } = useToast();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [returnReasonMap, setReturnReasonMap] = useState<Record<string, string>>({});

  const loadOrders = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const list = await productService.getOrders(user.id);
      setOrders(list);
    } catch (err: any) {
      setError(err.message || 'Failed to load orders.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading) loadOrders();
  }, [authLoading, loadOrders]);

  if (authLoading) {
    return <div className="py-24 text-center text-sm text-neutral-500">Checking session...</div>;
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="text-2xl font-extrabold text-neutral-900">Sign in to view orders</h1>
        <p className="text-sm text-neutral-500">Track delivery status, download invoices, and manage returns.</p>
        <button
          type="button"
          onClick={() => navigateTo('login', { next: 'order-history' })}
          className="bg-neutral-900 text-white rounded-xl px-6 py-3 text-xs font-semibold hover:bg-neutral-800 cursor-pointer"
        >
          Sign In
        </button>
      </div>
    );
  }

  const handleCancel = async (order: Order) => {
    if (!window.confirm(`Cancel order ${order.orderNumber}? Stock will be restored automatically.`)) return;
    setBusyId(order.id);
    try {
      await productService.cancelOrder(order.id, 'Cancelled by customer');
      showToast(`Order ${order.orderNumber} cancelled.`, 'success');
      await loadOrders();
    } catch (err: any) {
      showToast(err.message || 'Could not cancel order.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleRequestReturn = async (order: Order) => {
    const reason = (returnReasonMap[order.id] || '').trim();
    if (!reason) {
      showToast('Please enter a brief reason for your return request.', 'error');
      return;
    }
    setBusyId(order.id);
    try {
      await productService.requestOrderReturn(order.id, reason);
      showToast('Return request submitted.', 'success');
      await loadOrders();
    } catch (err: any) {
      showToast(err.message || 'Could not request return.', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleReorder = async (order: Order) => {
    let added = 0;
    for (const item of order.items) {
      if (!item.productId) continue;
      const prod = await productService.getProductById(item.productId);
      if (prod && prod.stock > 0) {
        await addToCart(prod, Math.min(item.quantity, prod.stock), item.color, item.size);
        added++;
      }
    }
    if (added > 0) {
      navigateTo('cart');
    } else {
      showToast('None of the items in this order are currently in stock.', 'info');
    }
  };

  const getStatusBadge = (status: Order['orderStatus']) => {
    const map: Record<string, { label: string; cls: string; icon: any }> = {
      delivered: { label: 'Delivered', cls: 'bg-green-50 text-green-700 border-green-200', icon: CheckCircle2 },
      shipped: { label: 'Shipped', cls: 'bg-blue-50 text-blue-700 border-blue-200', icon: Truck },
      processing: { label: 'Processing', cls: 'bg-amber-50 text-amber-800 border-amber-200', icon: Clock },
      confirmed: { label: 'Confirmed', cls: 'bg-neutral-100 text-neutral-800 border-neutral-200', icon: CheckCircle2 },
      cancelled: { label: 'Cancelled', cls: 'bg-red-50 text-red-700 border-red-200', icon: XCircle },
      pending: { label: 'Pending', cls: 'bg-neutral-100 text-neutral-600 border-neutral-200', icon: Clock },
    };
    const cfg = map[status] || map.pending;
    const Icon = cfg.icon;
    return (
      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wider ${cfg.cls}`}>
        <Icon className="h-3 w-3" /> {cfg.label}
      </span>
    );
  };

  const trackingSteps = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 min-h-screen font-sans">
      <div className="text-left border-b border-neutral-100 pb-6 mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-neutral-900 tracking-tight">Order History</h1>
          <p className="text-xs text-neutral-500 font-light mt-1 font-mono uppercase">
            Track deliveries, manage returns, and download GST invoices
          </p>
        </div>
        <button
          type="button"
          onClick={loadOrders}
          className="inline-flex items-center gap-1.5 text-xs font-semibold border border-neutral-200 rounded-xl px-3.5 py-2 hover:bg-neutral-50 cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Refresh
        </button>
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="h-24 bg-neutral-100 animate-pulse rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <div className="bg-neutral-50 border border-neutral-200 rounded-3xl p-10 text-center space-y-4">
          <AlertCircle className="h-7 w-7 text-amber-600 mx-auto" />
          <p className="text-xs text-neutral-600">{error}</p>
          <button
            type="button"
            onClick={loadOrders}
            className="bg-neutral-900 text-white rounded-xl px-5 py-2 text-xs font-semibold cursor-pointer"
          >
            Retry
          </button>
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-neutral-50 border border-neutral-100 rounded-3xl py-16 px-4 text-center max-w-md mx-auto space-y-4">
          <div className="bg-white p-3.5 rounded-full border border-neutral-200 w-fit mx-auto">
            <ShoppingBag className="h-6 w-6 text-neutral-400" />
          </div>
          <p className="text-sm text-neutral-500 font-light">You haven&apos;t placed any orders yet.</p>
          <button
            type="button"
            onClick={() => navigateTo('products')}
            className="bg-neutral-900 text-white rounded-xl py-2.5 px-6 text-xs font-semibold hover:bg-neutral-800 cursor-pointer"
          >
            Start Shopping
          </button>
        </div>
      ) : (
        <div className="space-y-4 text-left">
          {orders.map((o) => {
            const isExpanded = expandedId === o.id;
            const currentStepIdx = trackingSteps.indexOf(o.orderStatus);
            const canCancel = ['pending', 'confirmed', 'processing'].includes(o.orderStatus);
            const canReturn = o.orderStatus === 'delivered' && (!o.returnStatus || o.returnStatus === 'none');

            return (
              <div
                key={o.id}
                className="border border-neutral-150 rounded-2xl overflow-hidden bg-white shadow-sm hover:border-neutral-300 transition"
              >
                <div
                  onClick={() => setExpandedId(isExpanded ? null : o.id)}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 cursor-pointer hover:bg-neutral-50/60 transition"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-sm font-bold text-neutral-900">{o.orderNumber}</span>
                      {getStatusBadge(o.orderStatus)}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-neutral-500 font-mono">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {new Date(o.createdAt).toLocaleDateString('en-IN')}
                      </span>
                      <span>•</span>
                      <span>{o.items.reduce((s, i) => s + i.quantity, 0)} items</span>
                      <span>•</span>
                      <span className="font-sans text-[11px]">{formatPaymentStatusLabel(o.paymentStatus)}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                    <span className="font-mono font-bold text-base text-neutral-950">{formatINR(o.totalAmount)}</span>
                    {isExpanded ? (
                      <ChevronUp className="h-4 w-4 text-neutral-500" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-neutral-500" />
                    )}
                  </div>
                </div>

                {isExpanded && (
                  <div className="p-5 border-t border-neutral-100 bg-neutral-50/40 text-xs text-neutral-600 space-y-6">
                    {/* ORDER TRACKING TIMELINE */}
                    {o.orderStatus !== 'cancelled' && (
                      <div className="space-y-2">
                        <h3 className="font-bold uppercase tracking-wider text-[10px] text-neutral-400">
                          Order Progress
                        </h3>
                        <div className="grid grid-cols-5 gap-1 pt-1">
                          {trackingSteps.map((st, idx) => (
                            <div key={st} className="flex flex-col items-center gap-1">
                              <div
                                className={`h-2 w-full rounded-full ${
                                  idx <= currentStepIdx ? 'bg-neutral-900' : 'bg-neutral-200'
                                }`}
                              />
                              <span className="text-[9px] uppercase font-mono text-neutral-500 truncate max-w-full">
                                {st}
                              </span>
                            </div>
                          ))}
                        </div>
                        {o.trackingNumber && (
                          <p className="text-[11px] text-neutral-600 font-mono">
                            Tracking ID: <strong>{o.trackingNumber}</strong>
                          </p>
                        )}
                      </div>
                    )}

                    {/* ITEMS */}
                    <div className="space-y-2.5">
                      <h3 className="font-bold uppercase tracking-wider text-[10px] text-neutral-400">
                        Items
                      </h3>
                      <div className="border border-neutral-150 rounded-xl divide-y divide-neutral-100 bg-white overflow-hidden">
                        {o.items.map((item, idx) => (
                          <div key={idx} className="p-3 flex items-center justify-between gap-3">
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
                            <span className="font-mono font-semibold text-neutral-900 shrink-0">
                              {formatINR(item.price * item.quantity)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* ADDRESS & BILLING */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-1">
                        <h3 className="font-bold uppercase tracking-wider text-[10px] text-neutral-400">
                          Delivery Address
                        </h3>
                        <p className="font-bold text-neutral-900">{o.shippingAddress?.name}</p>
                        <p>{o.shippingAddress?.street}</p>
                        <p>
                          {o.shippingAddress?.city}, {o.shippingAddress?.state} — {o.shippingAddress?.postalCode}
                        </p>
                        <p className="font-mono text-[11px] text-neutral-500 pt-1">
                          {formatPaymentMethodLabel(o.paymentMethod)}
                        </p>
                        {o.estimatedDelivery && (
                          <p className="text-[11px] text-neutral-500">
                            Est. delivery: {new Date(o.estimatedDelivery).toLocaleDateString('en-IN')}
                          </p>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <h3 className="font-bold uppercase tracking-wider text-[10px] text-neutral-400 md:text-right">
                          Price Breakdown
                        </h3>
                        <div className="flex justify-between">
                          <span>Subtotal</span>
                          <span className="font-mono">{formatINR(o.subtotal)}</span>
                        </div>
                        {o.discountAmount > 0 && (
                          <div className="flex justify-between text-green-700 font-semibold">
                            <span>Discount {o.couponCode ? `(${o.couponCode})` : ''}</span>
                            <span className="font-mono">-{formatINR(o.discountAmount)}</span>
                          </div>
                        )}
                        <div className="flex justify-between">
                          <span>GST (18%)</span>
                          <span className="font-mono">{formatINR(o.tax)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Shipping</span>
                          <span className="font-mono">
                            {o.shippingFee === 0 ? 'FREE' : formatINR(o.shippingFee)}
                          </span>
                        </div>
                        <div className="flex justify-between font-bold text-neutral-950 text-sm pt-2 border-t border-neutral-200">
                          <span>Total Paid / Payable</span>
                          <span className="font-mono">{formatINR(o.totalAmount)}</span>
                        </div>
                      </div>
                    </div>

                    {/* RETURN STATUS */}
                    {o.returnStatus && o.returnStatus !== 'none' && (
                      <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-amber-900 text-xs">
                        <strong>Return Status:</strong> {o.returnStatus.toUpperCase()}
                        {o.refundStatus && o.refundStatus !== 'none' && (
                          <> · <strong>Refund:</strong> {o.refundStatus.toUpperCase()}</>
                        )}
                        {o.returnReason && <p className="mt-1">Reason: {o.returnReason}</p>}
                      </div>
                    )}

                    {/* RETURN REQUEST FORM */}
                    {canReturn && (
                      <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-neutral-200">
                        <input
                          type="text"
                          placeholder="Reason for return (e.g. size mismatch, damaged box)"
                          value={returnReasonMap[o.id] || ''}
                          onChange={(e) =>
                            setReturnReasonMap((prev) => ({ ...prev, [o.id]: e.target.value }))
                          }
                          className="flex-1 bg-white border border-neutral-200 rounded-xl px-3 py-2 text-xs outline-none"
                        />
                        <button
                          type="button"
                          disabled={busyId === o.id}
                          onClick={() => handleRequestReturn(o)}
                          className="bg-white border border-neutral-300 text-neutral-800 rounded-xl px-4 py-2 text-xs font-semibold hover:bg-neutral-100 cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <RotateCcw className="h-3.5 w-3.5" /> Request Return
                        </button>
                      </div>
                    )}

                    {/* ACTIONS */}
                    <div className="flex flex-wrap gap-2.5 pt-2 border-t border-neutral-200">
                      <button
                        type="button"
                        onClick={() => downloadInvoice(o)}
                        className="bg-white border border-neutral-200 text-neutral-800 px-3.5 py-2 rounded-xl text-xs font-semibold hover:bg-neutral-100 cursor-pointer inline-flex items-center gap-1.5"
                      >
                        <Download className="h-3.5 w-3.5" /> Download Invoice
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReorder(o)}
                        className="bg-neutral-900 text-white px-3.5 py-2 rounded-xl text-xs font-semibold hover:bg-neutral-800 cursor-pointer inline-flex items-center gap-1.5"
                      >
                        <ShoppingBag className="h-3.5 w-3.5" /> Reorder
                      </button>
                      {canCancel && (
                        <button
                          type="button"
                          disabled={busyId === o.id}
                          onClick={() => handleCancel(o)}
                          className="bg-red-50 border border-red-200 text-red-700 px-3.5 py-2 rounded-xl text-xs font-semibold hover:bg-red-100 cursor-pointer inline-flex items-center gap-1.5"
                        >
                          <XCircle className="h-3.5 w-3.5" /> Cancel Order
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
