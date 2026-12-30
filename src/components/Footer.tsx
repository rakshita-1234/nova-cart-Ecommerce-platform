import React, { useState } from 'react';
import { Mail, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useNavigation, PageName } from '../context/NavigationContext';

export default function Footer() {
  const { navigateTo } = useNavigation();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim() && email.includes('@')) {
      setSubscribed(true);
      setEmail('');
    }
  };

  const footerGroups: {
    title: string;
    links: { label: string; page: PageName; slug?: string }[];
  }[] = [
    {
      title: 'Shop',
      links: [
        { label: 'Shop All', page: 'products' },
        { label: 'Electronics', page: 'products', slug: 'electronics' },
        { label: 'Apparel', page: 'products', slug: 'apparel' },
        { label: 'Accessories', page: 'products', slug: 'accessories' },
        { label: 'Office & Living', page: 'products', slug: 'office-living' },
      ],
    },
    {
      title: 'Company',
      links: [
        { label: 'About NovaCart', page: 'about' },
        { label: 'Contact Us', page: 'contact' },
        { label: 'My Profile', page: 'profile' },
        { label: 'Order History', page: 'order-history' },
        { label: 'Wishlist', page: 'wishlist' },
      ],
    },
    {
      title: 'Support',
      links: [
        { label: 'Customer Service', page: 'customer-service' },
        { label: 'Returns & Exchanges', page: 'returns' },
        { label: 'Shipping Policy', page: 'shipping' },
        { label: 'FAQs', page: 'faqs' },
      ],
    },
  ];

  return (
    <footer className="bg-neutral-900 text-neutral-400 font-sans border-t border-neutral-800">
      {/* NEWSLETTER */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-b border-neutral-800">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
          <div className="text-left space-y-2 max-w-md">
            <h3 className="text-lg font-bold text-white tracking-tight">Stay updated</h3>
            <p className="text-xs text-neutral-400 font-light">
              Receive announcements on new arrivals, seasonal collections, and store updates.
            </p>
          </div>

          <div className="w-full max-w-md">
            {subscribed ? (
              <div className="flex items-center gap-2 text-green-400 bg-green-950/40 border border-green-900 px-4 py-3 rounded-2xl text-xs font-semibold">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                Thanks for subscribing to NovaCart updates.
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <div className="relative flex-1">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-500" />
                  <input
                    type="email"
                    required
                    aria-label="Email address for newsletter"
                    placeholder="Enter your email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-2xl pl-10 pr-4 py-3 text-xs text-neutral-100 outline-none focus:border-neutral-600 transition"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-white hover:bg-neutral-200 text-neutral-950 rounded-2xl px-5 py-3 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer shrink-0"
                >
                  Join <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* LINKS */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-2 md:grid-cols-4 gap-10">
        <div className="col-span-2 md:col-span-1 text-left space-y-4">
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="text-lg font-bold tracking-tight text-white flex items-center gap-2 cursor-pointer"
          >
            <span className="h-6 w-6 rounded-md bg-white text-black flex items-center justify-center font-mono text-xs">
              N
            </span>
            NovaCart
          </button>
          <p className="text-xs text-neutral-400 font-light leading-relaxed">
            Curated electronics, everyday apparel, leather accessories, and ergonomic office gear delivered across India with clear INR pricing.
          </p>
        </div>

        {footerGroups.map((group) => (
          <div key={group.title} className="text-left space-y-4">
            <h4 className="text-xs font-bold uppercase text-white tracking-widest">{group.title}</h4>
            <ul className="space-y-2.5 text-xs">
              {group.links.map((link) => (
                <li key={link.label}>
                  <button
                    type="button"
                    onClick={() => {
                      if (link.slug) {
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

      {/* COPYRIGHT & POLICIES */}
      <div className="bg-neutral-950 py-7 text-xs font-mono tracking-tight text-neutral-500 border-t border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p>&copy; {new Date().getFullYear()} NovaCart Commerce Pvt. Ltd. All rights reserved.</p>
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2">
            <button
              type="button"
              onClick={() => navigateTo('privacy')}
              className="hover:text-neutral-300 transition cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => navigateTo('terms')}
              className="hover:text-neutral-300 transition cursor-pointer"
            >
              Terms of Service
            </button>
            <button
              type="button"
              onClick={() => navigateTo('sitemap')}
              className="hover:text-neutral-300 transition cursor-pointer"
            >
              Sitemap
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
