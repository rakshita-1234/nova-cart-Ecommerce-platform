import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { User, Mail, MapPin, Edit3, Trash2, Shield, Save, Plus, X, Phone } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigation } from '../context/NavigationContext';
import { useToast } from '../context/ToastContext';
import { FALLBACK_AVATAR, isValidIndianPhone, isValidIndianPin } from '../lib/format';
import { Address } from '../types';

export default function Profile() {
  const { user, loading, updateProfile, addAddress, deleteAddress } = useAuth();
  const { navigateTo } = useNavigation();
  const { showToast } = useToast();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [editingProfile, setEditingProfile] = useState(false);
  const [saving, setSaving] = useState(false);

  const [showAddAddress, setShowAddAddress] = useState(false);
  const [addressForm, setAddressForm] = useState<Address>({
    name: '',
    phone: '',
    street: '',
    landmark: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
    addressType: 'home',
    isDefault: false,
  });

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setPhone(user.phone || '');
      setAvatar(user.avatar || '');
    }
  }, [user]);

  if (loading) {
    return <div className="py-24 text-center text-sm text-neutral-500">Loading profile...</div>;
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="text-2xl font-extrabold text-neutral-900">Sign in to view your profile</h1>
        <p className="text-sm text-neutral-500">Manage your personal details and saved Indian delivery addresses.</p>
        <button
          type="button"
          onClick={() => navigateTo('login', { next: 'profile' })}
          className="bg-neutral-900 text-white rounded-xl px-6 py-3 text-xs font-semibold hover:bg-neutral-800 cursor-pointer"
        >
          Sign In
        </button>
      </div>
    );
  }

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      await updateProfile({ name, phone, avatar });
      setEditingProfile(false);
      showToast('Profile updated successfully.', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to update profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleAddAddressSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidIndianPin(addressForm.postalCode)) {
      showToast('Please enter a valid 6-digit Indian PIN code.', 'error');
      return;
    }
    if (!isValidIndianPhone(addressForm.phone)) {
      showToast('Please enter a valid 10-digit Indian mobile number.', 'error');
      return;
    }
    try {
      await addAddress(addressForm);
      setShowAddAddress(false);
      setAddressForm({
        name: '',
        phone: '',
        street: '',
        landmark: '',
        city: '',
        state: '',
        postalCode: '',
        country: 'India',
        addressType: 'home',
        isDefault: false,
      });
      showToast('Delivery address saved.', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to add address.', 'error');
    }
  };

  const handleDeleteAddress = async (id: string) => {
    try {
      await deleteAddress(id);
      showToast('Address removed.', 'info');
    } catch (err: any) {
      showToast(err.message || 'Failed to delete address.', 'error');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 min-h-screen font-sans text-neutral-800">
      <div className="text-left border-b border-neutral-100 pb-6 mb-10">
        <h1 className="text-3xl font-extrabold text-neutral-900 tracking-tight">My Profile</h1>
        <p className="text-xs text-neutral-500 font-light mt-1 font-mono uppercase">
          Manage personal details and saved delivery addresses
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
        {/* IDENTITY */}
        <div className="border border-neutral-150 rounded-3xl p-6 bg-neutral-50 text-center space-y-4 shadow-sm relative">
          <button
            type="button"
            onClick={() => setEditingProfile(!editingProfile)}
            className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-neutral-200 transition cursor-pointer text-neutral-600"
            aria-label={editingProfile ? 'Cancel editing profile' : 'Edit profile'}
          >
            {editingProfile ? <X className="h-4 w-4" /> : <Edit3 className="h-4 w-4" />}
          </button>

          <div className="h-20 w-20 rounded-full border border-neutral-200 overflow-hidden bg-white mx-auto flex items-center justify-center">
            {user.avatar ? (
              <img
                src={user.avatar}
                alt={user.name}
                onError={(e) => {
                  (e.target as HTMLImageElement).src = FALLBACK_AVATAR;
                }}
                className="h-full w-full object-cover"
              />
            ) : (
              <User className="h-10 w-10 text-neutral-400" />
            )}
          </div>

          {editingProfile ? (
            <form onSubmit={handleProfileSave} className="space-y-3 pt-2 text-left">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest block">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-white border border-neutral-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-neutral-400"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest block">Mobile Number</label>
                <input
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-white border border-neutral-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-neutral-400 font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest block">Avatar URL</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={avatar}
                  onChange={(e) => setAvatar(e.target.value)}
                  className="w-full bg-white border border-neutral-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-neutral-400"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full bg-neutral-900 text-white rounded-xl py-2.5 text-xs font-semibold hover:bg-neutral-800 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Save className="h-3.5 w-3.5" />
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          ) : (
            <div className="space-y-1">
              <h2 className="text-base font-extrabold text-neutral-900">{user.name}</h2>
              <p className="text-xs text-neutral-500 font-mono flex items-center justify-center gap-1 break-all">
                <Mail className="h-3.5 w-3.5 shrink-0" /> {user.email}
              </p>
              {user.phone && (
                <p className="text-xs text-neutral-500 font-mono flex items-center justify-center gap-1">
                  <Phone className="h-3.5 w-3.5 shrink-0" /> {user.phone}
                </p>
              )}
              <div className="pt-2 flex justify-center gap-1.5 flex-wrap">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-neutral-900 text-white font-mono">
                  {user.role === 'admin' ? (
                    <>
                      <Shield className="h-2.5 w-2.5 mr-1" /> ADMIN
                    </>
                  ) : (
                    'CUSTOMER'
                  )}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* ADDRESS BOOK */}
        <div className="md:col-span-2 space-y-6 text-left">
          <div className="flex justify-between items-center pb-3 border-b border-neutral-100">
            <h2 className="text-lg font-extrabold text-neutral-950 tracking-tight flex items-center gap-1.5">
              <MapPin className="h-5 w-5 text-neutral-900" /> Delivery Addresses
            </h2>
            <button
              type="button"
              onClick={() => setShowAddAddress(!showAddAddress)}
              className="bg-neutral-50 hover:bg-neutral-100 border border-neutral-200 text-neutral-900 flex items-center gap-1 rounded-xl py-2 px-3 text-xs font-semibold cursor-pointer"
            >
              {showAddAddress ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
              {showAddAddress ? 'Close' : 'Add New'}
            </button>
          </div>

          <AnimatePresence>
            {showAddAddress && (
              <motion.form
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                onSubmit={handleAddAddressSubmit}
                className="space-y-4 border border-neutral-150 rounded-2xl p-5 bg-neutral-50 overflow-hidden"
              >
                <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900">
                  Add Delivery Address
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest block">Full Name</label>
                    <input
                      type="text"
                      required
                      value={addressForm.name}
                      onChange={(e) => setAddressForm({ ...addressForm, name: e.target.value })}
                      className="w-full bg-white border border-neutral-200 rounded-xl px-3 py-2 text-xs outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest block">Mobile Number</label>
                    <input
                      type="tel"
                      required
                      placeholder="9876543210"
                      value={addressForm.phone}
                      onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                      className="w-full bg-white border border-neutral-200 rounded-xl px-3 py-2 text-xs outline-none font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest block">Street / Flat / Building</label>
                  <input
                    type="text"
                    required
                    value={addressForm.street}
                    onChange={(e) => setAddressForm({ ...addressForm, street: e.target.value })}
                    className="w-full bg-white border border-neutral-200 rounded-xl px-3 py-2 text-xs outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest block">Landmark (Optional)</label>
                    <input
                      type="text"
                      value={addressForm.landmark}
                      onChange={(e) => setAddressForm({ ...addressForm, landmark: e.target.value })}
                      className="w-full bg-white border border-neutral-200 rounded-xl px-3 py-2 text-xs outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest block">Address Type</label>
                    <select
                      value={addressForm.addressType}
                      onChange={(e) =>
                        setAddressForm({ ...addressForm, addressType: e.target.value as Address['addressType'] })
                      }
                      className="w-full bg-white border border-neutral-200 rounded-xl px-3 py-2 text-xs outline-none"
                    >
                      <option value="home">Home</option>
                      <option value="work">Work</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest block">City</label>
                    <input
                      type="text"
                      required
                      value={addressForm.city}
                      onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                      className="w-full bg-white border border-neutral-200 rounded-xl px-3 py-2 text-xs outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest block">State</label>
                    <input
                      type="text"
                      required
                      value={addressForm.state}
                      onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                      className="w-full bg-white border border-neutral-200 rounded-xl px-3 py-2 text-xs outline-none"
                    />
                  </div>
                  <div className="space-y-1 col-span-2 sm:col-span-1">
                    <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest block">PIN Code</label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      inputMode="numeric"
                      placeholder="400001"
                      value={addressForm.postalCode}
                      onChange={(e) =>
                        setAddressForm({ ...addressForm, postalCode: e.target.value.replace(/\D/g, '').slice(0, 6) })
                      }
                      className="w-full bg-white border border-neutral-200 rounded-xl px-3 py-2 text-xs outline-none font-mono"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2 text-xs text-neutral-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(addressForm.isDefault)}
                    onChange={(e) => setAddressForm({ ...addressForm, isDefault: e.target.checked })}
                    className="h-4 w-4 accent-neutral-900"
                  />
                  Set as default delivery address
                </label>

                <button
                  type="submit"
                  className="w-full bg-neutral-900 text-white rounded-xl py-2.5 text-xs font-semibold hover:bg-neutral-800 cursor-pointer"
                >
                  Save Address
                </button>
              </motion.form>
            )}
          </AnimatePresence>

          {user.addresses && user.addresses.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {user.addresses.map((addr) => (
                <div
                  key={addr.id}
                  className="border border-neutral-150 rounded-2xl p-4 hover:border-neutral-300 transition flex justify-between items-start text-xs relative"
                >
                  <div className="space-y-1 text-left pr-8">
                    <p className="font-bold text-neutral-900 flex items-center gap-1.5 flex-wrap">
                      {addr.name}
                      {addr.addressType && (
                        <span className="bg-neutral-100 text-neutral-600 text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase">
                          {addr.addressType}
                        </span>
                      )}
                      {addr.isDefault && (
                        <span className="bg-green-50 text-green-700 text-[9px] font-bold px-1.5 py-0.5 rounded-full border border-green-200 uppercase">
                          Default
                        </span>
                      )}
                    </p>
                    <p className="text-neutral-600">{addr.street}</p>
                    {addr.landmark && <p className="text-neutral-500">Near {addr.landmark}</p>}
                    <p className="text-neutral-600">
                      {addr.city}, {addr.state} — {addr.postalCode}
                    </p>
                    <p className="text-neutral-400 font-mono mt-1.5">{addr.phone}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => addr.id && handleDeleteAddress(addr.id)}
                    className="p-1.5 rounded-lg border border-neutral-100 text-neutral-400 hover:text-red-500 hover:bg-red-50 cursor-pointer transition absolute top-4 right-4"
                    aria-label="Delete address"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="border border-dashed border-neutral-250 rounded-2xl p-8 text-center text-xs text-neutral-500">
              No delivery addresses saved yet. Click &ldquo;Add New&rdquo; to add one.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
