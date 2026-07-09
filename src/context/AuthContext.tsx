import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Address } from '../types';
import { authService } from '../services/auth.service';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => void;
  updateProfile: (name?: string, avatar?: string) => Promise<void>;
  addAddress: (address: Address) => Promise<void>;
  deleteAddress: (id: string) => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('novacart_token'));
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Listen to Firebase auth state changes
    const unsubscribe = authService.onAuthStateChanged(async (firebaseUser: any) => {
      if (firebaseUser) {
        try {
          const profile = firebaseUser.profile || await authService.getUserProfile(firebaseUser.uid);
          setUser(profile);
          
          const idToken = await firebaseUser.getIdToken();
          localStorage.setItem('novacart_token', idToken);
          setToken(idToken);
        } catch (err: any) {
          console.error('Failed to load profile for logged in firebase user', err);
          setUser(null);
          setToken(null);
          localStorage.removeItem('novacart_token');
        }
      } else {
        setUser(null);
        setToken(null);
        localStorage.removeItem('novacart_token');
      }
      setLoading(false);
    });

    // Automatically log out if we receive a 401 unauthorized response from API
    const handleUnauthorized = () => {
      setUser(null);
      setToken(null);
      localStorage.removeItem('novacart_token');
    };
    window.addEventListener('auth-unauthorized', handleUnauthorized);

    return () => {
      unsubscribe();
      window.removeEventListener('auth-unauthorized', handleUnauthorized);
    };
  }, []);

  const login = async (email: string, password: string) => {
    setError(null);
    setLoading(true);
    try {
      const profile = await authService.login(email, password);
      setUser(profile);
    } catch (err: any) {
      setError(err.message || 'Login failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const register = async (email: string, password: string, name: string) => {
    setError(null);
    setLoading(true);
    try {
      const profile = await authService.register(email, password, name);
      setUser(profile);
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
      localStorage.removeItem('novacart_token');
      setToken(null);
      setUser(null);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Logout failed');
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (name?: string, avatar?: string) => {
    if (!user) throw new Error('Not authenticated');
    try {
      const updated = await authService.updateProfile(user.id, name, avatar);
      setUser(updated);
    } catch (err: any) {
      setError(err.message || 'Failed to update profile');
      throw err;
    }
  };

  const addAddress = async (address: Address) => {
    if (!user) throw new Error('Not authenticated');
    try {
      const addresses = await authService.addAddress(user.id, address);
      setUser({ ...user, addresses });
    } catch (err: any) {
      setError(err.message || 'Failed to add address');
      throw err;
    }
  };

  const deleteAddress = async (id: string) => {
    if (!user) throw new Error('Not authenticated');
    try {
      const addresses = await authService.deleteAddress(user.id, id);
      setUser({ ...user, addresses });
    } catch (err: any) {
      setError(err.message || 'Failed to delete address');
      throw err;
    }
  };

  const clearError = () => setError(null);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        error,
        login,
        register,
        logout,
        updateProfile,
        addAddress,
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
