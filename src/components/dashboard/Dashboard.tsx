/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Search, 
  Trash2, 
  Edit3, 
  Clock, 
  Layers, 
  FileCheck2, 
  Database, 
  Activity, 
  Sparkles,
  ArrowRight,
  User,
  ExternalLink,
  ChevronRight,
  TrendingUp
} from 'lucide-react';
import { useResumeStore } from '../../store/useResumeStore';
import { useUIStore } from '../../store/useUIStore';
import { useAuth } from '../../hooks/useAuth';
import { Resume, TemplateType, LanguageProficiency } from '../../types';
import { toast } from 'sonner';

export default function Dashboard() {
  const { 
    resumes, 
    setCurrentResumeId, 
    addResume, 
    deleteResume, 
    searchQuery, 
    setSearchQuery, 
    templateFilter, 
    setTemplateFilter,
    fetchResumes
  } = useResumeStore();
  const { setActiveView } = useUIStore();
  const { user } = useAuth();
  
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  useEffect(() => {
    if (user?.id) {
      fetchResumes(user.id);
    }
  }, [user?.id, fetchResumes]);

  // Filter resumes dynamically based on search query and template
  const filteredResumes = resumes.filter((r) => {
    const matchesSearch = 
      r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.content.targetTitle?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.content.personalInfo.fullName.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesTemplate = templateFilter === 'all' || r.template === templateFilter;
    
    return matchesSearch && matchesTemplate;
  });

  // Dynamic calculations
  const totalResumes = resumes.length;
  const avgAtsScore = totalResumes > 0 
    ? Math.round(resumes.reduce((sum, r) => sum + r.ats_score, 0) / totalResumes) 
    : 0;
  const optimizationCount = resumes.filter(r => r.ats_score >= 80).length;

  // Handle clicking a resume to edit
  const handleEdit = (id: string) => {
    setCurrentResumeId(id);
    setActiveView('editor');
    toast.success('Resume loaded in workspace builder!');
  };

  // Safe delete handler
  const handleDelete = (id: string, title: string) => {
    deleteResume(id);
    setDeleteConfirmId(null);
    toast.error(`"${title}" deleted successfully`, {
      description: 'The record has been clean-purged from memory.',
    });
  };

  // Create empty new resume
  const handleCreateNew = () => {
    if (!user) return;
    const newId = `resume-${Date.now()}`;
    const newResume: Resume = {
      id: newId,
      user_id: user.id,
      title: `Resume Drafting #${resumes.length + 1}`,
      template: 'modern',
      ats_score: 15, // Starts low, guides optimization!
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      content: {
        targetTitle: '',
        personalInfo: {
          fullName: user?.full_name || '',
          email: user?.email || '',
          phone: '',
          location: '',
        },
        education: [],
        skills: {
          technical: [],
          soft: []
        },
        experience: [],
        projects: [],
        languages: []
      },
      ai_analysis: null
    };

    addResume(newResume);
    setCurrentResumeId(newId);
    setActiveView('editor');
    toast.success('Form shell bootstrapped!', {
      description: 'Fill in details to watch the real-time ATS gauge grow.',
    });
  };

  // Helper for human dates
  const formatTimeAgo = (isoString: string) => {
    try {
      const date = new Date(isoString);
      const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
      
      let interval = Math.floor(seconds / 31536000);
      if (interval >= 1) return `${interval}y ago`;
      interval = Math.floor(seconds / 2592000);
      if (interval >= 1) return `${interval}mo ago`;
      interval = Math.floor(seconds / 86400);
      if (interval >= 1) return `${interval}d ago`;
      interval = Math.floor(seconds / 3600);
      if (interval >= 1) return `${interval}h ago`;
      interval = Math.floor(seconds / 60);
      if (interval >= 1) return `${interval}m ago`;
      return 'Just now';
    } catch {
      return 'Recently';
    }
  };

  return (
    <div id="dashboard-view" className="radial-mesh min-h-screen py-10 px-6 font-sans">
      <div className="max-w-7xl mx-auto space-y-10">
        
        {/* Profile Card Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-zinc-200/60 dark:border-zinc-800/60">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900">
                <User className="w-4 h-4" />
              </div>
              <span className="text-xs font-mono font-medium tracking-widest text-[#4f46e5]/80 uppercase">
                Workspaces Center
              </span>
            </div>
            <h1 className="font-display font-bold text-3xl md:text-4xl text-zinc-900 dark:text-zinc-50 tracking-tight leading-none mt-1">
              Welcome back, {user?.full_name?.split(' ')[0] || 'Seeker'}!
            </h1>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm font-sans tracking-tight">
              Manage your persistent resumes, launch AI revisions, and verify machine clarity scores.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${
              user 
                ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border-emerald-200/50 dark:border-emerald-800/40' 
                : 'bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 border-amber-200/50 dark:border-amber-800/40'
            }`}>
              <Database className="w-3.5 h-3.5" />
              <span>{user ? 'PostgreSQL Sync Host' : 'Sandbox (Offline Storage)'}</span>
            </span>

            <button
              onClick={handleCreateNew}
              type="button"
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-md shadow-indigo-500/10 active:scale-95 transition-all duration-200 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Bootstrap New</span>
            </button>
          </div>
        </div>

        {/* Dynamic Metric Widgets */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Card 1 */}
          <div className="p-6 bg-white dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl shadow-sm flex items-center justify-between group">
            <div className="space-y-1">
              <p className="text-xs font-medium text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Active Resumes</p>
              <h3 className="font-display font-medium text-3xl text-zinc-950 dark:text-zinc-50">{totalResumes}</h3>
              <p className="text-zinc-400 text-xs mt-1">Stored securely in browser storage fallback</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400 group-hover:scale-105 transition-transform duration-200">
              <FileCheck2 className="w-6 h-6" />
            </div>
          </div>

          {/* Card 2 */}
          <div className="p-6 bg-white dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl shadow-sm flex items-center justify-between group">
            <div className="space-y-1">
              <p className="text-xs font-medium text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Average ATS Score</p>
              <div className="flex items-baseline gap-1.5">
                <h3 className="font-display font-medium text-3xl text-zinc-950 dark:text-zinc-50">{avgAtsScore}%</h3>
                {avgAtsScore >= 80 && (
                  <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 px-1.5 py-0.5 rounded border border-emerald-500/10">
                    Strong
                  </span>
                )}
              </div>
              <p className="text-zinc-400 text-xs mt-1">Passing standard targets start at 80%</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-600 dark:text-violet-400 group-hover:scale-105 transition-transform duration-200">
              <TrendingUp className="w-6 h-6" />
            </div>
          </div>

          {/* Card 3 */}
          <div className="p-6 bg-white dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl shadow-sm flex items-center justify-between group">
            <div className="space-y-1">
              <p className="text-xs font-medium text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">Optimized Targets</p>
              <h3 className="font-display font-medium text-3xl text-zinc-950 dark:text-zinc-50">{optimizationCount}</h3>
              <p className="text-zinc-400 text-xs mt-1">Resumes qualified for ATS scanning</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-600 dark:text-amber-400 group-hover:scale-105 transition-transform duration-200">
              <Activity className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Filter Operations Rail */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-zinc-100/50 dark:bg-zinc-900/40 border border-zinc-200/50 dark:border-zinc-800/50">
          
          <div className="relative w-full sm:max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <input
              type="text"
              placeholder="Search resumes by title, target role, or names..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-zinc-800 dark:text-zinc-100 placeholder:text-zinc-400 transition-all font-sans"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto shrink-0 justify-end">
            <span className="text-[11px] font-mono font-semibold uppercase text-zinc-400 dark:text-zinc-500">Template:</span>
            <select
              value={templateFilter}
              onChange={(e) => setTemplateFilter(e.target.value)}
              className="px-3 py-2 text-xs bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-zinc-600 dark:text-zinc-400 font-sans"
            >
              <option value="all">All Architectural Types</option>
              <option value="modern">Modern (Two-Column Sidebar)</option>
              <option value="professional">Professional (Single Classic)</option>
              <option value="minimal">Minimalist (Pure whitespace)</option>
            </select>
          </div>
        </div>

        {/* Resumes Grid list */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
          
          {/* Dashed Create Card */}
          <button
            onClick={handleCreateNew}
            className="group aspect-[4/3] rounded-2xl border-2 border-dashed border-zinc-200 dark:border-zinc-800 hover:border-indigo-400 dark:hover:border-indigo-600/60 bg-transparent flex flex-col items-center justify-center p-6 text-center transition-all duration-300 relative overflow-hidden group cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            {/* Hover visual energy ring */}
            <div className="absolute inset-0 bg-indigo-500/0 group-hover:bg-indigo-500/[0.01] transition-colors" />
            
            <div className="w-12 h-12 rounded-xl border border-zinc-200 dark:border-zinc-800 group-hover:border-indigo-400 dark:group-hover:border-indigo-600/40 bg-white dark:bg-zinc-900 text-zinc-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 flex items-center justify-center transition-all shadow-sm group-hover:scale-105">
              <Plus className="w-5 h-5" />
            </div>
            
            <h4 className="mt-4 font-display font-semibold text-zinc-700 dark:text-zinc-300 text-sm tracking-tight">Create Blank Template</h4>
            <p className="mt-1 text-zinc-400 text-xs max-w-[180px]">Seed empty chronological layout blocks with real-time feedback.</p>
          </button>

          {/* Existing Resumes mapping */}
          <AnimatePresence mode="popLayout">
            {filteredResumes.map((resume) => {
              const score = resume.ats_score;
              
              // Gauge helpers
              let scoreColor = 'stroke-red-500 text-red-500';
              let scoreBg = 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/10';
              if (score >= 80) {
                scoreColor = 'stroke-emerald-500 text-emerald-500';
                scoreBg = 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/10';
              } else if (score >= 50) {
                scoreColor = 'stroke-amber-500 text-amber-500';
                scoreBg = 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/10';
              }

              const strokeDashoffset = 113 - (113 * score) / 100;

              return (
                <motion.div
                  key={resume.id}
                  layoutId={resume.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                  className="group bg-white dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800/60 rounded-2xl shadow-sm hover:shadow-md hover:border-zinc-300 dark:hover:border-zinc-700/80 transition-all p-5 flex flex-col justify-between text-left aspect-[4/3]"
                >
                  
                  {/* Top segment: Details */}
                  <div className="space-y-2">
                    
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-0.5">
                        <span className="text-[10px] font-mono tracking-wider font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 px-2 py-0.5 rounded border border-indigo-500/10">
                          {resume.template.toUpperCase()}
                        </span>
                        <h3 className="font-display font-bold text-base text-zinc-900 dark:text-zinc-50 tracking-tight group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors truncate max-w-[160px] md:max-w-[180px] pt-1">
                          {resume.title}
                        </h3>
                        <p className="text-zinc-400 text-xs truncate max-w-[160px]">
                          {resume.content.targetTitle || 'No target title specified'}
                        </p>
                      </div>

                      {/* SVG Gauge score visualization */}
                      <div className="relative w-12 h-12 shrink-0">
                        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 40 40">
                          {/* Inside ring */}
                          <circle
                            cx="20"
                            cy="20"
                            r="18"
                            className="stroke-zinc-100 dark:stroke-zinc-800"
                            strokeWidth="3.5"
                            fill="transparent"
                          />
                          {/* Active arc */}
                          <circle
                            cx="20"
                            cy="20"
                            r="18"
                            className={`stroke-current ${scoreColor} transition-all duration-1000 ease-out`}
                            strokeWidth="3.5"
                            fill="transparent"
                            strokeDasharray="113"
                            strokeDashoffset={strokeDashoffset}
                            strokeLinecap="round"
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                          <span className="text-[11px] font-bold tracking-tighter text-zinc-800 dark:text-zinc-100">
                            {score}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Candidate Name row */}
                    <div className="text-xs flex items-center gap-1 text-zinc-500 dark:text-zinc-400">
                      <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                        {resume.content.personalInfo.fullName || 'Anonymous Candidate'}
                      </span>
                    </div>
                  </div>

                  {/* Middle segment: Metadata Indicators */}
                  <div className="flex items-center justify-between border-t border-zinc-100 dark:border-zinc-800/80 pt-3 text-[10px] text-zinc-400 dark:text-zinc-500 font-sans">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Updated {formatTimeAgo(resume.updated_at)}
                    </span>
                    <span className="flex items-center gap-1 font-mono">
                      {resume.content.experience.length} Exp • {resume.content.skills.technical.length + resume.content.skills.soft.length} Skills
                    </span>
                  </div>

                  {/* Bottom Segment: Operations */}
                  <div className="mt-3 flex items-center justify-between gap-2.5">
                    
                    {deleteConfirmId === resume.id ? (
                      <div className="flex items-center gap-1 w-full">
                        <button
                          onClick={() => handleDelete(resume.id, resume.title)}
                          className="flex-1 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold text-xs transition-colors"
                        >
                          Confirm
                        </button>
                        <button
                          onClick={() => setDeleteConfirmId(null)}
                          className="px-2 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-500 dark:text-zinc-400 text-xs transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <>
                        <button
                          onClick={() => handleEdit(resume.id)}
                          className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 hover:text-indigo-600 dark:hover:text-indigo-400 text-zinc-700 dark:text-zinc-300 border border-transparent hover:border-indigo-100 dark:hover:border-indigo-900 text-xs font-semibold tracking-wide transition-all"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Open Builder</span>
                        </button>

                        <button
                          onClick={() => setDeleteConfirmId(resume.id)}
                          type="button"
                          className="p-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:bg-red-50 dark:hover:bg-red-950/20 text-zinc-400 hover:text-red-500 dark:hover:text-red-400 transition-colors"
                          title="Purge permanently"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Empty Search Fallback */}
        {filteredResumes.length === 0 && (
          <div className="py-12 text-center text-zinc-400 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-2xl bg-white/40 dark:bg-zinc-900/10">
            <Layers className="w-8 h-8 mx-auto text-zinc-300 dark:text-zinc-700 mb-2" />
            <h4 className="font-semibold text-zinc-700 dark:text-zinc-300 text-sm">No profiles found matching constraints</h4>
            <p className="text-xs text-zinc-400 max-w-sm mx-auto mt-1">Try relaxing search terms or create a fresh custom shell using the button above.</p>
          </div>
        )}
      </div>
    </div>
  );
}
