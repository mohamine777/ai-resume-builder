/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { 
  Sparkles, 
  FileText, 
  Play, 
  Cpu, 
  CheckCircle2, 
  ArrowRight, 
  Zap, 
  ShieldCheck, 
  Star, 
  ChevronDown, 
  Award,
  Layers,
  Search,
  PenTool
} from 'lucide-react';
import { useState } from 'react';
import { useUIStore } from '../../store/useUIStore';
import { useAuth } from '../../hooks/useAuth';
import { toast } from 'sonner';

export default function Landing() {
  const { setActiveView } = useUIStore();
  const { user } = useAuth();
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  const startCTA = () => {
    if (user) {
      setActiveView('dashboard');
    } else {
      setActiveView('login');
    }
  };

  const FAQS = [
    {
      q: 'Is ResuCraft really ATS-compliant?',
      a: 'Absolutely. We design our templates targeting parsed data guidelines (chronological & functional models). Our export creates structural machine-selectable text PDFs using real vector primitives instead of basic layout images, guaranteed to score highly on ATS scanners.'
    },
    {
      q: 'How does the Gemini AI integration assist me?',
      a: 'The builder runs Gemini 1.5 Flash to automatically rewrite dense summaries, suggest robust STAR experience bullet accomplishments (Situation, Task, Action, Result), recommend missing keywords, and assign real-time score indicators to help pass filters.'
    },
    {
      q: 'Is there a limit to how many resumes I can build?',
      a: 'ResuCraft supports unlimited local iterations. Registered accounts can sync multiple active variations on our secure Supabase database to target different industry branches.'
    },
    {
      q: 'Can I change templates on the fly?',
      a: 'Yes, our Template Switcher allows swapping between Modern (Sidebar layout), Professional (Classic corporate model), and Minimal templates instantly without losing any input fields or current AI modifications.'
    },
    {
      q: 'How does the circular ATS Gauge evaluate scoring?',
      a: 'The scoring gauge checks your resume structure, contact clarity, work description character density, and presence of mandatory fields, mapping suggestions exactly into numbered lists you can toggle.'
    },
    {
      q: 'Is my professional data secure?',
      a: 'Yes, because we believe you own your professional presence. All profile tables are protected with strict Postgres Row Level Security (RLS) rules so that only verified, logged-in owners can view, update, or remove database rows.'
    }
  ];

  const FEATURES = [
    {
      icon: <Cpu className="w-5 h-5 text-indigo-500" />,
      title: 'Gemini-Powered Optimization',
      desc: 'Let advanced neural models rewrite sentences, draft technical skills recommendations, and propose achievements.'
    },
    {
      icon: <Award className="w-5 h-5 text-indigo-500" />,
      title: 'Real-time ATS Scoring',
      desc: 'Animate a circular SVG gauge built to check keyword match, character lengths, and list completeness instantly.'
    },
    {
      icon: <Layers className="w-5 h-5 text-indigo-500" />,
      title: 'Seamless Swapping',
      desc: 'Single-click shifting between Modern, Minimal, and Professional templates. Your fields transfer beautifully.'
    },
    {
      icon: <ShieldCheck className="w-5 h-5 text-indigo-500" />,
      title: 'Durable Syncing',
      desc: 'Built on persistent Supabase database security rules, preserving history against cookie clearing or session drops.'
    },
    {
      icon: <FileText className="w-5 h-5 text-indigo-500" />,
      title: 'True Vector PDF Output',
      desc: 'Never export layout images. Get pristine, selectable text PDFs ready for computerized scrapers.'
    },
    {
      icon: <Zap className="w-5 h-5 text-indigo-500" />,
      title: 'Instant Production Speed',
      desc: 'No heavy backend processes or loaded frames. Pure local state management and quick responsive edits.'
    }
  ];

  return (
    <div className="radial-mesh min-h-screen flex flex-col font-sans overflow-x-hidden">
      
      {/* Hero Section */}
      <section className="relative min-h-[calc(100vh-80px)] flex flex-col justify-center max-w-7xl mx-auto px-6 py-12 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Hero Left Content */}
          <div className="lg:col-span-7 space-y-8 text-left">
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200/50 dark:border-indigo-800/50 rounded-full text-indigo-600 dark:text-indigo-400 text-xs font-semibold uppercase tracking-wider"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>✨ AI-Powered Resume Builder</span>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="space-y-4"
            >
              <h1 className="font-display font-bold text-4xl sm:text-5xl md:text-6xl tracking-tight text-zinc-900 dark:text-zinc-50 leading-none">
                Craft pristine resumes.<br />
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 dark:from-indigo-400 dark:via-purple-400 dark:to-pink-400">
                  Optimized for ATS success.
                </span>
              </h1>
              <p className="text-zinc-600 dark:text-zinc-400 text-lg md:text-xl leading-relaxed max-w-2xl font-sans font-normal">
                Avoid generic templates. Build an authoritative job search tool with native AI-powered keyword analysis, instant template switching, and machine-readable vector exports.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="flex flex-wrap items-center gap-4"
            >
              <button
                onClick={startCTA}
                className="group flex items-center gap-2 px-6 py-3.5 bg-indigo-600 hover:bg-indigo-700 active:scale-95 transition-all duration-200 rounded-xl text-white font-medium text-base shadow-lg shadow-indigo-500/20 cursor-pointer"
              >
                <span>Get Started Now</span>
                <ArrowRight className="w-4.5 h-4.5 group-hover:translate-x-1 transition-transform" />
              </button>
              <button
                onClick={startCTA}
                className="flex items-center gap-2 px-6 py-3.5 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-700 dark:text-zinc-300 font-medium text-base transition-colors"
              >
                <Play className="w-4 h-4 fill-current text-zinc-500" />
                <span>Try Sandbox Creator</span>
              </button>
            </motion.div>

            {/* Social Trust */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.8 }}
              className="flex items-center gap-3 pt-4 border-t border-zinc-200/50 dark:border-zinc-800/40"
            >
              <div className="flex -space-x-2">
                <img className="w-8 h-8 rounded-full border-2 border-white dark:border-zinc-950" src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&fit=crop&q=80" alt="Job Seeker" />
                <img className="w-8 h-8 rounded-full border-2 border-white dark:border-zinc-950" src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&fit=crop&q=80" alt="Job Seeker" />
                <img className="w-8 h-8 rounded-full border-2 border-white dark:border-zinc-950" src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&fit=crop&q=80" alt="Job Seeker" />
              </div>
              <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                <div className="flex items-center text-amber-500 mb-0.5">
                  <Star className="w-3 h-3 fill-current" />
                  <Star className="w-3 h-3 fill-current" />
                  <Star className="w-3 h-3 fill-current" />
                  <Star className="w-3 h-3 fill-current" />
                  <Star className="w-3 h-3 fill-current" />
                </div>
                Trusted by 10,000+ engineers, designers & product leaders
              </div>
            </motion.div>
          </div>

          {/* Hero Right Floating Mockup */}
          <div className="lg:col-span-5 flex justify-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, rotate: 1 }}
              animate={{ opacity: 1, scale: 1, rotate: -2 }}
              whileHover={{ rotate: 0, scale: 1.02 }}
              transition={{ duration: 0.7, type: 'spring' }}
              className="relative p-3 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl shadow-indigo-500/5 max-w-sm w-full"
            >
              <div className="p-4 bg-zinc-50 dark:bg-zinc-950 rounded-xl space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase tracking-widest font-mono text-zinc-400">Modern Template Preview</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold border border-emerald-500/20">
                    ATS 98%
                  </span>
                </div>
                
                <div className="h-4 w-2/3 bg-indigo-200 dark:bg-indigo-950 rounded" />
                <div className="h-2 w-full bg-zinc-200 dark:bg-zinc-800 rounded" />
                <div className="h-2 w-5/6 bg-zinc-200 dark:bg-zinc-800 rounded" />

                <div className="border-t border-zinc-200 dark:border-zinc-800/80 pt-4 space-y-3">
                  <div className="h-3 w-1/3 bg-indigo-100 dark:bg-indigo-950/50 rounded" />
                  <div className="grid grid-cols-2 gap-2">
                    <div className="h-2 bg-zinc-200 dark:bg-zinc-800 rounded" />
                    <div className="h-2 bg-zinc-200 dark:bg-zinc-800 rounded" />
                    <div className="h-2 bg-zinc-200 dark:bg-zinc-800 rounded" />
                    <div className="h-2 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" />
                  </div>
                </div>

                <div className="pt-2 flex justify-between items-center text-[10px] font-semibold text-zinc-400 dark:text-zinc-500">
                  <span>2 Pages Standard</span>
                  <span>Selectable Text PDF</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features: Dark Section */}
      <section className="bg-zinc-950 text-white py-20 px-6 border-y border-zinc-900">
        <div className="max-w-7xl mx-auto space-y-16">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <h2 className="font-display font-bold text-3xl md:text-4xl text-white tracking-tight">
              A comprehensive toolkit for optimization
            </h2>
            <p className="text-zinc-400 leading-relaxed font-sans text-sm md:text-base">
              Say goodbye to guesswork. Built with modern UI cards, real-time validations, and advanced AI suggestions.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((feat, idx) => (
              <motion.div
                key={idx}
                whileInView={{ opacity: 1, y: 0 }}
                initial={{ opacity: 0, y: 15 }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                viewport={{ once: true }}
                className="p-6 rounded-2xl border border-zinc-800/60 bg-zinc-900/40 hover:bg-zinc-900/70 hover:border-zinc-700/60 transition-all duration-200 text-left space-y-4"
              >
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                  {feat.icon}
                </div>
                <h3 className="font-display font-semibold text-lg text-white tracking-tight">{feat.title}</h3>
                <p className="text-zinc-400 text-sm leading-relaxed">{feat.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Templates Preview */}
      <section id="templates" className="py-20 px-6 max-w-7xl mx-auto space-y-16">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <h2 className="font-display font-bold text-3xl md:text-4xl text-zinc-900 dark:text-zinc-50 tracking-tight">
            Designed by recruiters, polished to code
          </h2>
          <p className="text-zinc-500 dark:text-zinc-400 leading-relaxed text-sm">
            Swap instantly between chronological layouts carefully configured to fit single page restrictions if requested.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Modern Card */}
          <div className="group rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-sm hover:shadow-xl transition-all duration-300">
            <div className="aspect-[3/4] rounded-xl bg-zinc-100 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800/50 p-4 overflow-hidden relative">
              <div className="grid grid-cols-12 h-all gap-2 opacity-80 h-full">
                <div className="col-span-4 bg-indigo-500/10 h-full rounded flex flex-col justify-start p-2 gap-2">
                  <div className="w-4 h-4 rounded-full bg-indigo-300 dark:bg-indigo-600" />
                  <div className="h-2 bg-zinc-300 dark:bg-zinc-700 rounded w-full" />
                  <div className="h-2 bg-zinc-300 dark:bg-zinc-700 rounded w-4/5" />
                  <div className="h-2 bg-zinc-300 dark:bg-zinc-700 rounded w-5/6" />
                </div>
                <div className="col-span-8 flex flex-col justify-start p-2 gap-2">
                  <div className="h-3 bg-zinc-300 dark:bg-zinc-700 rounded w-1/2" />
                  <div className="h-1 bg-zinc-200 dark:bg-zinc-800 rounded w-full" />
                  <div className="h-1 bg-zinc-200 dark:bg-zinc-800 rounded w-5/6" />
                  <div className="h-1 bg-zinc-200 dark:bg-zinc-800 rounded w-4/5" />
                </div>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <span className="font-semibold text-zinc-900 dark:text-zinc-100">Modern Layout</span>
              <span className="text-[10px] tracking-wide uppercase px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-bold border border-indigo-500/20">
                Two-Column
              </span>
            </div>
          </div>

          {/* Professional Card */}
          <div className="group rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-sm hover:shadow-xl transition-all duration-300">
            <div className="aspect-[3/4] rounded-xl bg-zinc-100 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800/50 p-4 overflow-hidden relative">
              <div className="flex flex-col h-all gap-2 opacity-80 h-full p-2">
                <div className="flex flex-col items-center justify-start gap-1 pb-2 border-b border-zinc-200 dark:border-zinc-800">
                  <div className="h-3 bg-zinc-400 dark:bg-zinc-600 rounded w-1/3" />
                  <div className="h-1.5 bg-zinc-300 dark:bg-zinc-700 rounded w-1/2 animate-pulse" />
                </div>
                <div className="h-2 bg-zinc-300 dark:bg-zinc-700 rounded w-1/4 mt-2" />
                <div className="h-1 bg-zinc-200 dark:bg-zinc-800 rounded w-full" />
                <div className="h-1 bg-zinc-200 dark:bg-zinc-800 rounded w-4/5" />
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <span className="font-semibold text-zinc-900 dark:text-zinc-100">Professional Layout</span>
              <span className="text-[10px] tracking-wide uppercase px-2 py-0.5 rounded bg-zinc-500/10 text-zinc-600 dark:text-zinc-400 font-bold border border-zinc-500/20">
                Single-Column Classic
              </span>
            </div>
          </div>

          {/* Minimal Card */}
          <div className="group rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-sm hover:shadow-xl transition-all duration-300">
            <div className="aspect-[3/4] rounded-xl bg-zinc-100 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800/50 p-4 overflow-hidden relative">
              <div className="flex flex-col h-all gap-2 opacity-85 h-full p-2">
                <div className="flex items-center justify-between pb-2">
                  <div className="h-3.5 bg-zinc-400 dark:bg-zinc-600 rounded w-1/4" />
                  <div className="h-2 bg-zinc-300 dark:bg-zinc-700 rounded w-1/3" />
                </div>
                <div className="h-2 bg-zinc-300 dark:bg-zinc-700 rounded w-1/5 my-1" />
                <div className="h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded w-full" />
                <div className="h-1.5 bg-zinc-200 dark:bg-zinc-800 rounded w-3/4" />
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <span className="font-semibold text-zinc-900 dark:text-zinc-100">Minimalist Layout</span>
              <span className="text-[10px] tracking-wide uppercase px-2 py-0.5 rounded bg-purple-500/10 text-purple-600 dark:text-purple-400 font-bold border border-purple-500/20">
                Max Whitespace
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-6 bg-zinc-100/50 dark:bg-zinc-900/30 border-y border-zinc-200 dark:border-zinc-900">
        <div className="max-w-7xl mx-auto space-y-16">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <h2 className="font-display font-bold text-3xl md:text-4xl text-zinc-900 dark:text-zinc-50 tracking-tight">
              Create an administrative-ready presence in minutes
            </h2>
            <p className="text-zinc-500 dark:text-zinc-400 font-sans text-sm">
              We guide you through structured, non-ambiguous step components to yield high conversions.
            </p>
          </div>

          <div className="relative grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Connector Line in Desktop */}
            <div className="hidden md:block absolute top-[44px] left-[12%] right-[12%] h-[2px] bg-zinc-200 dark:bg-zinc-800 z-0" />

            {[
              { num: '01', title: 'Input Essentials', desc: 'Cover contact information, experience achievements, techniques, and certifications.' },
              { num: '02', title: 'AI Refinements', desc: 'Call our backend Gemini engine to optimize sentences, missing items, and headers.' },
              { num: '03', title: 'Select Theme', desc: 'Swap immediately between modern modern sidebar styles, classical, or minimalist designs.' },
              { num: '04', title: 'Priscilla Print', desc: 'Download a highly indexed standard PDF document formatted for ATS systems.' }
            ].map((step, idx) => (
              <div key={idx} className="relative z-10 flex flex-col items-center text-center space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm flex items-center justify-center font-display font-bold text-lg text-indigo-600 dark:text-indigo-400">
                  {step.num}
                </div>
                <h3 className="font-semibold text-zinc-900 dark:text-zinc-100 text-base">{step.title}</h3>
                <p className="text-zinc-500 dark:text-zinc-400 text-xs leading-relaxed max-w-[200px] mx-auto">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-6 max-w-7xl mx-auto space-y-16">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <h2 className="font-display font-bold text-3xl md:text-4xl text-zinc-900 dark:text-zinc-50 tracking-tight">
            User Success Stories
          </h2>
          <p className="text-zinc-500 dark:text-zinc-400 leading-relaxed text-sm">
            Hear from industry-leading candidate applications that conquered hiring filters.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              name: 'Sarah Jenkins',
              role: 'Staff Product Manager',
              avatarName: 'Sarah',
              quote: 'Using the ATS Gauge recommendations took me from an 58 to a 94 score. I secured 4 interviews in two weeks, including a major cloud software leader.'
            },
            {
              name: 'Alex Rivera',
              role: 'Senior Frontend Developer',
              avatarName: 'Alex',
              quote: 'The true text-based PDF compilation is phenomenal. Standard recruiters parsed my resume with absolutely zero errors. Highly recommended!'
            },
            {
              name: 'Lydia C.',
              role: 'Data Architect',
              avatarName: 'Lydia',
              quote: 'Instant theme switching allowed me to target classical finance enterprises and casual tech agencies within the exact same day.'
            }
          ].map((t, idx) => (
            <div key={idx} className="p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm space-y-4 text-left">
              <div className="flex items-center text-amber-500">
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
              </div>
              <p className="text-zinc-600 dark:text-zinc-300 text-sm italic leading-relaxed">
                "{t.quote}"
              </p>
              <div className="flex items-center gap-3 pt-2">
                <img 
                  src={`https://api.dicebear.com/7.x/initials/svg?seed=${t.avatarName}`} 
                  alt={t.name} 
                  className="w-10 h-10 rounded-full border border-zinc-200 dark:border-zinc-800"
                />
                <div>
                  <h4 className="font-semibold text-sm text-zinc-900 dark:text-zinc-100">{t.name}</h4>
                  <p className="text-zinc-400 text-xs">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Accordion Section */}
      <section className="py-20 px-6 bg-zinc-50 dark:bg-zinc-950/40 border-t border-zinc-200 dark:border-zinc-900">
        <div className="max-w-3xl mx-auto space-y-12">
          <div className="text-center space-y-3">
            <h2 className="font-display font-bold text-3xl md:text-4xl text-zinc-900 dark:text-zinc-50 tracking-tight">
              Frequently Asked Questions
            </h2>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm">
              Everything you need to know about ResuCraft AI tools.
            </p>
          </div>

          <div className="space-y-4">
            {FAQS.map((faq, idx) => {
              const isOpen = activeFaq === idx;
              return (
                <div key={idx} className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 transition-colors">
                  <button
                    onClick={() => setActiveFaq(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between text-left focus:outline-none"
                  >
                    <span className="font-semibold text-zinc-900 dark:text-zinc-100 text-sm md:text-base pr-4">
                      {faq.q}
                    </span>
                    <ChevronDown className={`w-4 h-4 text-zinc-400 transition-transform duration-200 shrink-0 ${isOpen ? 'rotate-180 text-indigo-500' : ''}`} />
                  </button>
                  
                  {isOpen && (
                    <div className="mt-3 text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed font-sans pt-2 border-t border-zinc-100 dark:border-zinc-800 animate-slide-down">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-24 px-6 text-center text-white relative overflow-hidden bg-gradient-to-br from-indigo-700 via-indigo-900 to-purple-900 border-t border-indigo-800">
        <div className="absolute inset-0 bg-radial-at-c from-transparent via-zinc-950/50 opacity-60 pointer-events-none" />
        <div className="relative z-10 max-w-4xl mx-auto space-y-8">
          <h2 className="font-display font-medium text-3xl sm:text-4xl md:text-5xl tracking-tight text-white leading-tight">
            Stop waiting for callbacks.<br/>Optimize your application materials today.
          </h2>
          <p className="text-indigo-200 dark:text-zinc-300 leading-relaxed max-w-2xl mx-auto text-base md:text-lg">
            Build your professional identity on clean vector specifications and real data synchronization. Join ResuCraft today for free.
          </p>
          <div className="pt-2">
            <button
              onClick={startCTA}
              className="px-8 py-4 bg-white hover:bg-zinc-50 duration-200 text-indigo-900 font-bold text-lg rounded-2xl shadow-xl shadow-black/10 active:scale-97 transition-all cursor-pointer"
            >
              Start Free Custom Resume
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
