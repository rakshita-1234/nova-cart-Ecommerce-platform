import { User, Address, NotificationPrefs } from '../types';
import { supabase, requireSupabase, isSupabaseConfigured } from '../lib/supabase';

function mapAddressRow(row: any): Address {
  return {
    id: row.id,
    name: row.full_name,
    street: row.street,
    landmark: row.landmark || '',
    city: row.city,
    state: row.state,
    postalCode: row.postal_code,
    country: row.country || 'India',
    phone: row.phone,
    addressType: row.address_type || 'home',
    isDefault: Boolean(row.is_default),
  };
}

async function fetchProfileWithAddresses(userId: string): Promise<User | null> {
  const sb = requireSupabase();
  const { data: profile, error } = await sb
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    console.error('Error loading profile:', error);
    return null;
  }
  if (!profile) return null;

  const { data: addresses } = await sb
    .from('addresses')
    .select('*')
    .eq('user_id', userId)
    .order('is_default', { ascending: false })
    .order('created_at', { ascending: false });

  return {
    id: profile.id,
    email: profile.email,
    name: profile.full_name || profile.email.split('@')[0],
    phone: profile.phone || '',
    role: profile.role === 'admin' ? 'admin' : 'customer',
    avatar: profile.avatar_url || undefined,
    notificationPrefs: profile.notification_prefs || {
      orders: true,
      promo: false,
      security: true,
    },
    addresses: (addresses || []).map(mapAddressRow),
    createdAt: profile.created_at,
  };
}

export const authService = {
  onAuthStateChanged(callback: (sessionUser: { uid: string; email: string; profile: User | null } | null) => void) {
    if (!isSupabaseConfigured || !supabase) {
      setTimeout(() => callback(null), 0);
      return () => {};
    }

    let mounted = true;

    const emitUser = async (user: any | null) => {
      if (!mounted) return;
      if (!user) {
        callback(null);
        return;
      }
      const profile = await fetchProfileWithAddresses(user.id);
      if (!mounted) return;
      callback({
        uid: user.id,
        email: user.email || '',
        profile,
      });
    };

    supabase.auth.getSession().then(({ data }) => {
      emitUser(data.session?.user ?? null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      emitUser(session?.user ?? null);
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  },

  async getUserProfile(uid: string): Promise<User | null> {
    if (!isSupabaseConfigured) return null;
    return fetchProfileWithAddresses(uid);
  },

  async register(email: string, password: string, name: string): Promise<{ user: User | null; needsEmailVerification: boolean }> {
    const sb = requireSupabase();
    const redirectTo = `${window.location.origin}/?page=login`;
    const { data, error } = await sb.auth.signUp({
      email: email.toLowerCase().trim(),
      password,
      options: {
        data: { full_name: name.trim() },
        emailRedirectTo: redirectTo,
      },
    });

    if (error) throw new Error(error.message);
    if (!data.user) throw new Error('Account creation failed. Please try again.');

    const needsEmailVerification = !data.session;
    const profile = data.session ? await fetchProfileWithAddresses(data.user.id) : null;
    return { user: profile, needsEmailVerification };
  },

  async login(email: string, password: string): Promise<User> {
    const sb = requireSupabase();
    const { data, error } = await sb.auth.signInWithPassword({
      email: email.toLowerCase().trim(),
      password,
    });

    if (error) throw new Error(error.message);
    if (!data.user) throw new Error('Invalid email or password.');

    const profile = await fetchProfileWithAddresses(data.user.id);
    if (!profile) throw new Error('Profile record not found. Please contact support.');
    return profile;
  },

  async logout(): Promise<void> {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) throw new Error(error.message);
  },

  async requestPasswordReset(email: string): Promise<void> {
    const sb = requireSupabase();
    const redirectTo = `${window.location.origin}/?page=reset-password`;
    const { error } = await sb.auth.resetPasswordForEmail(email.toLowerCase().trim(), {
      redirectTo,
    });
    if (error) throw new Error(error.message);
  },

  async updatePassword(newPassword: string): Promise<void> {
    const sb = requireSupabase();
    const { error } = await sb.auth.updateUser({ password: newPassword });
    if (error) throw new Error(error.message);
  },

  async updateProfile(
    uid: string,
    updates: { name?: string; phone?: string; avatar?: string; notificationPrefs?: NotificationPrefs }
  ): Promise<User> {
    const sb = requireSupabase();
    const payload: Record<string, any> = {};
    if (updates.name !== undefined) payload.full_name = updates.name.trim();
    if (updates.phone !== undefined) payload.phone = updates.phone.trim();
    if (updates.avatar !== undefined) payload.avatar_url = updates.avatar.trim() || null;
    if (updates.notificationPrefs !== undefined) payload.notification_prefs = updates.notificationPrefs;

    const { error } = await sb.from('profiles').update(payload).eq('id', uid);
    if (error) throw new Error(error.message);

    const refreshed = await fetchProfileWithAddresses(uid);
    if (!refreshed) throw new Error('Failed to reload updated profile.');
    return refreshed;
  },

  async getAddresses(uid: string): Promise<Address[]> {
    const sb = requireSupabase();
    const { data, error } = await sb
      .from('addresses')
      .select('*')
      .eq('user_id', uid)
      .order('is_default', { ascending: false })
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return (data || []).map(mapAddressRow);
  },

  async addAddress(uid: string, address: Address): Promise<Address[]> {
    const sb = requireSupabase();
    if (address.isDefault) {
      await sb.from('addresses').update({ is_default: false }).eq('user_id', uid);
    }
    const { error } = await sb.from('addresses').insert({
      user_id: uid,
      full_name: address.name.trim(),
      phone: address.phone.trim(),
      street: address.street.trim(),
      landmark: address.landmark?.trim() || '',
      city: address.city.trim(),
      state: address.state.trim(),
      postal_code: address.postalCode.trim(),
      country: address.country?.trim() || 'India',
      address_type: address.addressType || 'home',
      is_default: Boolean(address.isDefault),
    });
    if (error) throw new Error(error.message);
    return this.getAddresses(uid);
  },

  async updateAddress(uid: string, addressId: string, address: Address): Promise<Address[]> {
    const sb = requireSupabase();
    if (address.isDefault) {
      await sb.from('addresses').update({ is_default: false }).eq('user_id', uid);
    }
    const { error } = await sb
      .from('addresses')
      .update({
        full_name: address.name.trim(),
        phone: address.phone.trim(),
        street: address.street.trim(),
        landmark: address.landmark?.trim() || '',
        city: address.city.trim(),
        state: address.state.trim(),
        postal_code: address.postalCode.trim(),
        country: address.country?.trim() || 'India',
        address_type: address.addressType || 'home',
        is_default: Boolean(address.isDefault),
      })
      .eq('id', addressId)
      .eq('user_id', uid);
    if (error) throw new Error(error.message);
    return this.getAddresses(uid);
  },

  async deleteAddress(uid: string, addressId: string): Promise<Address[]> {
    const sb = requireSupabase();
    const { error } = await sb.from('addresses').delete().eq('id', addressId).eq('user_id', uid);
    if (error) throw new Error(error.message);
    return this.getAddresses(uid);
  },

  // Admin-only directory query (enforced by RLS)
  async getAllUsers(): Promise<User[]> {
    const sb = requireSupabase();
    const { data, error } = await sb
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return (data || []).map((profile: any) => ({
      id: profile.id,
      email: profile.email,
      name: profile.full_name || profile.email.split('@')[0],
      phone: profile.phone || '',
      role: profile.role === 'admin' ? 'admin' : 'customer',
      avatar: profile.avatar_url || undefined,
      createdAt: profile.created_at,
    }));
  },

  // Admin-only role update (enforced by trigger + RLS)
  async updateUserRole(targetUserId: string, role: 'admin' | 'customer'): Promise<void> {
    const sb = requireSupabase();
    const { error } = await sb.from('profiles').update({ role }).eq('id', targetUserId);
    if (error) throw new Error(error.message);
  },
};
