/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { create } from 'zustand';
import { Resume } from '../types';
import { toast } from 'sonner';

export interface ResumeStoreState {
  resumes: Resume[];
  currentResumeId: string | null;
  isLoading: boolean;
  isAnalyzing: boolean;
  searchQuery: string;
  templateFilter: string;
  
  // Actions
  setResumes: (resumes: Resume[]) => void;
  setCurrentResumeId: (id: string | null) => void;
  setIsLoading: (loading: boolean) => void;
  setIsAnalyzing: (analyzing: boolean) => void;
  setSearchQuery: (query: string) => void;
  setTemplateFilter: (filter: string) => void;
  
  // CRUD Helpers
  fetchResumes: (userId: string) => Promise<void>;
  addResume: (resume: Resume) => void;
  updateResume: (id: string, updated: Partial<Resume>) => void;
  deleteResume: (id: string) => void;
}

export const useResumeStore = create<ResumeStoreState>((set) => {
  return {
    resumes: [],
    currentResumeId: null,
    isLoading: false,
    isAnalyzing: false,
    searchQuery: '',
    templateFilter: 'all',
    
    setResumes: (resumes) => {
      set({ resumes });
    },
    setCurrentResumeId: (currentResumeId) => set({ currentResumeId }),
    setIsLoading: (isLoading) => set({ isLoading }),
    setIsAnalyzing: (isAnalyzing) => set({ isAnalyzing }),
    setSearchQuery: (searchQuery) => set({ searchQuery }),
    setTemplateFilter: (templateFilter) => set({ templateFilter }),
    
    fetchResumes: async (userId) => {
      set({ isLoading: true });
      try {
        const res = await fetch('/api/resumes', {
          credentials: 'include',
        });
        if (res.ok) {
          const data = await res.json();
          set({ resumes: data.resumes || [] });
          return;
        }
        set({ resumes: [] });
      } catch (err) {
        console.error('Error fetching resumes from PostgreSQL:', err);
        set({ resumes: [] });
      } finally {
        set({ isLoading: false });
      }
    },

    addResume: (resume) => {
      set((state) => {
        const updated = [resume, ...state.resumes];

        fetch('/api/resumes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(resume),
        }).then(async (res) => {
          if (res.ok) {
            const data = await res.json();
            set((s) => {
              const synced = s.resumes.map((r) =>
                r.id === resume.id ? { ...r, ...data.resume } : r
              );
              return { resumes: synced };
            });
          }
        }).catch((err) => {
          console.error('Failed to sync new resume to PostgreSQL:', err);
        });

        return { resumes: updated };
      });
      toast.success('Resume saved successfully!');
    },
    
    updateResume: (id, updated) => {
      set((state) => {
        const updatedResumes = state.resumes.map((r) => 
          r.id === id ? { ...r, ...updated, updated_at: new Date().toISOString() } : r
        );

        const resumeToSync = updatedResumes.find(r => r.id === id);
        if (resumeToSync) {
          fetch(`/api/resumes/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify(resumeToSync),
          }).catch((err) => {
            console.error('Failed to update resume in PostgreSQL:', err);
          });
        }

        return { resumes: updatedResumes };
      });
    },
    
    deleteResume: (id) => {
      set((state) => {
        const updatedResumes = state.resumes.filter((r) => r.id !== id);

        fetch(`/api/resumes/${id}`, {
          method: 'DELETE',
          credentials: 'include',
        }).catch((err) => {
          console.error('Failed to delete resume in PostgreSQL:', err);
        });

        return { resumes: updatedResumes };
      });
      toast.success('Resume deleted.');
    },
  };
});
