import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Mail, KeyRound, LogIn, AlertCircle, ArrowRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigation } from '../context/NavigationContext';

export default function Login() {
  const { login } = useAuth();
  const { navigateTo, activeProductId } = useNavigation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setLoading(true);
    setError(null);

    try {
      await login(email, password);
      // If we had a checkout redirect intent (stored in activeProductId), route directly there!
      if (activeProductId === 'checkout') {
        navigateTo('checkout');
      } else {
        navigateTo('home');
      }
    } catch (err: any) {
      setError(err.message || 'Incorrect credentials or user unregistered.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-20 min-h-[85vh] flex flex-col justify-center font-sans text-neutral-800">
      
      <div className="bg-white border border-neutral-100 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm text-left">
        
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold text-neutral-900 tracking-tight uppercase">Access Portal</h1>
          <p className="text-xs text-neutral-400 font-light font-mono uppercase">Provide credentials to enter NovaCart workspace</p>
        </div>

        {error && (
          <div className="flex items-center gap-2 text-red-600 bg-red-50 border border-red-100 p-2.5 rounded-xl text-xs font-semibold">
            <AlertCircle className="h-4 w-4" /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
              <input
                type="email" required placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-neutral-50 border border-neutral-100 rounded-xl pl-10 pr-4 py-2.5 text-xs outline-none focus:border-neutral-300 transition text-neutral-800"
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">Password</label>
              <button 
                type="button" 
                onClick={() => navigateTo('forgot-password')} 
                className="text-[10px] font-bold text-neutral-400 hover:text-neutral-900 uppercase cursor-pointer"
              >
                Forgot?
              </button>
            </div>
            <div className="relative">
              <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
              <input
                type="password" required placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-neutral-50 border border-neutral-100 rounded-xl pl-10 pr-4 py-2.5 text-xs outline-none focus:border-neutral-300 transition text-neutral-800"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-neutral-900 hover:bg-neutral-850 text-white rounded-xl py-3 text-xs font-semibold transition cursor-pointer select-none flex items-center justify-center gap-1.5"
          >
            <LogIn className="h-3.5 w-3.5" />
            {loading ? 'Entering portal...' : 'Login Credentials'}
          </button>
        </form>

        <div className="border-t border-neutral-50 pt-4 text-center">
          <p className="text-xs text-neutral-450">
            Unregistered?{' '}
            <button 
              onClick={() => navigateTo('signup')} 
              className="text-neutral-900 font-semibold hover:underline cursor-pointer"
            >
              Request Credentials <ArrowRight className="inline h-3.5 w-3.5 ml-0.5" />
            </button>
          </p>
        </div>

      </div>

    </div>
  );
}
