/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Mail, Lock, User, Eye, EyeOff, Sparkles, ArrowRight } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useUIStore } from '../../store/useUIStore';
import { toast } from 'sonner';

export default function AuthPage() {
  const { login, register } = useAuth();
  const { activeView, setActiveView } = useUIStore();
  
  // Decide initial mode based on whether the user navigated to 'register' or 'login'
  const [isLoginMode, setIsLoginMode] = useState(activeView === 'login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const toggleMode = () => {
    setIsLoginMode(!isLoginMode);
    setFormError(null);
    setEmail('');
    setPassword('');
    setFullName('');
    setActiveView(!isLoginMode ? 'login' : 'register');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // Simple validation
    if (!email || !password) {
      setFormError('Please fill in all required fields.');
      return;
    }
    if (password.length < 6) {
      setFormError('Password must be at least 6 characters long.');
      return;
    }
    if (!isLoginMode && !fullName) {
      setFormError('Please enter your full name.');
      return;
    }

    setIsSubmitting(true);
    const toastId = toast.loading(isLoginMode ? 'Signing in...' : 'Creating your account...', {
      position: 'top-right',
    });

    try {
      if (isLoginMode) {
        await login(email, password);
        toast.success('Welcome back!', {
          id: toastId,
          description: 'Successfully signed in to your account.',
        });
      } else {
        await register(email, password, fullName);
        toast.success('Account created!', {
          id: toastId,
          description: 'Successfully registered and signed in.',
        });
      }
      // Redirect to dashboard on successful auth
      setActiveView('dashboard');
    } catch (err: any) {
      const errMsg = err.message || 'An error occurred during authentication.';
      setFormError(errMsg);
      toast.error('Authentication Failed', {
        id: toastId,
        description: errMsg,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex-grow flex items-center justify-center min-h-[calc(100vh-140px)] px-4 py-12 bg-gradient-to-b from-zinc-50 to-zinc-100 dark:from-zinc-950 dark:to-zinc-900 transition-colors duration-200">
      <div className="w-full max-w-md">
        {/* Brand/Accent Header */}
        <div className="text-center mb-8 animate-fade-in">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-indigo-600 text-white shadow-xl shadow-indigo-500/25 mb-4">
            <Sparkles className="w-6 h-6" />
          </div>
          <h2 className="text-3xl font-display font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
            {isLoginMode ? 'Welcome back' : 'Create your account'}
          </h2>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            {isLoginMode ? 'Optimize your resume using Gemini AI' : 'Start building professional resumes in minutes'}
          </p>
        </div>

        {/* Card Shell */}
        <div className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl border border-zinc-200/50 dark:border-zinc-800/50 shadow-2xl rounded-3xl p-8 relative overflow-hidden transition-all duration-300">
          {/* Subtle design element: Glowing circle in top corner */}
          <div className="absolute -top-12 -right-12 w-24 h-24 bg-indigo-500/10 dark:indigo-400/10 rounded-full blur-2xl pointer-events-none" />
          
          <form onSubmit={handleSubmit} className="space-y-5 relative z-10">
            {formError && (
              <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-200/50 dark:border-red-800/30 text-xs font-medium text-red-600 dark:text-red-400 animate-shake">
                {formError}
              </div>
            )}

            {/* Full Name field (Register only) */}
            {!isLoginMode && (
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Full Name</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-400 group-focus-within:text-indigo-500 transition-colors">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="John Doe"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/30 text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:focus:border-indigo-500 transition-all duration-200 text-sm"
                  />
                </div>
              </div>
            )}

            {/* Email Address */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Email Address</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-400 group-focus-within:text-indigo-500 transition-colors">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/30 text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:focus:border-indigo-500 transition-all duration-200 text-sm"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">Password</label>
                {isLoginMode && (
                  <button
                    type="button"
                    onClick={() => {
                      toast.info("Password reset via JWT is not configured. Register a new account if needed!", {
                        duration: 4000,
                      });
                    }}
                    className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline hover:text-indigo-700 focus:outline-none"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-400 group-focus-within:text-indigo-500 transition-colors">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/30 text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:focus:border-indigo-500 transition-all duration-200 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 focus:outline-none"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] disabled:scale-100 disabled:opacity-50 text-white font-semibold text-sm transition-all duration-200 shadow-lg shadow-indigo-500/20 cursor-pointer mt-2"
            >
              {isSubmitting ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>{isLoginMode ? 'Sign In' : 'Create Account'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Toggle View */}
          <div className="mt-6 text-center text-sm relative z-10 border-t border-zinc-150 dark:border-zinc-800 pt-6">
            <span className="text-zinc-500 dark:text-zinc-500">
              {isLoginMode ? "Don't have an account? " : "Already have an account? "}
            </span>
            <button
              onClick={toggleMode}
              className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline hover:text-indigo-700 focus:outline-none"
            >
              {isLoginMode ? 'Create one now' : 'Sign in instead'}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
