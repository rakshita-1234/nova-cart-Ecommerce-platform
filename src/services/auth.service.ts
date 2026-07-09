import { User, Address } from '../types';
import { api } from '../lib/api';

type AuthCallback = (user: any | null) => void;

let authStateCallback: AuthCallback | null = null;

export const authService = {
  // Check active auth state
  onAuthStateChanged(callback: AuthCallback) {
    authStateCallback = callback;
    
    // Check if token exists, and trigger profile fetch
    const token = localStorage.getItem('novacart_token');
    if (token) {
      this.getUserProfile('current')
        .then((profile) => {
          if (profile) {
            const mockFirebaseUser = {
              uid: profile.id,
              email: profile.email,
              profile: profile,
              getIdToken: async () => localStorage.getItem('novacart_token') || '',
            };
            callback(mockFirebaseUser);
          } else {
            callback(null);
          }
        })
        .catch(() => {
          callback(null);
        });
    } else {
      setTimeout(() => callback(null), 50);
    }

    // Return unsubscribe mock function
    return () => {
      authStateCallback = null;
    };
  },

  // Get user profile from Django
  async getUserProfile(uid: string): Promise<User | null> {
    try {
      return await api.get<User>('/accounts/profile/');
    } catch (error) {
      console.error('Error fetching user profile from Django:', error);
      return null;
    }
  },

  // Create/Register user
  async register(email: string, password: string, name: string): Promise<User> {
    try {
      const res = await api.post<{ token: string; user: User }>('/accounts/register/', {
        email: email.toLowerCase().trim(),
        password,
        name
      });
      
      localStorage.setItem('novacart_token', res.token);
      
      // Notify listener
      if (authStateCallback) {
        const mockFirebaseUser = {
          uid: res.user.id,
          email: res.user.email,
          profile: res.user,
          getIdToken: async () => res.token,
        };
        authStateCallback(mockFirebaseUser);
      }

      return res.user;
    } catch (error) {
      console.error('Registration service failed:', error);
      throw error;
    }
  },

  // Login user
  async login(email: string, password: string): Promise<User> {
    try {
      const res = await api.post<{ token: string; user: User }>('/accounts/login/', {
        email: email.toLowerCase().trim(),
        password
      });

      localStorage.setItem('novacart_token', res.token);

      // Notify listener
      if (authStateCallback) {
        const mockFirebaseUser = {
          uid: res.user.id,
          email: res.user.email,
          profile: res.user,
          getIdToken: async () => res.token,
        };
        authStateCallback(mockFirebaseUser);
      }

      return res.user;
    } catch (error) {
      console.error('Login service failed:', error);
      throw error;
    }
  },

  // Logout user
  async logout(): Promise<void> {
    try {
      localStorage.removeItem('novacart_token');
      if (authStateCallback) {
        authStateCallback(null);
      }
    } catch (error) {
      console.error('Logout service failed:', error);
      throw error;
    }
  },

  // Update user profile
  async updateProfile(uid: string, name?: string, avatar?: string, role?: 'admin' | 'customer'): Promise<User> {
    try {
      const updates: Partial<User> = {};
      if (name !== undefined) updates.name = name;
      if (avatar !== undefined) updates.avatar = avatar;
      if (role !== undefined) updates.role = role;

      return await api.put<User>('/accounts/profile/', updates);
    } catch (error) {
      console.error('Update profile service failed:', error);
      throw error;
    }
  },

  // Add Address
  async addAddress(uid: string, address: Address): Promise<Address[]> {
    try {
      return await api.post<Address[]>('/accounts/profile/address/', address);
    } catch (error) {
      console.error('Add address service failed:', error);
      throw error;
    }
  },

  // Delete Address
  async deleteAddress(uid: string, addressId: string): Promise<Address[]> {
    try {
      return await api.delete<Address[]>(`/accounts/profile/address/${addressId}/`);
    } catch (error) {
      console.error('Delete address service failed:', error);
      throw error;
    }
  },

  // Fetch all users (Admin dashboard query)
  async getAllUsers(): Promise<User[]> {
    try {
      return await api.get<User[]>('/accounts/users/');
    } catch (error) {
      console.error('Get all users service failed:', error);
      throw error;
    }
  }
};
