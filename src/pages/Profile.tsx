import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User, Mail, MapPin, Edit3, Trash2, Check, Shield, KeyRound, AlertCircle, Save, Plus, X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Address } from '../types';

export default function Profile() {
  const { user, updateProfile, addAddress, deleteAddress } = useAuth();

  // Profile fields state
  const [name, setName] = useState(user?.name || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [editingProfile, setEditingProfile] = useState(false);
  const [saving, setSaving] = useState(false);

  // Address fields state
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [addressForm, setAddressForm] = useState<Address>({
    name: '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'United States',
    phone: '',
  });

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Synchronize state when user profile is loaded asynchronously
  React.useEffect(() => {
    if (user) {
      setName(user.name || '');
      setAvatar(user.avatar || '');
    }
  }, [user]);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setSaving(true);
    setError(null);
    try {
      await updateProfile(name, avatar || undefined);
      setEditingProfile(false);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleAddAddressSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addressForm.name || !addressForm.street || !addressForm.city || !addressForm.postalCode || !addressForm.phone) {
      return;
    }

    try {
      await addAddress(addressForm);
      setShowAddAddress(false);
      setAddressForm({
        name: '',
        street: '',
        city: '',
        state: '',
        postalCode: '',
        country: 'United States',
        phone: '',
      });
    } catch (err: any) {
      setError(err.message || 'Failed to add address');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 min-h-screen font-sans text-neutral-800">
      
      {/* HEADER SECTION */}
      <div className="text-left border-b border-neutral-100 pb-6 mb-10">
        <h1 className="text-3xl font-extrabold text-neutral-900 tracking-tight">My Profile</h1>
        <p className="text-xs text-neutral-400 font-light mt-1 font-mono uppercase">
          Manage identity parameters and default shipping destinations
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
        
        {/* LEFT COLUMN: IDENTITY SUMMARY */}
        <div className="border border-neutral-100 rounded-3xl p-6 bg-neutral-50 text-center space-y-4 shadow-sm relative">
          
          <button 
            onClick={() => setEditingProfile(!editingProfile)}
            className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-neutral-150 transition cursor-pointer text-neutral-500"
            aria-label="Edit Profile"
          >
            {editingProfile ? <X className="h-4 w-4" /> : <Edit3 className="h-4 w-4" />}
          </button>

          <div className="h-20 w-20 rounded-full border border-neutral-200 overflow-hidden bg-white mx-auto flex items-center justify-center">
            {user?.avatar ? (
              <img src={user.avatar} alt={user.name} className="h-full w-full object-cover" />
            ) : (
              <User className="h-10 w-10 text-neutral-400" />
            )}
          </div>

          {editingProfile ? (
            <form onSubmit={handleProfileSave} className="space-y-3 pt-2">
              <div className="space-y-1 text-left">
                <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">Full Name</label>
                <input
                  type="text" required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-white border border-neutral-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-neutral-300 transition text-neutral-800"
                />
              </div>

              <div className="space-y-1 text-left">
                <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">Avatar Image URL</label>
                <input
                  type="text"
                  placeholder="https://images.unsplash.com..."
                  value={avatar}
                  onChange={(e) => setAvatar(e.target.value)}
                  className="w-full bg-white border border-neutral-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-neutral-300 transition text-neutral-800"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full bg-neutral-900 text-white rounded-xl py-2 text-xs font-semibold hover:bg-neutral-850 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                {saving ? 'Saving...' : 'Update Details'}
              </button>
            </form>
          ) : (
            <div className="space-y-1">
              <h2 className="text-base font-extrabold text-neutral-900">{user?.name}</h2>
              <p className="text-xs text-neutral-500 font-mono flex items-center justify-center gap-1">
                <Mail className="h-3.5 w-3.5" /> {user?.email}
              </p>
              
              <div className="pt-2 flex justify-center gap-1.5 flex-wrap">
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-medium bg-neutral-900 text-white border border-neutral-800 font-mono">
                  CUSTOMER PROFILE
                </span>
                {user?.role === 'admin' && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-medium bg-purple-50 text-purple-700 border border-purple-150 font-mono">
                    <Shield className="h-2 w-2 mr-0.5" /> ADMIN ROOT
                  </span>
                )}
              </div>
            </div>
          )}

          {success && (
            <p className="text-[10px] text-green-600 bg-green-50 border border-green-100 p-2 rounded-xl font-semibold">
              Profile parameters synchronized!
            </p>
          )}
        </div>

        {/* RIGHT COLUMN: ADDRESS BOOK & SHIPPING CRUDS */}
        <div className="md:col-span-2 space-y-6 text-left">
          <div className="flex justify-between items-center pb-3 border-b border-neutral-100">
            <h3 className="text-lg font-extrabold text-neutral-950 tracking-tight flex items-center gap-1.5">
              <MapPin className="h-5 w-5 text-neutral-900" /> Address Book
            </h3>
            <button 
              onClick={() => setShowAddAddress(!showAddAddress)}
              className="bg-neutral-50 hover:bg-neutral-100 border border-neutral-200 text-neutral-850 flex items-center gap-1 rounded-xl py-2 px-3 text-xs font-semibold cursor-pointer"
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
                className="space-y-4 border border-neutral-100 rounded-2xl p-5 bg-neutral-50"
              >
                <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-900">Configure Shipping Destination</h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">Recipient Name</label>
                    <input
                      type="text" required placeholder="Sarah Jenkins"
                      value={addressForm.name}
                      onChange={(e) => setAddressForm({ ...addressForm, name: e.target.value })}
                      className="w-full bg-white border border-neutral-200 rounded-xl px-3 py-2 text-xs outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">Phone Number</label>
                    <input
                      type="text" required placeholder="+1 (555) 019-2834"
                      value={addressForm.phone}
                      onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                      className="w-full bg-white border border-neutral-200 rounded-xl px-3 py-2 text-xs outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">Street Address</label>
                  <input
                    type="text" required placeholder="123 Infinite Loop"
                    value={addressForm.street}
                    onChange={(e) => setAddressForm({ ...addressForm, street: e.target.value })}
                    className="w-full bg-white border border-neutral-200 rounded-xl px-3 py-2 text-xs outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">City</label>
                    <input
                      type="text" required placeholder="Cupertino"
                      value={addressForm.city}
                      onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                      className="w-full bg-white border border-neutral-200 rounded-xl px-3 py-2 text-xs outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">State/Region</label>
                    <input
                      type="text" required placeholder="CA"
                      value={addressForm.state}
                      onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                      className="w-full bg-white border border-neutral-200 rounded-xl px-3 py-2 text-xs outline-none"
                    />
                  </div>
                  <div className="space-y-1 col-span-2 sm:col-span-1">
                    <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block">Postal Code</label>
                    <input
                      type="text" required placeholder="95014"
                      value={addressForm.postalCode}
                      onChange={(e) => setAddressForm({ ...addressForm, postalCode: e.target.value })}
                      className="w-full bg-white border border-neutral-200 rounded-xl px-3 py-2 text-xs outline-none"
                    />
                  </div>
                </div>

                <button type="submit" className="w-full bg-neutral-900 text-white rounded-xl py-2.5 text-xs font-semibold hover:bg-neutral-800 cursor-pointer text-center">
                  Register Address
                </button>
              </motion.form>
            )}
          </AnimatePresence>

          {/* LIST ADDRESSES */}
          {user?.addresses && user.addresses.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {user.addresses.map((addr) => (
                <div 
                  key={addr.id}
                  className="border border-neutral-100 rounded-2xl p-4 hover:border-neutral-250 transition flex justify-between items-start text-xs relative"
                >
                  <div className="space-y-1 text-left pr-8">
                    <p className="font-bold text-neutral-900 flex items-center gap-1">
                      {addr.name} 
                      {addr.isDefault && <span className="bg-green-50 text-green-700 text-[8px] font-bold px-1.5 py-0.5 rounded-full border border-green-150 uppercase font-mono">Default</span>}
                    </p>
                    <p className="text-neutral-500">{addr.street}</p>
                    <p className="text-neutral-500">{addr.city}, {addr.state} {addr.postalCode}</p>
                    <p className="text-neutral-500">{addr.country}</p>
                    <p className="text-neutral-400 font-mono mt-2">{addr.phone}</p>
                  </div>

                  <button 
                    onClick={() => deleteAddress(addr.id || '')}
                    className="p-1.5 rounded-lg border border-neutral-50 text-neutral-400 hover:text-red-500 hover:bg-neutral-50 cursor-pointer transition absolute top-4 right-4"
                    aria-label="Delete address"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="border border-dashed border-neutral-200 rounded-2xl p-8 text-center text-xs text-neutral-400">
              No shipping destinations configured. Click 'Add New' to insert an address record.
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
