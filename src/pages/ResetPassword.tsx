import React, { useState } from 'react';
import { KeyRound, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import { useNavigation } from '../context/NavigationContext';

export default function ResetPassword() {
  const { navigateTo } = useNavigation();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSuccess(true);
  };

  return (
    <div className="max-w-md mx-auto px-4 py-20 min-h-[85vh] flex flex-col justify-center font-sans text-neutral-800">
      
      <div className="bg-white border border-neutral-100 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm text-left">
        
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold text-neutral-900 tracking-tight uppercase">Override Security Key</h1>
          <p className="text-xs text-neutral-400 font-light font-mono uppercase">Establish a fresh password credential on your account</p>
        </div>

        {error && (
          <div className="flex items-center gap-2 text-red-600 bg-red-50 border border-red-100 p-2.5 rounded-xl text-xs font-semibold">
            <AlertCircle className="h-4 w-4" /> {error}
          </div>
        )}

        {success ? (
          <div className="space-y-4">
            <div className="flex items-center gap-1.5 text-green-600 bg-green-50 border border-green-100 p-3 rounded-xl text-xs font-semibold">
              <CheckCircle2 className="h-4 w-4" /> Password overrides finalized!
            </div>
            <p className="text-xs text-neutral-500 font-light leading-relaxed">
              Your security configuration has been successfully updated. You may now proceed to authenticate using your fresh password credentials.
            </p>
            <button 
              onClick={() => navigateTo('login')}
              className="w-full bg-neutral-900 hover:bg-neutral-850 text-white rounded-xl py-3 text-xs font-semibold cursor-pointer transition text-center block animate-pulse"
            >
              Back to Sign In
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">New Password</label>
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

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">Confirm Password</label>
              <div className="relative">
                <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
                <input
                  type="password" required placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-100 rounded-xl pl-10 pr-4 py-2.5 text-xs outline-none focus:border-neutral-300 transition text-neutral-800"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-neutral-900 hover:bg-neutral-850 text-white rounded-xl py-3 text-xs font-semibold transition cursor-pointer flex items-center justify-center gap-1.5"
            >
              Reset Security Key
            </button>
          </form>
        )}

        {!success && (
          <div className="border-t border-neutral-50 pt-4 text-center">
            <button 
              onClick={() => navigateTo('login')} 
              className="inline-flex items-center gap-1 text-xs text-neutral-400 hover:text-neutral-900 cursor-pointer font-semibold uppercase tracking-wider text-[10px]"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Sign In
            </button>
          </div>
        )}

      </div>

    </div>
  );
}
