import React, { useState } from 'react';
import { Mail, ArrowLeft, Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigation } from '../context/NavigationContext';

export default function ForgotPassword() {
  const { requestPasswordReset } = useAuth();
  const { navigateTo } = useNavigation();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    setError(null);
    try {
      await requestPasswordReset(email.trim());
      setSuccess(true);
    } catch (err: any) {
      setError(err.message || 'Could not send reset email.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 min-h-[80vh] flex flex-col justify-center font-sans text-neutral-800">
      <div className="bg-white border border-neutral-150 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm text-left">
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold text-neutral-900 tracking-tight">Reset Password</h1>
          <p className="text-xs text-neutral-500 font-light">
            Enter your registered email address and we will send a password reset link via Supabase Auth.
          </p>
        </div>

        {error && (
          <div className="flex items-start gap-2 text-red-700 bg-red-50 border border-red-200 p-3 rounded-xl text-xs font-medium">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" /> <span>{error}</span>
          </div>
        )}

        {success ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-green-800 bg-green-50 border border-green-200 p-3 rounded-xl text-xs font-semibold">
              <CheckCircle2 className="h-4 w-4 shrink-0" /> Reset link sent!
            </div>
            <p className="text-xs text-neutral-600 font-light leading-relaxed">
              Check <strong className="font-mono text-neutral-900">{email}</strong> (including spam/junk) for your password reset link.
            </p>
            <button
              type="button"
              onClick={() => navigateTo('login')}
              className="w-full bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl py-3 text-xs font-semibold cursor-pointer transition"
            >
              Back to Sign In
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label htmlFor="forgot-email" className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest block">
                Registered Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
                <input
                  id="forgot-email"
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl pl-10 pr-4 py-2.5 text-xs outline-none focus:border-neutral-400 transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-neutral-900 hover:bg-neutral-800 disabled:opacity-50 text-white rounded-xl py-3 text-xs font-semibold transition cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Send className="h-3.5 w-3.5" /> {loading ? 'Sending...' : 'Send Reset Link'}
            </button>
          </form>
        )}

        {!success && (
          <div className="border-t border-neutral-100 pt-4 text-center">
            <button
              type="button"
              onClick={() => navigateTo('login')}
              className="inline-flex items-center gap-1 text-xs text-neutral-500 hover:text-neutral-900 cursor-pointer font-semibold"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Sign In
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
