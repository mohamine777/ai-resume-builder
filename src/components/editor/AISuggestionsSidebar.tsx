/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  X, 
  Copy, 
  Check, 
  Briefcase, 
  FileText, 
  Plus, 
  RefreshCw, 
  ArrowRight,
  TrendingUp,
  Cpu,
  BookmarkPlus
} from 'lucide-react';
import { Resume, Experience } from '../../types';
import { toast } from 'sonner';

interface AISuggestionsSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  resume: Resume;
  updateResume: (id: string, updates: Partial<Resume>) => void;
  targetTitle: string;
}

interface SuggestionItem {
  text: string;
  explanation: string;
}

export default function AISuggestionsSidebar({
  isOpen,
  onClose,
  resume,
  updateResume,
  targetTitle
}: AISuggestionsSidebarProps) {
  // Loading & cache states
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [loadingExpId, setLoadingExpId] = useState<string | null>(null);
  
  const [summarySuggestions, setSummarySuggestions] = useState<SuggestionItem[]>([]);
  // Map of Experience ID -> SuggestionItem[]
  const [experienceSuggestions, setExperienceSuggestions] = useState<Record<string, SuggestionItem[]>>({});
  
  // Copied item flags for user feedback
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(text);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopiedText(null), 2000);
  };

  const getSummarySuggestions = async () => {
    const textToAnalyze = resume.content.professionalSummary || '';
    if (!textToAnalyze.trim()) {
      toast.error('Please draft a basic Professional Summary or pitch first.');
      return;
    }

    setLoadingSummary(true);
    const toastId = toast.loading('Gemini is tailoring new professional summary formulations...');

    try {
      const response = await fetch('/api/suggestions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'summary',
          text: textToAnalyze,
          title: targetTitle || resume.content.targetTitle
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Failed to get suggestions.');
      }

      const result = await response.json();
      setSummarySuggestions(result.suggestions || []);
      toast.success('Summary alternatives crafted successfully!', { id: toastId });
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || 'Error compiling suggestions.', { id: toastId });
    } finally {
      setLoadingSummary(false);
    }
  };

  const getExperienceSuggestions = async (exp: Experience) => {
    const textToAnalyze = exp.responsibilities || '';
    if (!textToAnalyze.trim()) {
      toast.error('Please add some basic responsibilities or tasks to analyze.');
      return;
    }

    setLoadingExpId(exp.id);
    const toastId = toast.loading(`Gemini is aligning role responsibilities with STAR metrics...`);

    try {
      const response = await fetch('/api/suggestions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'experience',
          text: textToAnalyze,
          title: targetTitle || resume.content.targetTitle,
          meta: {
            position: exp.position,
            companyName: exp.companyName
          }
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Failed to craft experience bullets.');
      }

      const result = await response.json();
      setExperienceSuggestions(prev => ({
        ...prev,
        [exp.id]: result.suggestions || []
      }));
      toast.success('STAR bullet suggestions computed!', { id: toastId });
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || 'Error generating experience bullets.', { id: toastId });
    } finally {
      setLoadingExpId(null);
    }
  };

  const applySummary = (suggestedText: string) => {
    const originalText = resume.content.professionalSummary;
    updateResume(resume.id, {
      content: {
        ...resume.content,
        professionalSummary: suggestedText
      }
    });
    toast.success('Professional summary updated with selection!');
  };

  const applyExperienceBullets = (expId: string, bullets: SuggestionItem[], mode: 'replace' | 'append') => {
    const experienceList = [...(resume.content.experience || [])];
    const expIdx = experienceList.findIndex(e => e.id === expId);
    if (expIdx === -1) return;

    const formattedBullets = bullets.map(b => `• ${b.text}`).join('\n');
    let updatedText = '';

    if (mode === 'append') {
      const current = experienceList[expIdx].responsibilities || '';
      updatedText = current.trim() ? `${current}\n\n${formattedBullets}` : formattedBullets;
    } else {
      updatedText = formattedBullets;
    }

    experienceList[expIdx] = {
      ...experienceList[expIdx],
      responsibilities: updatedText
    };

    updateResume(resume.id, {
      content: {
        ...resume.content,
        experience: experienceList
      }
    });

    toast.success(`Work history responsibilities updated successfully!`);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop blur effect overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-zinc-950/80 z-[80] cursor-pointer backdrop-blur-[2px]"
          />

          {/* Right Sliding Sidebar Drawer */}
          <motion.div
            id="ai-suggestions-sidebar"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="fixed right-0 top-0 bottom-0 w-full sm:w-[480px] bg-white dark:bg-zinc-900 border-l border-zinc-200 dark:border-zinc-800 shadow-2xl z-[90] flex flex-col h-full font-sans text-left text-zinc-800 dark:text-zinc-200"
          >
            {/* Header section with sparkles branding */}
            <div className="p-4 border-b border-zinc-150 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1 px-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/50">
                  <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400 animate-pulse" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-sm tracking-wide text-zinc-900 dark:text-zinc-50 flex items-center gap-1.5">
                    AISuggestions Sidebar
                  </h3>
                  <p className="text-[10px] text-zinc-400 dark:text-zinc-500 font-mono">Gemini real-time editor co-pilot</p>
                </div>
              </div>

              <button
                id="close-sidebar-btn"
                onClick={onClose}
                className="p-1.5 rounded-lg text-zinc-400 dark:text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors"
                title="Close AI Sidebar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Container of Suggestions tabs/cards */}
            <div className="flex-1 overflow-y-auto p-4 space-y-6">
              {/* Context bar */}
              <div className="p-3 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100/50 dark:border-indigo-900/40 flex items-start gap-2.5">
                <Cpu className="w-4 h-4 text-indigo-500 mt-0.5 shrink-0" />
                <div className="text-xs">
                  <p className="font-semibold text-indigo-900 dark:text-indigo-300">Target Role: <span className="font-mono">{targetTitle || resume.content.targetTitle || 'Not selected'}</span></p>
                  <p className="text-indigo-500/80 text-[10px] mt-0.5">Gemini uses your target role context and input text to optimize formulations matching standard ATS rules.</p>
                </div>
              </div>

              {/* SECTION A: PROFESSIONAL SUMMARY BUILDER */}
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-2">
                  <h4 className="text-xs font-bold font-mono text-zinc-400 dark:text-zinc-500 uppercase tracking-widest flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-indigo-500" /> Summary Optimization
                  </h4>
                  <button
                    disabled={loadingSummary}
                    onClick={getSummarySuggestions}
                    className="text-[10px] bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold py-1 px-2.5 rounded-lg transition-all active:scale-95 flex items-center gap-1 shadow-sm shadow-indigo-500/10"
                  >
                    {loadingSummary ? (
                      <RefreshCw className="w-3 h-3 animate-spin" />
                    ) : (
                      <Sparkles className="w-3 h-3" />
                    )}
                    <span>Optimize Summary</span>
                  </button>
                </div>

                {/* Local drafting preview */}
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-zinc-400 dark:text-zinc-600 uppercase font-mono block">Current Summary Draft</label>
                  <p className="text-xs bg-zinc-50 dark:bg-zinc-950 p-2.5 rounded-lg border border-zinc-200/40 dark:border-zinc-800/60 leading-relaxed text-zinc-600 dark:text-zinc-400 max-h-24 overflow-y-auto whitespace-pre-wrap text-justify">
                    {resume.content.professionalSummary || <span className="italic text-zinc-400">No professional summary entered. Draft something in 'Summary & Goals' step to analyze.</span>}
                  </p>
                </div>

                {/* Suggestions stack rendering */}
                <AnimatePresence>
                  {summarySuggestions.length > 0 && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-2.5 pt-1"
                    >
                      <h5 className="text-[9px] font-bold text-indigo-600 dark:text-indigo-400 tracking-wider uppercase font-mono block">Gemini Tailored Formulations</h5>
                      {summarySuggestions.map((sug, idx) => (
                        <div 
                          key={idx} 
                          className="bg-white dark:bg-zinc-950 p-3 rounded-xl border border-indigo-100/60 dark:border-indigo-900/40 hover:border-indigo-300 dark:hover:border-indigo-800 transition-all shadow-sm space-y-2 text-left group"
                        >
                          <p className="text-[11px] leading-relaxed text-zinc-700 dark:text-zinc-300 text-justify font-sans whitespace-pre-wrap">
                            {sug.text}
                          </p>
                          <div className="pt-2 flex items-center justify-between border-t border-zinc-100 dark:border-zinc-800/80">
                            <span className="text-[9px] font-mono font-medium text-emerald-600 dark:text-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 px-2 py-0.5 rounded-md">
                              ✦ {sug.explanation}
                            </span>
                            <div className="flex gap-1.5">
                              <button
                                onClick={() => handleCopy(sug.text)}
                                className="p-1 rounded bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors"
                                title="Copy alternative"
                              >
                                {copiedText === sug.text ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                              </button>
                              <button
                                onClick={() => applySummary(sug.text)}
                                className="text-[10px] text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 font-bold px-2 py-1 rounded transition-colors flex items-center gap-0.5"
                              >
                                <Check className="w-2.5 h-2.5" /> Apply
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* SECTION B: EXPERIENCE / WORK HISTORY BULLET REFINER */}
              <div className="space-y-3 pt-2">
                <div className="border-b border-zinc-100 dark:border-zinc-800 pb-2">
                  <h4 className="text-xs font-bold font-mono text-zinc-400 dark:text-zinc-500 uppercase tracking-widest flex items-center gap-1.5">
                    <Briefcase className="w-3.5 h-3.5 text-indigo-500" /> Work History Bullet Improver
                  </h4>
                  <p className="text-[10px] text-zinc-450 dark:text-zinc-500 mt-1 leading-snug">
                    Convert normal task descriptions into hyper-optimized achievement bullets conforming to the STAR/XYZ format.
                  </p>
                </div>

                {resume.content.experience && resume.content.experience.length > 0 ? (
                  <div className="space-y-4">
                    {resume.content.experience.map((exp) => {
                      const suggestionsList = experienceSuggestions[exp.id] || [];
                      const isLoadingThis = loadingExpId === exp.id;
                      
                      return (
                        <div 
                          key={exp.id} 
                          className="p-3 bg-zinc-50 dark:bg-zinc-950 rounded-xl border border-zinc-200/60 dark:border-zinc-800/60 space-y-2.5"
                        >
                          {/* Experience metadata */}
                          <div className="flex items-start justify-between gap-2 border-b border-zinc-100 dark:border-zinc-900/80 pb-2">
                            <div>
                              <h5 className="text-xs font-bold text-zinc-850 dark:text-zinc-100 leading-none">
                                {exp.position || 'Role Position'}
                              </h5>
                              <span className="text-[10px] text-zinc-400 dark:text-zinc-500 font-medium">
                                @ {exp.companyName || 'Employer'}
                              </span>
                            </div>
                            
                            <button
                              disabled={!!loadingExpId}
                              onClick={() => getExperienceSuggestions(exp)}
                              className="text-[9px] bg-zinc-150 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 disabled:opacity-50 text-zinc-700 dark:text-zinc-300 font-bold py-1 px-2.5 rounded-lg transition-all active:scale-95 flex items-center gap-1.5 border border-zinc-200/40 dark:border-zinc-800/80"
                            >
                              {isLoadingThis ? (
                                <RefreshCw className="w-2.5 h-2.5 animate-spin" />
                              ) : (
                                <Sparkles className="w-2.5 h-2.5 text-indigo-500" />
                              )}
                              <span>STAR Refine</span>
                            </button>
                          </div>

                          {/* Current responsibilities brief */}
                          <div className="space-y-1">
                            <span className="text-[8px] font-bold text-zinc-400 tracking-wider uppercase font-mono">Current draft Text</span>
                            <p className="text-[10px] text-zinc-500 dark:text-zinc-400 leading-normal line-clamp-3 overflow-hidden text-ellipsis whitespace-pre-wrap">
                              {exp.responsibilities || <span className="italic">No descriptions entered.</span>}
                            </p>
                          </div>

                          {/* Suggested lists */}
                          <AnimatePresence>
                            {suggestionsList.length > 0 && (
                              <motion.div 
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                className="space-y-2 pt-2 border-t border-zinc-100 dark:border-zinc-900"
                              >
                                <span className="text-[9px] font-bold font-mono text-indigo-600 dark:text-indigo-400 tracking-wider uppercase block">Optimized Accomplishment Bullets</span>
                                
                                <div className="space-y-2">
                                  {suggestionsList.map((bulletsug, bulletidx) => (
                                    <div 
                                      key={bulletidx}
                                      className="p-2 bg-white dark:bg-zinc-900 rounded-lg border border-indigo-50/70 dark:border-indigo-950/40 space-y-1 text-left relative group/bullet"
                                    >
                                      <p className="text-[10.5px] leading-relaxed text-zinc-600 dark:text-zinc-300 text-justify">
                                        • {bulletsug.text}
                                      </p>
                                      <div className="flex items-center justify-between text-[8px] border-t border-zinc-50 dark:border-zinc-800/60 pt-1 mt-1 font-mono">
                                        <span className="text-emerald-600 dark:text-emerald-500 font-medium bg-emerald-50 dark:bg-emerald-900/10 px-1 py-0.2 rounded">
                                          {bulletsug.explanation}
                                        </span>
                                        <button
                                          onClick={() => handleCopy(`• ${bulletsug.text}`)}
                                          className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors flex items-center gap-0.5"
                                        >
                                          Copy <Copy className="w-2.5 h-2.5" />
                                        </button>
                                      </div>
                                    </div>
                                  ))}
                                </div>

                                <div className="pt-2 flex items-center justify-end gap-1.5">
                                  <button
                                    onClick={() => applyExperienceBullets(exp.id, suggestionsList, 'append')}
                                    className="text-[9px] bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-bold px-2 py-1.5 rounded-lg border border-zinc-200/40 dark:border-zinc-800/60 transition-colors flex items-center gap-1"
                                  >
                                    <Plus className="w-2.5 h-2.5 text-indigo-500" />
                                    <span>Append suggestions</span>
                                  </button>
                                  <button
                                    onClick={() => applyExperienceBullets(exp.id, suggestionsList, 'replace')}
                                    className="text-[9px] bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1 shadow-md shadow-indigo-600/10"
                                  >
                                    <Check className="w-2.5 h-2.5" />
                                    <span>Overwrite list</span>
                                  </button>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-6 text-center border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl space-y-2">
                    <Briefcase className="w-6 h-6 mx-auto text-zinc-300 dark:text-zinc-700" />
                    <p className="text-xs text-zinc-400 leading-normal">No professional experiences added to the resume workspace yet.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Sidebar footer hint */}
            <div className="p-3 border-t border-zinc-150 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/60 text-[9px] text-zinc-400 dark:text-zinc-500 flex items-center justify-between font-mono">
              <span className="flex items-center gap-1">
                <Cpu className="w-3 h-3 text-indigo-500" /> Powered by Gemini LLM
              </span>
              <span>v1.2 (Agentic)</span>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
