import React, { useState } from 'react';
import { CheckCircle2, Mail, ChevronRight } from 'lucide-react';
import { useNavigation, PageName } from '../context/NavigationContext';

type InfoPageKey =
  | 'about'
  | 'contact'
  | 'customer-service'
  | 'returns'
  | 'shipping'
  | 'faqs'
  | 'privacy'
  | 'terms'
  | 'sitemap';

export default function InfoPage({ page }: { page: InfoPageKey }) {
  const { navigateTo } = useNavigation();
  const [contactSent, setContactSent] = useState(false);

  const handleContact = (e: React.FormEvent) => {
    e.preventDefault();
    setContactSent(true);
  };

  const renderContent = () => {
    switch (page) {
      case 'about':
        return {
          title: 'About NovaCart',
          subtitle: 'Thoughtfully curated goods for everyday work and living',
          body: (
            <div className="space-y-4 text-sm text-neutral-600 leading-relaxed">
              <p>
                NovaCart brings together dependable consumer electronics, tailored everyday apparel, leather carry goods, and ergonomic workspace tools under one clean storefront.
              </p>
              <p>
                We focus on clear technical specifications, transparent INR pricing with explicit GST breakdowns, and practical policies without inflated claims. Every item in our catalog is stocked with real-time inventory checks and documented manufacturer warranty details.
              </p>
            </div>
          ),
        };

      case 'contact':
        return {
          title: 'Contact Us',
          subtitle: 'Questions about an order, product specification, or invoice?',
          body: (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4 text-sm text-neutral-600">
                <p>
                  Reach our support team Monday through Saturday, 10:00 AM – 6:30 PM IST. Please include your order reference number (e.g. <span className="font-mono">NC-…</span>) for faster assistance.
                </p>
                <div className="bg-neutral-50 border border-neutral-200 rounded-2xl p-4 space-y-1 text-xs">
                  <p className="font-bold text-neutral-900 flex items-center gap-1.5">
                    <Mail className="h-4 w-4" /> Support Email
                  </p>
                  <p className="font-mono text-neutral-700">support@novacart.in</p>
                </div>
              </div>

              <div>
                {contactSent ? (
                  <div className="bg-green-50 border border-green-200 rounded-2xl p-5 flex items-start gap-2.5 text-xs text-green-800">
                    <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>
                      Your message has been noted in this session. For urgent order inquiries, please email support@novacart.in directly.
                    </span>
                  </div>
                ) : (
                  <form onSubmit={handleContact} className="space-y-3 text-xs">
                    <input
                      type="text"
                      required
                      placeholder="Your Name"
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 outline-none"
                    />
                    <input
                      type="email"
                      required
                      placeholder="Your Email"
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 outline-none"
                    />
                    <textarea
                      required
                      rows={4}
                      placeholder="How can we help?"
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-xl p-3.5 outline-none resize-none"
                    />
                    <button
                      type="submit"
                      className="bg-neutral-900 text-white rounded-xl px-5 py-2.5 font-semibold hover:bg-neutral-800 cursor-pointer"
                    >
                      Submit Inquiry
                    </button>
                  </form>
                )}
              </div>
            </div>
          ),
        };

      case 'customer-service':
        return {
          title: 'Customer Service',
          subtitle: 'Order support, tracking help, and warranty guidance',
          body: (
            <div className="space-y-4 text-sm text-neutral-600 leading-relaxed">
              <p>
                You can track active shipments, cancel pending orders, download GST invoice summaries, and submit return requests directly from your{' '}
                <button
                  type="button"
                  onClick={() => navigateTo('order-history')}
                  className="text-neutral-900 font-semibold underline cursor-pointer"
                >
                  Order History
                </button>{' '}
                page.
              </p>
              <p>
                For product defects covered under brand warranty, retain your order number and invoice file.
              </p>
            </div>
          ),
        };

      case 'returns':
        return {
          title: 'Returns & Exchanges',
          subtitle: 'Clear guidelines for returning eligible items',
          body: (
            <div className="space-y-3 text-sm text-neutral-600 leading-relaxed">
              <p>
                Unused items in original packaging with all tags and accessories intact are eligible for a return request within <strong>7 days of delivery</strong>.
              </p>
              <p>
                To initiate a return, visit <strong>Order History</strong>, expand a delivered order, enter your reason, and submit a request. Approved refunds for prepaid orders are issued to the original payment method; Cash on Delivery refunds require bank/UPI details verification during support review.
              </p>
            </div>
          ),
        };

      case 'shipping':
        return {
          title: 'Shipping Policy',
          subtitle: 'Domestic delivery timelines and fees across India',
          body: (
            <div className="space-y-3 text-sm text-neutral-600 leading-relaxed">
              <ul className="list-disc pl-5 space-y-2">
                <li><strong>Standard Shipping:</strong> Free on orders with discounted subtotal of ₹999 or more; ₹99 otherwise. Typical delivery: 3–5 business days for metro PIN codes, 5–7 days for other regions.</li>
                <li><strong>Express Shipping:</strong> Flat ₹199 per order. Typical delivery: 1–2 business days for serviceable metro PIN codes.</li>
                <li><strong>Cash on Delivery (COD):</strong> Available on serviceable PIN codes. Final eligibility is verified during checkout.</li>
              </ul>
            </div>
          ),
        };

      case 'faqs':
        return {
          title: 'Frequently Asked Questions',
          subtitle: 'Quick answers about pricing, payments, and orders',
          body: (
            <div className="space-y-4">
              {[
                {
                  q: 'Are prices displayed in INR and is GST included?',
                  a: 'All catalog prices are displayed in Indian Rupees (₹). Applicable 18% GST and shipping charges are itemized clearly in your cart and checkout summary before you place an order.',
                },
                {
                  q: 'Which payment methods are supported?',
                  a: 'Cash on Delivery (COD) is available immediately. UPI, Debit/Credit Card, and Net Banking are wired for Razorpay integration and activate once merchant gateway credentials are configured in Supabase secrets.',
                },
                {
                  q: 'Can I cancel an order after placing it?',
                  a: 'Yes. Pending, confirmed, or processing orders can be cancelled from Order History before shipment, and inventory is restored automatically.',
                },
                {
                  q: 'Are my addresses and orders private?',
                  a: 'Yes. Database access is governed by PostgreSQL Row Level Security (RLS), restricting personal profiles, carts, addresses, and orders strictly to the owning authenticated account.',
                },
              ].map((item) => (
                <div key={item.q} className="bg-neutral-50 border border-neutral-150 rounded-2xl p-5 space-y-1.5">
                  <h2 className="text-sm font-bold text-neutral-900">{item.q}</h2>
                  <p className="text-xs text-neutral-600 leading-relaxed">{item.a}</p>
                </div>
              ))}
            </div>
          ),
        };

      case 'privacy':
        return {
          title: 'Privacy Policy',
          subtitle: 'How NovaCart stores and protects your information',
          body: (
            <div className="space-y-3 text-sm text-neutral-600 leading-relaxed">
              <p>
                We collect only the account, contact, address, and order details necessary to operate your shopping cart, process deliveries, and display order history.
              </p>
              <p>
                Authentication is handled by Supabase Auth, and access to personal records is restricted by PostgreSQL Row Level Security policies. We do not store raw payment card numbers or CVV values in our database.
              </p>
            </div>
          ),
        };

      case 'terms':
        return {
          title: 'Terms of Service',
          subtitle: 'Guidelines for using the NovaCart storefront',
          body: (
            <div className="space-y-3 text-sm text-neutral-600 leading-relaxed">
              <p>
                Product availability, prices, discounts, and stock quantities are verified server-side when placing an order. If an item goes out of stock prior to confirmation, checkout will notify you without charging your account.
              </p>
              <p>
                Online payment integrations operate exclusively through configured, verified payment gateways with server-side signature validation.
              </p>
            </div>
          ),
        };

      case 'sitemap':
        return {
          title: 'Sitemap',
          subtitle: 'Navigate every section of NovaCart',
          body: (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs">
              {[
                {
                  heading: 'Shopping',
                  links: [
                    { label: 'Home', page: 'home' as PageName },
                    { label: 'Shop All Products', page: 'products' as PageName },
                    { label: 'Categories', page: 'categories' as PageName },
                    { label: 'Shopping Cart', page: 'cart' as PageName },
                    { label: 'Wishlist', page: 'wishlist' as PageName },
                  ],
                },
                {
                  heading: 'Account',
                  links: [
                    { label: 'Sign In', page: 'login' as PageName },
                    { label: 'Create Account', page: 'signup' as PageName },
                    { label: 'My Profile', page: 'profile' as PageName },
                    { label: 'Order History', page: 'order-history' as PageName },
                    { label: 'Settings', page: 'settings' as PageName },
                  ],
                },
                {
                  heading: 'Information',
                  links: [
                    { label: 'About NovaCart', page: 'about' as PageName },
                    { label: 'Contact Us', page: 'contact' as PageName },
                    { label: 'Customer Service', page: 'customer-service' as PageName },
                    { label: 'Returns & Exchanges', page: 'returns' as PageName },
                    { label: 'Shipping Policy', page: 'shipping' as PageName },
                    { label: 'FAQs', page: 'faqs' as PageName },
                    { label: 'Privacy Policy', page: 'privacy' as PageName },
                    { label: 'Terms of Service', page: 'terms' as PageName },
                  ],
                },
              ].map((section) => (
                <div key={section.heading} className="space-y-3">
                  <h2 className="font-bold uppercase tracking-wider text-neutral-900">{section.heading}</h2>
                  <ul className="space-y-2">
                    {section.links.map((l) => (
                      <li key={l.label}>
                        <button
                          type="button"
                          onClick={() => navigateTo(l.page)}
                          className="text-neutral-600 hover:text-neutral-950 hover:underline cursor-pointer"
                        >
                          {l.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ),
        };
    }
  };

  const content = renderContent();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 min-h-[70vh] font-sans text-left">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-mono uppercase text-neutral-500 mb-6">
        <button type="button" onClick={() => navigateTo('home')} className="hover:text-neutral-900 cursor-pointer">
          Home
        </button>
        <ChevronRight className="h-3 w-3" />
        <span className="text-neutral-900">{content.title}</span>
      </nav>

      <div className="border-b border-neutral-100 pb-6 mb-8 space-y-2">
        <h1 className="text-3xl font-extrabold text-neutral-900 tracking-tight">{content.title}</h1>
        <p className="text-sm text-neutral-500 font-light">{content.subtitle}</p>
      </div>

      {content.body}
    </div>
  );
}
