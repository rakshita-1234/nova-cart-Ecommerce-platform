import React, { useState } from 'react';
import { Mail, KeyRound, LogIn, AlertCircle, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigation } from '../context/NavigationContext';

export default function Login() {
  const { login } = useAuth();
  const { navigateTo, redirectAfterLogin } = useNavigation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return;

    setLoading(true);
    setError(null);

    try {
      await login(email.trim(), password);
      if (redirectAfterLogin) {
        navigateTo(redirectAfterLogin);
      } else {
        navigateTo('home');
      }
    } catch (err: any) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 min-h-[80vh] flex flex-col justify-center font-sans text-neutral-800">
      <div className="bg-white border border-neutral-150 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm text-left">
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold text-neutral-900 tracking-tight">Sign In</h1>
          <p className="text-xs text-neutral-500 font-light">
            Sign in with your NovaCart account to manage orders, addresses, and wishlist.
          </p>
        </div>

        {error && (
          <div className="flex items-start gap-2 text-red-700 bg-red-50 border border-red-200 p-3 rounded-xl text-xs font-medium">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" /> <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label htmlFor="login-email" className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest block">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl pl-10 pr-4 py-2.5 text-xs outline-none focus:border-neutral-400 transition text-neutral-800"
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <label htmlFor="login-password" className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest block">
                Password
              </label>
              <button
                type="button"
                onClick={() => navigateTo('forgot-password')}
                className="text-[11px] font-semibold text-neutral-500 hover:text-neutral-900 cursor-pointer"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
              <input
                id="login-password"
                type="password"
                required
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl pl-10 pr-4 py-2.5 text-xs outline-none focus:border-neutral-400 transition text-neutral-800"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-neutral-900 hover:bg-neutral-800 disabled:opacity-50 text-white rounded-xl py-3 text-xs font-semibold transition cursor-pointer flex items-center justify-center gap-1.5"
          >
            <LogIn className="h-3.5 w-3.5" />
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="border-t border-neutral-100 pt-4 text-center">
          <p className="text-xs text-neutral-500">
            New to NovaCart?{' '}
            <button
              type="button"
              onClick={() => navigateTo('signup')}
              className="text-neutral-900 font-semibold hover:underline cursor-pointer"
            >
              Create Account <ArrowRight className="inline h-3.5 w-3.5 ml-0.5" />
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
