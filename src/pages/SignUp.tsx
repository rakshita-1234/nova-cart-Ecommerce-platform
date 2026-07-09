import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  User, Mail, KeyRound, UserPlus, AlertCircle, ArrowLeft
} from 'lucide-react';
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError('Confirmation password does not match.');
      return;
    }

    setLoading(true);
    try {
      await register(email, password, name);
      navigateTo('home');
    } catch (err: any) {
      setError(err.message || 'An error occurred during credentials generation.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16 min-h-[85vh] flex flex-col justify-center font-sans text-neutral-800">
      
      <div className="bg-white border border-neutral-100 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm text-left">
        
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold text-neutral-900 tracking-tight uppercase">Request Credentials</h1>
          <p className="text-xs text-neutral-400 font-light font-mono uppercase">Generate new secure user credentials on NovaCart</p>
        </div>

        {error && (
          <div className="flex items-center gap-2 text-red-600 bg-red-50 border border-red-100 p-2.5 rounded-xl text-xs font-semibold">
            <AlertCircle className="h-4 w-4" /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">Full Name</label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
              <input
                type="text" required placeholder="Johnathan Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-neutral-50 border border-neutral-100 rounded-xl pl-10 pr-4 py-2.5 text-xs outline-none focus:border-neutral-300 transition text-neutral-800"
              />
            </div>
          </div>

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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">Password</label>
              <div className="relative">
                <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
                <input
                  type="password" required placeholder="Min 6 chars"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-100 rounded-xl pl-10 pr-4 py-2.5 text-xs outline-none focus:border-neutral-300 transition text-neutral-800"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">Confirm Match</label>
              <div className="relative">
                <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
                <input
                  type="password" required placeholder="Confirm Match"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-neutral-50 border border-neutral-100 rounded-xl pl-10 pr-4 py-2.5 text-xs outline-none focus:border-neutral-300 transition text-neutral-800"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-neutral-900 hover:bg-neutral-850 text-white rounded-xl py-3 text-xs font-semibold transition cursor-pointer select-none flex items-center justify-center gap-1.5"
          >
            <UserPlus className="h-3.5 w-3.5" />
            {loading ? 'Creating Credentials...' : 'Register Credentials'}
          </button>
        </form>

        <div className="border-t border-neutral-50 pt-4 text-center">
          <p className="text-xs text-neutral-450">
            Already registered?{' '}
            <button 
              onClick={() => navigateTo('login')} 
              className="text-neutral-900 font-semibold hover:underline cursor-pointer"
            >
              Sign In <ArrowLeft className="inline h-3.5 w-3.5 ml-0.5" />
            </button>
          </p>
        </div>

      </div>

    </div>
  );
}
