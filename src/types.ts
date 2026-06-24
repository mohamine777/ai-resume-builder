/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type TemplateType = 'modern' | 'professional' | 'minimal';

export enum LanguageProficiency {
  Beginner = 'Beginner',
  Intermediate = 'Intermediate',
  Fluent = 'Fluent',
  Native = 'Native'
}

export interface PersonalInfo {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  linkedinUrl?: string;
  githubUrl?: string;
  photoUrl?: string;
  showPhoto?: boolean;
}

export interface Education {
  id: string; // Unique client-side ID for list management
  degree: string;
  institution: string;
  graduationYear: string;
}

export interface Experience {
  id: string;
  companyName: string;
  position: string;
  startDate: string;
  endDate: string;
  isCurrentRole: boolean;
  responsibilities: string;
}

export interface Project {
  id: string;
  projectName: string;
  description: string;
  technologiesUsed: string[];
}

export interface Language {
  id: string;
  name: string;
  proficiency: LanguageProficiency;
}

export interface ResumeSkills {
  technical: string[];
  soft: string[];
}

export interface ResumeContent {
  personalInfo: PersonalInfo;
  professionalSummary?: string;
  targetTitle?: string;
  education: Education[];
  skills: ResumeSkills;
  experience: Experience[];
  projects: Project[];
  languages: Language[];
  sectionOrder?: string[];
}

export interface AISuggestions {
  atsScore: number;
  strengthAnalysis: string;
  missingKeywords: string[];
  improvementSuggestions: string[];
  summary?: string;
  experienceBullets?: string[];
  projectDescriptions?: string[];
  recommendedSkills?: string[];
}

export interface Profile {
  id: string;
  email: string;
  full_name?: string;
  avatar_url?: string;
  created_at?: string;
}

export interface Resume {
  id: string;
  user_id: string;
  title: string;
  content: ResumeContent;
  template: TemplateType;
  ats_score: number;
  ai_analysis?: AISuggestions | null;
  created_at: string;
  updated_at: string;
}

export interface ApiResponse<T> {
  data?: T;
  error?: string;
}
