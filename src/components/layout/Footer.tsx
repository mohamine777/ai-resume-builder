/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Sparkles, Heart } from 'lucide-react';
import { useUIStore } from '../../store/useUIStore';

export default function Footer() {
  const { setActiveView } = useUIStore();

  const currentYear = new Date().getFullYear();

  return (
    <footer id="main-app-footer" className="border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 mt-auto">
      <div className="max-w-7xl mx-auto px-6 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-12">
          {/* Brand Col */}
          <div className="md:col-span-1 space-y-4">
            <button
              onClick={() => setActiveView('landing')}
              className="flex items-center gap-2 cursor-pointer focus:outline-none"
            >
              <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-600 text-white shadow-sm shadow-indigo-500/10">
                <Sparkles className="w-4.5 h-4.5" />
              </div>
              <span className="font-display font-bold text-lg tracking-tight text-zinc-900 dark:text-zinc-50">
                Resu<span className="text-indigo-600 dark:text-indigo-400">Craft</span>
              </span>
            </button>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm leading-relaxed max-w-sm">
              Design production-grade resumes built on verified ATS standards. Optimize instantly with Gemini AI.
            </p>
          </div>

          {/* Product Col */}
          <div>
            <h3 className="text-zinc-900 dark:text-zinc-100 font-semibold text-sm tracking-tight mb-4">Product</h3>
            <ul className="space-y-2 text-sm text-zinc-500 dark:text-zinc-400">
              <li>
                <button onClick={() => setActiveView('editor')} className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  Resume Builder
                </button>
              </li>
              <li>
                <button onClick={() => setActiveView('landing')} className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  ATS Optimizer
                </button>
              </li>
              <li>
                <a href="#templates" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  Templates Preview
                </a>
              </li>
            </ul>
          </div>

          {/* Company Col */}
          <div>
            <h3 className="text-zinc-900 dark:text-zinc-100 font-semibold text-sm tracking-tight mb-4">Company</h3>
            <ul className="space-y-2 text-sm text-zinc-500 dark:text-zinc-400">
              <li>
                <a href="#" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">About Us</a>
              </li>
              <li>
                <a href="#" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Privacy Policy</a>
              </li>
              <li>
                <a href="#" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Terms of Service</a>
              </li>
            </ul>
          </div>

          {/* Resources Col */}
          <div>
            <h3 className="text-zinc-900 dark:text-zinc-100 font-semibold text-sm tracking-tight mb-4">Support & Social</h3>
            <ul className="space-y-2 text-sm text-zinc-500 dark:text-zinc-400">
              <li>
                <span className="text-xs px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 font-mono">
                  All Systems Operational
                </span>
              </li>
              <li>
                <a href="mailto:support@resucraft.io" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  support@resucraft.io
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-zinc-200 dark:border-zinc-800/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-400 dark:text-zinc-500 font-sans">
          <p>© {currentYear} ResuCraft. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Engineered with <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" /> & AI.
          </p>
        </div>
      </div>
    </footer>
  );
}
