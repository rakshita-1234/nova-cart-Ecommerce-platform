import React, { useState, useEffect } from 'react';
import { KeyRound, ShieldCheck, Bell, CheckCircle2, AlertCircle, ToggleLeft, ToggleRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigation } from '../context/NavigationContext';
import { useToast } from '../context/ToastContext';

export default function Settings() {
  const { user, loading, updatePassword, updateProfile } = useAuth();
  const { navigateTo } = useNavigation();
  const { showToast } = useToast();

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

  useEffect(() => {
    if (user?.notificationPrefs) {
      setNotifications(user.notificationPrefs);
    }
  }, [user]);

  if (loading) {
    return <div className="py-24 text-center text-sm text-neutral-500">Loading settings...</div>;
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="text-2xl font-extrabold text-neutral-900">Sign in to manage settings</h1>
        <button
          type="button"
          onClick={() => navigateTo('login', { next: 'settings' })}
          className="bg-neutral-900 text-white rounded-xl px-6 py-3 text-xs font-semibold hover:bg-neutral-800 cursor-pointer"
        >
          Sign In
        </button>
      </div>
    );
  }

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Confirmation password does not match.');
      return;
    }

    setSavingPass(true);
    try {
      await updatePassword(newPassword);
      setSuccess(true);
      setNewPassword('');
      setConfirmPassword('');
      showToast('Password updated successfully.', 'success');
    } catch (err: any) {
      setError(err.message || 'Could not update password.');
    } finally {
      setSavingPass(false);
    }
  };

  const toggleNotification = async (key: keyof typeof notifications) => {
    const next = { ...notifications, [key]: !notifications[key] };
    setNotifications(next);
    try {
      await updateProfile({ notificationPrefs: next });
      showToast('Preferences saved.', 'success');
    } catch (err: any) {
      setNotifications(notifications);
      showToast(err.message || 'Could not save preferences.', 'error');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 min-h-screen font-sans text-neutral-800">
      <div className="text-left border-b border-neutral-100 pb-6 mb-10">
        <h1 className="text-3xl font-extrabold text-neutral-900 tracking-tight">Account Settings</h1>
        <p className="text-xs text-neutral-500 font-light mt-1 font-mono uppercase">
          Update password and communication preferences
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        <div className="bg-white border border-neutral-150 rounded-3xl p-6 sm:p-8 space-y-5 text-left shadow-sm">
          <h2 className="text-base font-extrabold text-neutral-950 tracking-tight flex items-center gap-2 border-b border-neutral-100 pb-3">
            <KeyRound className="h-5 w-5 text-neutral-900" /> Update Password
          </h2>

          {error && (
            <div className="flex items-start gap-2 text-red-700 bg-red-50 border border-red-200 p-3 rounded-xl text-xs font-medium">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" /> <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="flex items-center gap-2 text-green-700 bg-green-50 border border-green-200 p-3 rounded-xl text-xs font-semibold">
              <CheckCircle2 className="h-4 w-4 shrink-0" /> Password updated!
            </div>
          )}

          <form onSubmit={handlePasswordChange} className="space-y-4">
            <div className="space-y-1">
              <label htmlFor="settings-new-pass" className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest block">
                New Password
              </label>
              <input
                id="settings-new-pass"
                type="password"
                required
                minLength={6}
                placeholder="Min 6 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2.5 text-xs outline-none focus:border-neutral-400 transition"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="settings-confirm-pass" className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest block">
                Confirm New Password
              </label>
              <input
                id="settings-confirm-pass"
                type="password"
                required
                minLength={6}
                placeholder="Repeat new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2.5 text-xs outline-none focus:border-neutral-400 transition"
              />
            </div>

            <button
              type="submit"
              disabled={savingPass}
              className="w-full bg-neutral-900 text-white rounded-xl py-2.5 text-xs font-semibold hover:bg-neutral-800 flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-50"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              {savingPass ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>

        <div className="bg-white border border-neutral-150 rounded-3xl p-6 sm:p-8 space-y-6 text-left shadow-sm">
          <h2 className="text-base font-extrabold text-neutral-950 tracking-tight flex items-center gap-2 border-b border-neutral-100 pb-3">
            <Bell className="h-5 w-5 text-neutral-900" /> Notifications
          </h2>

          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-neutral-100">
              <div className="space-y-0.5">
                <p className="font-bold text-neutral-900 text-xs">Order Updates</p>
                <p className="text-[11px] text-neutral-500 leading-relaxed">
                  Receive status changes, shipment details, and GST invoice summaries.
                </p>
              </div>
              <button
                type="button"
                onClick={() => toggleNotification('orders')}
                aria-label="Toggle order notifications"
                className="cursor-pointer shrink-0"
              >
                {notifications.orders ? (
                  <ToggleRight className="h-7 w-7 text-neutral-900" />
                ) : (
                  <ToggleLeft className="h-7 w-7 text-neutral-300" />
                )}
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 pb-3 border-b border-neutral-100">
              <div className="space-y-0.5">
                <p className="font-bold text-neutral-900 text-xs">Promotions &amp; New Arrivals</p>
                <p className="text-[11px] text-neutral-500 leading-relaxed">
                  Occasional announcements about new product launches and seasonal offers.
                </p>
              </div>
              <button
                type="button"
                onClick={() => toggleNotification('promo')}
                aria-label="Toggle promotional notifications"
                className="cursor-pointer shrink-0"
              >
                {notifications.promo ? (
                  <ToggleRight className="h-7 w-7 text-neutral-900" />
                ) : (
                  <ToggleLeft className="h-7 w-7 text-neutral-300" />
                )}
              </button>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <p className="font-bold text-neutral-900 text-xs">Security Alerts</p>
                <p className="text-[11px] text-neutral-500 leading-relaxed">
                  Important notifications about password changes and account activity.
                </p>
              </div>
              <button
                type="button"
                onClick={() => toggleNotification('security')}
                aria-label="Toggle security notifications"
                className="cursor-pointer shrink-0"
              >
                {notifications.security ? (
                  <ToggleRight className="h-7 w-7 text-neutral-900" />
                ) : (
                  <ToggleLeft className="h-7 w-7 text-neutral-300" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
