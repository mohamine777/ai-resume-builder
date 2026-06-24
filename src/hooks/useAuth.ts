/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from 'react';
import { create } from 'zustand';
import { Profile } from '../types';

interface AuthStoreState {
  user: Profile | null;
  loading: boolean;
  error: string | null;
  hasChecked: boolean;
  checkSession: () => Promise<void>;
  register: (email: string, password: string, fullName?: string) => Promise<Profile>;
  login: (email: string, password: string) => Promise<Profile>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthStoreState>((set, get) => {
  return {
    user: null,
    loading: true,
    error: null,
    hasChecked: false,

    checkSession: async () => {
      if (get().hasChecked) return;
      set({ hasChecked: true });

      // Clear residual localStorage tokens from previous implementation
      localStorage.removeItem('resucraft_token');
      localStorage.removeItem('resucraft_user');

      try {
        const res = await fetch('/api/auth/me', {
          credentials: 'include',
        });

        if (!res.ok) {
          set({ user: null });
        } else {
          const data = await res.json();
          set({ user: data.user });
        }
      } catch (err) {
        // Network error — allow offline state if already loaded
      } finally {
        set({ loading: false });
      }
    },

    register: async (email, password, fullName) => {
      set({ error: null, loading: true });
      try {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ email, password, fullName }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Registration failed.');
        }

        set({ user: data.user });
        return data.user;
      } catch (err: any) {
        set({ error: err.message });
        throw err;
      } finally {
        set({ loading: false });
      }
    },

    login: async (email, password) => {
      set({ error: null, loading: true });
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ email, password }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Login failed.');
        }

        set({ user: data.user });
        return data.user;
      } catch (err: any) {
        set({ error: err.message });
        throw err;
      } finally {
        set({ loading: false });
      }
    },

    logout: async () => {
      set({ error: null });
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          credentials: 'include',
        });
      } catch (err) {
        console.error('Logout request failed:', err);
      } finally {
        set({ user: null });
      }
    },
  };
});

export function useAuth() {
  const store = useAuthStore();

  useEffect(() => {
    // Check user session on mount
    store.checkSession();
  }, []);

  return {
    user: store.user,
    loading: store.loading,
    error: store.error,
    register: store.register,
    login: store.login,
    logout: store.logout,
    isAuthenticated: !!store.user,
  };
}
