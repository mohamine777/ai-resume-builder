/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from 'react';
import { Toaster } from 'sonner';
import { useUIStore } from './store/useUIStore';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import Landing from './components/landing/Landing';
import Dashboard from './components/dashboard/Dashboard';
import Editor from './components/editor/Editor';
import AuthPage from './components/auth/AuthPage';

import { useAuth } from './hooks/useAuth';

export default function App() {
  const { activeView, setActiveView, theme, setTheme } = useUIStore();
  const { user, loading } = useAuth();

  useEffect(() => {
    // Synchronize initial theme from localStorage
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null;
    if (savedTheme) {
      setTheme(savedTheme);
    } else {
      // Default to light as specified by Design guidelines
      setTheme('light');
    }
  }, [setTheme]);

  useEffect(() => {
    if (!loading && !user && (activeView === 'dashboard' || activeView === 'editor')) {
      setActiveView('login');
    }
  }, [loading, user, activeView, setActiveView]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <div className="w-8 h-8 border-4 border-indigo-600/30 border-t-indigo-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div id="app-root-shell" className="min-h-screen flex flex-col bg-zinc-50 dark:bg-zinc-950 transition-colors duration-200">
      {/* Sonner notifications layout */}
      <Toaster 
        theme={theme} 
        position="top-right" 
        richColors 
        closeButton 
        toastOptions={{
          style: {
            borderRadius: '12px',
          }
        }}
      />
      
      {/* Navigation Header */}
      <Header />

      {/* Main View Transition Stage */}
      <main className="flex-grow flex flex-col">
        {activeView === 'landing' && <Landing />}
        {activeView === 'dashboard' && <Dashboard />}
        {activeView === 'editor' && <Editor />}
        {(activeView === 'login' || activeView === 'register') && <AuthPage />}
      </main>

      {/* Persistent Footer */}
      <Footer />
    </div>
  );
}
