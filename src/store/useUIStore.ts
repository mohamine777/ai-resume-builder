/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { create } from 'zustand';

export interface UIStoreState {
  theme: 'light' | 'dark';
  isMobileMenuOpen: boolean;
  activeView: 'landing' | 'dashboard' | 'editor' | 'login' | 'register';
  
  // Actions
  setTheme: (theme: 'light' | 'dark') => void;
  toggleTheme: () => void;
  setMobileMenuOpen: (isOpen: boolean) => void;
  toggleMobileMenu: () => void;
  setActiveView: (view: 'landing' | 'dashboard' | 'editor' | 'login' | 'register') => void;
}

export const useUIStore = create<UIStoreState>((set) => ({
  theme: 'light',
  isMobileMenuOpen: false,
  activeView: 'landing',
  
  setTheme: (theme) => {
    if (typeof window !== 'undefined') {
      const root = window.document.documentElement;
      root.classList.remove('light', 'dark');
      root.classList.add(theme);
      localStorage.setItem('theme', theme);
    }
    set({ theme });
  },
  
  toggleTheme: () => set((state) => {
    const nextTheme = state.theme === 'light' ? 'dark' : 'light';
    if (typeof window !== 'undefined') {
      const root = window.document.documentElement;
      root.classList.remove('light', 'dark');
      root.classList.add(nextTheme);
      localStorage.setItem('theme', nextTheme);
    }
    return { theme: nextTheme };
  }),
  
  setMobileMenuOpen: (isMobileMenuOpen) => set({ isMobileMenuOpen }),
  
  toggleMobileMenu: () => set((state) => ({ 
    isMobileMenuOpen: !state.isMobileMenuOpen 
  })),
  
  setActiveView: (activeView) => set({ activeView }),
}));
