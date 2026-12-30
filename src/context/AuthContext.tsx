import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Address, NotificationPrefs } from '../types';
import { authService } from '../services/auth.service';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<User>;
  register: (email: string, password: string, name: string) => Promise<{ needsEmailVerification: boolean }>;
  logout: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<void>;
  updatePassword: (newPassword: string) => Promise<void>;
  updateProfile: (updates: {
    name?: string;
    phone?: string;
    avatar?: string;
    notificationPrefs?: NotificationPrefs;
  }) => Promise<void>;
  addAddress: (address: Address) => Promise<void>;
  updateAddress: (id: string, address: Address) => Promise<void>;
  deleteAddress: (id: string) => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = authService.onAuthStateChanged(async (sessionUser) => {
      if (sessionUser) {
        try {
          const profile = sessionUser.profile || (await authService.getUserProfile(sessionUser.uid));
          setUser(profile);
        } catch (err) {
          console.error('Failed to load profile for session user', err);
          setUser(null);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string) => {
    setError(null);
    setLoading(true);
    try {
      const profile = await authService.login(email, password);
      setUser(profile);
      return profile;
    } catch (err: any) {
      setError(err.message || 'Sign in failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const register = async (email: string, password: string, name: string) => {
    setError(null);
    setLoading(true);
    try {
      const { user: profile, needsEmailVerification } = await authService.register(email, password, name);
      if (profile) {
        setUser(profile);
      }
      return { needsEmailVerification };
    } catch (err: any) {
      setError(err.message || 'Registration failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await authService.logout();
      setUser(null);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Sign out failed');
    } finally {
      setLoading(false);
    }
  };

  const requestPasswordReset = async (email: string) => {
    setError(null);
    await authService.requestPasswordReset(email);
  };

  const updatePassword = async (newPassword: string) => {
    setError(null);
    await authService.updatePassword(newPassword);
  };

  const updateProfile = async (updates: {
    name?: string;
    phone?: string;
    avatar?: string;
    notificationPrefs?: NotificationPrefs;
  }) => {
    if (!user) throw new Error('Not authenticated');
    const updated = await authService.updateProfile(user.id, updates);
    setUser(updated);
  };

  const addAddress = async (address: Address) => {
    if (!user) throw new Error('Not authenticated');
    const addresses = await authService.addAddress(user.id, address);
    setUser({ ...user, addresses });
  };

  const updateAddress = async (id: string, address: Address) => {
    if (!user) throw new Error('Not authenticated');
    const addresses = await authService.updateAddress(user.id, id, address);
    setUser({ ...user, addresses });
  };

  const deleteAddress = async (id: string) => {
    if (!user) throw new Error('Not authenticated');
    const addresses = await authService.deleteAddress(user.id, id);
    setUser({ ...user, addresses });
  };

  const clearError = () => setError(null);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        login,
        register,
        logout,
        requestPasswordReset,
        updatePassword,
        updateProfile,
        addAddress,
        updateAddress,
        deleteAddress,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
