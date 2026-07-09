import React, { useState } from 'react';
import { Mail, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useNavigation } from '../context/NavigationContext';

export default function Footer() {
  const { navigateTo } = useNavigation();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail('');
    }
  };

  const footerLinks = [
    {
      title: "Products",
      links: [
        { label: "Shop All", page: "products" as const },
        { label: "Electronics", page: "products" as const, slug: "electronics" },
        { label: "Apparel Capsule", page: "products" as const, slug: "apparel" },
        { label: "Accessories", page: "products" as const, slug: "accessories" },
      ],
    },
    {
      title: "Account",
      links: [
        { label: "My Profile", page: "profile" as const },
        { label: "Order History", page: "order-history" as const },
        { label: "Settings", page: "settings" as const },
        { label: "Wishlist Collection", page: "wishlist" as const },
      ],
    },
    {
      title: "Support",
      links: [
        { label: "Customer Service", page: "home" as const },
        { label: "Returns & Exchanges", page: "home" as const },
        { label: "Shipping Policy", page: "home" as const },
        { label: "FAQs", page: "home" as const },
      ],
    },
  ];

  return (
    <footer className="bg-neutral-900 text-neutral-400 font-sans border-t border-neutral-800">
      {/* NEWSLETTER ROW */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-b border-neutral-800">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
          <div className="text-left space-y-2 max-w-md">
            <h3 className="text-lg font-bold text-white tracking-tight">Stay inside the loop</h3>
            <p className="text-xs text-neutral-400 font-light">
              Subscribe to recieve early announcements, active stock notifications, and premium winter drops.
            </p>
          </div>

          <div className="w-full max-w-md">
            {subscribed ? (
              <div className="flex items-center gap-2 text-green-400 bg-green-950/40 border border-green-900 px-4 py-3 rounded-2xl text-xs font-semibold">
                <CheckCircle2 className="h-4 w-4" />
                Thank you! You have been successfully registered for NovaCart updates.
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <div className="relative flex-1">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-500" />
                  <input
                    type="email"
                    required
                    placeholder="Enter your email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-850 rounded-2xl pl-10 pr-4 py-3 text-xs text-neutral-100 outline-none focus:border-neutral-700 transition"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-white hover:bg-neutral-200 text-neutral-950 rounded-2xl px-5 py-3 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer select-none"
                >
                  Join <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* CORE LINKS */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-2 md:grid-cols-4 gap-10">
        {/* BRAND STATEMENT */}
        <div className="col-span-2 md:col-span-1 text-left space-y-4">
          <span className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
            <span className="h-6 w-6 rounded-md bg-white text-black flex items-center justify-center font-mono text-xs">N</span>
            NovaCart
          </span>
          <p className="text-xs text-neutral-450 font-light leading-relaxed">
            Uncompromising utility. Unparalleled aesthetics. NovaCart delivers a premium, cohesive product platform designed to elevate the modern professional lifestyle.
          </p>
        </div>

        {/* LINK CATEGORIES */}
        {footerLinks.map((cat) => (
          <div key={cat.title} className="text-left space-y-4">
            <h4 className="text-xs font-bold uppercase text-white tracking-widest">{cat.title}</h4>
            <ul className="space-y-2.5 text-xs">
              {cat.links.map((link) => (
                <li key={link.label}>
                  <button
                    onClick={() => {
                      if ('slug' in link) {
                        navigateTo(link.page, { categorySlug: link.slug });
                      } else {
                        navigateTo(link.page);
                      }
                    }}
                    className="hover:text-white transition cursor-pointer text-left font-light"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* COPYRIGHT & COMPLIANCE */}
      <div className="bg-neutral-950/80 py-8 text-xs font-mono tracking-tight text-neutral-500 border-t border-neutral-850">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p>&copy; 2026 NovaCart Inc. Crafted for CodeAlpha Full Stack Internship.</p>
          <div className="flex space-x-6">
            <span className="hover:text-neutral-400 transition cursor-pointer">Privacy Policy</span>
            <span className="hover:text-neutral-400 transition cursor-pointer">Terms of Service</span>
            <span className="hover:text-neutral-400 transition cursor-pointer">Sitemap</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
