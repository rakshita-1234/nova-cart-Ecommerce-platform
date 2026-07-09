import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  ShoppingBag, ChevronDown, ChevronUp, Calendar, AlertCircle, Clock, Truck, CheckCircle2, ShieldAlert
} from 'lucide-react';
import { api } from '../lib/api';
import { productService } from '../services/product.service';
import { useAuth } from '../context/AuthContext';
import { Order } from '../types';
import { useNavigation } from '../context/NavigationContext';

export default function OrderHistory() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const { navigateTo } = useNavigation();

  useEffect(() => {
    async function loadOrders() {
      try {
        const list = await productService.getOrders(user?.id);
        setOrders(list);
      } catch (err) {
        console.error('Failed to load order history', err);
      } finally {
        setLoading(false);
      }
    }
    loadOrders();
  }, [user]);

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'delivered':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-green-50 text-green-700 border border-green-150 uppercase tracking-wider font-sans">
            <CheckCircle2 className="h-3 w-3" /> Delivered
          </span>
        );
      case 'shipped':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-150 uppercase tracking-wider font-sans">
            <Truck className="h-3 w-3" /> Shipped
          </span>
        );
      case 'processing':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-yellow-50 text-yellow-700 border border-yellow-150 uppercase tracking-wider font-sans">
            <Clock className="h-3 w-3 animate-spin" /> Processing
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-neutral-100 text-neutral-600 border border-neutral-150 uppercase tracking-wider font-sans">
            <Clock className="h-3 w-3" /> Pending Review
          </span>
        );
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 min-h-screen font-sans">
      
      {/* HEADER SECTION */}
      <div className="text-left border-b border-neutral-100 pb-6 mb-10">
        <h1 className="text-3xl font-extrabold text-neutral-900 tracking-tight">Order History</h1>
        <p className="text-xs text-neutral-400 font-light mt-1 font-mono uppercase">
          Track fulfillment status and check invoice reference tokens
        </p>
      </div>

      {loading ? (
        <div className="space-y-4 text-left">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="h-24 bg-neutral-50 border border-neutral-100 animate-pulse rounded-2xl" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-neutral-50 border border-neutral-100 rounded-3xl py-16 px-4 text-center max-w-md mx-auto space-y-4">
          <div className="bg-white/80 p-3.5 rounded-full border border-neutral-150 w-fit mx-auto">
            <ShoppingBag className="h-6 w-6 text-neutral-400" />
          </div>
          <p className="text-sm text-neutral-500 font-light">No transaction records currently registered on your profile.</p>
          <button 
            onClick={() => navigateTo('products')} 
            className="bg-neutral-900 text-white rounded-xl py-2.5 px-6 text-xs font-semibold hover:bg-neutral-800 cursor-pointer transition"
          >
            Go Shop
          </button>
        </div>
      ) : (
        <div className="space-y-4 text-left">
          {orders.map((o) => {
            const isExpanded = expandedId === o.id;
            return (
              <div 
                key={o.id} 
                className="border border-neutral-100 rounded-2xl overflow-hidden bg-white shadow-sm hover:border-neutral-200 transition"
              >
                
                {/* SUMMARY PANEL */}
                <div 
                  onClick={() => toggleExpand(o.id)}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 cursor-pointer hover:bg-neutral-50/50 transition select-none"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-sm font-bold text-neutral-900">{o.id}</span>
                      {getStatusBadge(o.orderStatus)}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-neutral-400 font-mono">
                      <Calendar className="h-3.5 w-3.5 text-neutral-400" />
                      <span>{new Date(o.createdAt).toLocaleDateString()}</span>
                      <span>•</span>
                      <span>{o.items.reduce((sum, i) => sum + i.quantity, 0)} Items</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                    <span className="font-mono font-bold text-sm sm:text-base text-neutral-950">${o.totalAmount}</span>
                    <button className="p-1.5 rounded-full hover:bg-neutral-150 transition cursor-pointer">
                      {isExpanded ? <ChevronUp className="h-4 w-4 text-neutral-500" /> : <ChevronDown className="h-4 w-4 text-neutral-500" />}
                    </button>
                  </div>
                </div>

                {/* DETAILS EXPANDED AREA */}
                {isExpanded && (
                  <div className="p-5 border-t border-neutral-50 bg-neutral-50/20 text-xs text-neutral-600 space-y-6">
                    
                    {/* ITEMS LIST */}
                    <div className="space-y-3">
                      <h4 className="font-bold uppercase tracking-wider text-[10px] text-neutral-400">Order Items</h4>
                      <div className="border border-neutral-100 rounded-xl divide-y divide-neutral-50 bg-white overflow-hidden">
                        {o.items.map((item, idx) => (
                          <div key={idx} className="p-3 flex items-center justify-between">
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
                            <span className="font-mono font-semibold text-neutral-900">${item.price * item.quantity}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                      {/* SHIP DEST */}
                      <div className="space-y-1">
                        <h4 className="font-bold uppercase tracking-wider text-[10px] text-neutral-400">Ship Destination</h4>
                        <p className="font-bold text-neutral-800 mt-1">{o.shippingAddress?.name}</p>
                        <p>{o.shippingAddress?.street}</p>
                        <p>{o.shippingAddress?.city}, {o.shippingAddress?.state} {o.shippingAddress?.postalCode}</p>
                        <p className="font-mono text-[10px] text-neutral-400 mt-2">{o.shippingAddress?.phone}</p>
                      </div>

                      {/* PAYMENT SUMMARY */}
                      <div className="space-y-2 text-right">
                        <h4 className="font-bold uppercase tracking-wider text-[10px] text-neutral-400 text-right">Fractions Audit</h4>
                        <div className="space-y-1.5 pt-1">
                          <div className="flex justify-between text-[11px]">
                            <span>Items Subtotal</span>
                            <span className="font-mono font-medium">${o.subtotal}</span>
                          </div>
                          {o.discountAmount > 0 && (
                            <div className="flex justify-between text-red-600 font-semibold text-[11px]">
                              <span>Discount</span>
                              <span className="font-mono">-${o.discountAmount}</span>
                            </div>
                          )}
                          <div className="flex justify-between text-[11px]">
                            <span>Taxes (8%)</span>
                            <span className="font-mono font-medium">${o.tax}</span>
                          </div>
                          <div className="flex justify-between text-[11px]">
                            <span>Shipping Fees</span>
                            <span className="font-mono font-medium">
                              {o.shippingFee === 0 ? 'FREE' : `$${o.shippingFee}`}
                            </span>
                          </div>
                          <div className="flex justify-between font-bold text-neutral-950 text-sm pt-2 border-t border-neutral-100">
                            <span>Order Total</span>
                            <span className="font-mono">${o.totalAmount}</span>
                          </div>
                        </div>
                      </div>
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
