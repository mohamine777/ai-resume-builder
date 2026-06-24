/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { create } from 'zustand';
import { 
  ResumeContent, 
  PersonalInfo, 
  Education, 
  Experience, 
  Project, 
  Language, 
  ResumeSkills 
} from '../types';

export interface FormStoreState {
  currentStep: number;
  resumeContent: ResumeContent;
  setCurrentStep: (step: number) => void;
  updatePersonalInfo: (info: PersonalInfo) => void;
  updateProfessionalSummary: (summary: string) => void;
  updateTargetTitle: (title: string) => void;
  
  // Education array operations
  setEducation: (education: Education[]) => void;
  addEducation: (edu: Education) => void;
  updateEducation: (id: string, edu: Partial<Education>) => void;
  removeEducation: (id: string) => void;
  
  // Experience array operations
  setExperience: (experience: Experience[]) => void;
  addExperience: (exp: Experience) => void;
  updateExperience: (id: string, exp: Partial<Experience>) => void;
  removeExperience: (id: string) => void;

  // Project array operations
  setProjects: (projects: Project[]) => void;
  addProject: (proj: Project) => void;
  updateProject: (id: string, proj: Partial<Project>) => void;
  removeProject: (id: string) => void;

  // Language array operations
  setLanguages: (languages: Language[]) => void;
  addLanguage: (lang: Language) => void;
  updateLanguage: (id: string, lang: Partial<Language>) => void;
  removeLanguage: (id: string) => void;

  // Skills updates
  updateSkills: (skills: Partial<ResumeSkills>) => void;
  
  resetForm: () => void;
  loadResumeContent: (content: ResumeContent) => void;
}

const defaultResumeContent: ResumeContent = {
  personalInfo: {
    fullName: '',
    email: '',
    phone: '',
    location: '',
    linkedinUrl: '',
    githubUrl: '',
  },
  professionalSummary: '',
  targetTitle: '',
  education: [],
  skills: {
    technical: [],
    soft: [],
  },
  experience: [],
  projects: [],
  languages: [],
};

export const useFormStore = create<FormStoreState>((set) => ({
  currentStep: 1,
  resumeContent: { ...defaultResumeContent },
  
  setCurrentStep: (step) => set({ currentStep: step }),
  
  updatePersonalInfo: (info) => set((state) => ({
    resumeContent: {
      ...state.resumeContent,
      personalInfo: info,
    }
  })),
  
  updateProfessionalSummary: (summary) => set((state) => ({
    resumeContent: {
      ...state.resumeContent,
      professionalSummary: summary,
    }
  })),

  updateTargetTitle: (title) => set((state) => ({
    resumeContent: {
      ...state.resumeContent,
      targetTitle: title,
    }
  })),

  setEducation: (education) => set((state) => ({
    resumeContent: {
      ...state.resumeContent,
      education,
    }
  })),

  addEducation: (edu) => set((state) => ({
    resumeContent: {
      ...state.resumeContent,
      education: [...state.resumeContent.education, edu],
    }
  })),

  updateEducation: (id, updatedEdu) => set((state) => ({
    resumeContent: {
      ...state.resumeContent,
      education: state.resumeContent.education.map((edu) => 
        edu.id === id ? { ...edu, ...updatedEdu } : edu
      ),
    }
  })),

  removeEducation: (id) => set((state) => ({
    resumeContent: {
      ...state.resumeContent,
      education: state.resumeContent.education.filter((edu) => edu.id !== id),
    }
  })),

  setExperience: (experience) => set((state) => ({
    resumeContent: {
      ...state.resumeContent,
      experience,
    }
  })),

  addExperience: (exp) => set((state) => ({
    resumeContent: {
      ...state.resumeContent,
      experience: [...state.resumeContent.experience, exp],
    }
  })),

  updateExperience: (id, updatedExp) => set((state) => ({
    resumeContent: {
      ...state.resumeContent,
      experience: state.resumeContent.experience.map((exp) => 
        exp.id === id ? { ...exp, ...updatedExp } : exp
      ),
    }
  })),

  removeExperience: (id) => set((state) => ({
    resumeContent: {
      ...state.resumeContent,
      experience: state.resumeContent.experience.filter((exp) => exp.id !== id),
    }
  })),

  setProjects: (projects) => set((state) => ({
    resumeContent: {
      ...state.resumeContent,
      projects,
    }
  })),

  addProject: (proj) => set((state) => ({
    resumeContent: {
      ...state.resumeContent,
      projects: [...state.resumeContent.projects, proj],
    }
  })),

  updateProject: (id, updatedProj) => set((state) => ({
    resumeContent: {
      ...state.resumeContent,
      projects: state.resumeContent.projects.map((proj) => 
        proj.id === id ? { ...proj, ...updatedProj } : proj
      ),
    }
  })),

  removeProject: (id) => set((state) => ({
    resumeContent: {
      ...state.resumeContent,
      projects: state.resumeContent.projects.filter((proj) => proj.id !== id),
    }
  })),

  setLanguages: (languages) => set((state) => ({
    resumeContent: {
      ...state.resumeContent,
      languages,
    }
  })),

  addLanguage: (lang) => set((state) => ({
    resumeContent: {
      ...state.resumeContent,
      languages: [...state.resumeContent.languages, lang],
    }
  })),

  updateLanguage: (id, updatedLang) => set((state) => ({
    resumeContent: {
      ...state.resumeContent,
      languages: state.resumeContent.languages.map((lang) => 
        lang.id === id ? { ...lang, ...updatedLang } : lang
      ),
    }
  })),

  removeLanguage: (id) => set((state) => ({
    resumeContent: {
      ...state.resumeContent,
      languages: state.resumeContent.languages.filter((lang) => lang.id !== id),
    }
  })),

  updateSkills: (skills) => set((state) => ({
    resumeContent: {
      ...state.resumeContent,
      skills: {
        ...state.resumeContent.skills,
        ...skills,
      },
    }
  })),

  resetForm: () => set({ 
    currentStep: 1, 
    resumeContent: JSON.parse(JSON.stringify(defaultResumeContent)) 
  }),

  loadResumeContent: (content) => set({ resumeContent: { ...content } }),
}));
