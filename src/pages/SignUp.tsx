import React, { useState } from 'react';
import { User, Mail, KeyRound, UserPlus, AlertCircle, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigation } from '../context/NavigationContext';

export default function SignUp() {
  const { register } = useAuth();
  const { navigateTo } = useNavigation();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [verificationSent, setVerificationSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const { needsEmailVerification } = await register(email.trim(), password, name.trim());
      if (needsEmailVerification) {
        setVerificationSent(true);
      } else {
        navigateTo('home');
      }
    } catch (err: any) {
      setError(err.message || 'Could not create your account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 min-h-[80vh] flex flex-col justify-center font-sans text-neutral-800">
      <div className="bg-white border border-neutral-150 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm text-left">
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold text-neutral-900 tracking-tight">Create Account</h1>
          <p className="text-xs text-neutral-500 font-light">
            Register for faster checkout, saved addresses, and order tracking.
          </p>
        </div>

        {verificationSent ? (
          <div className="space-y-4">
            <div className="flex items-start gap-2 text-green-800 bg-green-50 border border-green-200 p-3.5 rounded-xl text-xs font-medium">
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                Verification email sent to <strong className="font-mono">{email}</strong>. Please verify your email address before signing in.
              </span>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('login')}
              className="w-full bg-neutral-900 text-white rounded-xl py-3 text-xs font-semibold hover:bg-neutral-800 cursor-pointer"
            >
              Go to Sign In
            </button>
          </div>
        ) : (
          <>
            {error && (
              <div className="flex items-start gap-2 text-red-700 bg-red-50 border border-red-200 p-3 rounded-xl text-xs font-medium">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" /> <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label htmlFor="signup-name" className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest block">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
                  <input
                    id="signup-name"
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="Ananya Sharma"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl pl-10 pr-4 py-2.5 text-xs outline-none focus:border-neutral-400 transition"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="signup-email" className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest block">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
                  <input
                    id="signup-email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl pl-10 pr-4 py-2.5 text-xs outline-none focus:border-neutral-400 transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label htmlFor="signup-password" className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest block">
                    Password
                  </label>
                  <div className="relative">
                    <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
                    <input
                      id="signup-password"
                      type="password"
                      required
                      minLength={6}
                      autoComplete="new-password"
                      placeholder="Min 6 characters"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-xl pl-10 pr-4 py-2.5 text-xs outline-none focus:border-neutral-400 transition"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label htmlFor="signup-confirm" className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest block">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
                    <input
                      id="signup-confirm"
                      type="password"
                      required
                      minLength={6}
                      autoComplete="new-password"
                      placeholder="Repeat password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-xl pl-10 pr-4 py-2.5 text-xs outline-none focus:border-neutral-400 transition"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-neutral-900 hover:bg-neutral-800 disabled:opacity-50 text-white rounded-xl py-3 text-xs font-semibold transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                <UserPlus className="h-3.5 w-3.5" />
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>
          </>
        )}

        <div className="border-t border-neutral-100 pt-4 text-center">
          <p className="text-xs text-neutral-500">
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => navigateTo('login')}
              className="text-neutral-900 font-semibold hover:underline cursor-pointer"
            >
              <ArrowLeft className="inline h-3.5 w-3.5 mr-0.5" /> Sign In
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
