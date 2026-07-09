import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  KeyRound, ShieldCheck, Mail, Bell, CheckCircle2, AlertCircle, Save, ToggleLeft, ToggleRight
} from 'lucide-react';
import { api } from '../lib/api';

export default function Settings() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [notifications, setNotifications] = useState({
    orders: true,
    promo: false,
    security: true,
  });

  const [savingPass, setSavingPass] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (newPassword !== confirmPassword) {
      setError('Confirmation password does not match.');
      return;
    }

    setSavingPass(true);
    try {
      await api.post('/auth/change-password', { currentPassword, newPassword });
      setSuccess(true);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setError(err.message || 'Incorrect current password or invalid formatting.');
    } finally {
      setSavingPass(false);
    }
  };

  const toggleNotification = (key: keyof typeof notifications) => {
    setNotifications((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 min-h-screen font-sans text-neutral-800">
      
      {/* HEADER SECTION */}
      <div className="text-left border-b border-neutral-100 pb-6 mb-10">
        <h1 className="text-3xl font-extrabold text-neutral-900 tracking-tight">Security & Settings</h1>
        <p className="text-xs text-neutral-400 font-light mt-1 font-mono uppercase">
          Modify authorization keys and profile communication toggles
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-start">
        
        {/* PASSWORD FORM */}
        <div className="bg-white border border-neutral-100 rounded-3xl p-6 sm:p-8 space-y-5 text-left shadow-sm">
          <h2 className="text-base font-extrabold text-neutral-950 tracking-tight flex items-center gap-1.5 border-b border-neutral-50 pb-3">
            <KeyRound className="h-5 w-5 text-neutral-900" /> Rotate Security Key
          </h2>

          {error && (
            <div className="flex items-center gap-2 text-red-600 bg-red-50 border border-red-100 p-2.5 rounded-xl text-xs font-semibold">
              <AlertCircle className="h-4 w-4" /> {error}
            </div>
          )}

          {success && (
            <div className="flex items-center gap-1.5 text-green-600 bg-green-50 border border-green-100 p-2.5 rounded-xl text-xs font-semibold">
              <CheckCircle2 className="h-4 w-4" /> Password rotated successfully!
            </div>
          )}

          <form onSubmit={handlePasswordChange} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">Current Password</label>
              <input
                type="password" required placeholder="••••••••"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full bg-neutral-50 border border-neutral-100 rounded-xl px-3 py-2 text-xs outline-none focus:border-neutral-300 transition"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">New Password</label>
              <input
                type="password" required placeholder="Min 6 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full bg-neutral-50 border border-neutral-100 rounded-xl px-3 py-2 text-xs outline-none focus:border-neutral-300 transition"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">Confirm New Password</label>
              <input
                type="password" required placeholder="Confirm match"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full bg-neutral-50 border border-neutral-100 rounded-xl px-3 py-2 text-xs outline-none focus:border-neutral-300 transition"
              />
            </div>

            <button
              type="submit"
              disabled={savingPass}
              className="w-full bg-neutral-900 text-white rounded-xl py-2.5 text-xs font-semibold hover:bg-neutral-850 flex items-center justify-center gap-1.5 transition cursor-pointer select-none"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              {savingPass ? 'Fusing Security Keys...' : 'Rotate Password'}
            </button>
          </form>
        </div>

        {/* NOTIFICATIONS PANEL */}
        <div className="bg-white border border-neutral-100 rounded-3xl p-6 sm:p-8 space-y-6 text-left shadow-sm">
          <h2 className="text-base font-extrabold text-neutral-950 tracking-tight flex items-center gap-1.5 border-b border-neutral-50 pb-3">
            <Bell className="h-5 w-5 text-neutral-900" /> Notifications & Comms
          </h2>

          <div className="space-y-4">
            
            {/* ITEM 1 */}
            <div className="flex items-center justify-between pb-3 border-b border-neutral-50">
              <div className="space-y-0.5">
                <p className="font-bold text-neutral-900 text-xs">Transactional Dispatches</p>
                <p className="text-[10px] text-neutral-450 leading-relaxed font-light">Recieve order updates, shipment tracking and receipts.</p>
              </div>
              <button 
                onClick={() => toggleNotification('orders')}
                className="text-neutral-500 hover:text-neutral-800 transition cursor-pointer"
                aria-label="Toggle notifications"
              >
                {notifications.orders ? <ToggleRight className="h-7 w-7 text-neutral-900" /> : <ToggleLeft className="h-7 w-7 text-neutral-300" />}
              </button>
            </div>

            {/* ITEM 2 */}
            <div className="flex items-center justify-between pb-3 border-b border-neutral-50">
              <div className="space-y-0.5">
                <p className="font-bold text-neutral-900 text-xs">Promotional Drops & Bulletins</p>
                <p className="text-[10px] text-neutral-450 leading-relaxed font-light">Be first to learn of flash sales and winter apparel capsules.</p>
              </div>
              <button 
                onClick={() => toggleNotification('promo')}
                className="text-neutral-500 hover:text-neutral-800 transition cursor-pointer"
                aria-label="Toggle promo notifications"
              >
                {notifications.promo ? <ToggleRight className="h-7 w-7 text-neutral-900" /> : <ToggleLeft className="h-7 w-7 text-neutral-300" />}
              </button>
            </div>

            {/* ITEM 3 */}
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <p className="font-bold text-neutral-900 text-xs">Cryptographic Security Alerts</p>
                <p className="text-[10px] text-neutral-450 leading-relaxed font-light">Get alerted instantly upon password rotations or auth leaks.</p>
              </div>
              <button 
                onClick={() => toggleNotification('security')}
                className="text-neutral-500 hover:text-neutral-800 transition cursor-pointer"
                aria-label="Toggle security notifications"
              >
                {notifications.security ? <ToggleRight className="h-7 w-7 text-neutral-900" /> : <ToggleLeft className="h-7 w-7 text-neutral-300" />}
              </button>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
}
