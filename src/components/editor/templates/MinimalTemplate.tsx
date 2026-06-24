/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type React from 'react';
import { Resume } from '../../../types';
import { Mail, Phone, MapPin, Linkedin, Github } from 'lucide-react';

interface TemplateProps {
  resume: Resume;
  themeColor: string;
}

export default function MinimalTemplate({ resume, themeColor }: TemplateProps) {
  const { content } = resume;
  const personalInfo = content?.personalInfo || { fullName: '', email: '', phone: '', location: '' };
  const targetTitle = content?.targetTitle || '';
  const professionalSummary = content?.professionalSummary || '';
  const experienceList = content?.experience || [];
  const educationList = content?.education || [];
  const technicalSkills = content?.skills?.technical || [];
  const softSkills = content?.skills?.soft || [];
  const projectsList = content?.projects || [];
  const languagesList = content?.languages || [];

  const finalOrder = content?.sectionOrder || ['experience', 'education', 'skills', 'projects'];

  const sectionMap: Record<string, React.ReactNode> = {
    experience: experienceList.length > 0 && (
      <div key="experience" className="space-y-3">
        <span className="text-[10px] font-mono tracking-widest text-zinc-400 font-bold uppercase block text-left" style={{ color: themeColor }}>
          Experience history
        </span>
        <div className="space-y-4">
          {experienceList.map((exp) => (
            <div key={exp.id} className="grid grid-cols-1 md:grid-cols-12 gap-1.5 md:gap-4">
              <div className="md:col-span-3 text-left">
                <span className="font-mono text-[10px] font-bold text-zinc-500">
                  {exp.startDate} – {exp.isCurrentRole ? 'Present' : exp.endDate}
                </span>
              </div>
              <div className="md:col-span-9 space-y-1 text-left">
                <h4 className="font-bold text-zinc-900 text-xs">
                  {exp.position || 'Position Role'} <span className="font-normal text-zinc-400">@</span> {exp.companyName || 'Company'}
                </h4>
                <p className="text-zinc-600 text-[11px] leading-relaxed text-justify whitespace-pre-wrap">
                  {exp.responsibilities}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
    projects: projectsList.length > 0 && (
      <div key="projects" className="space-y-3">
        <span className="text-[10px] font-mono tracking-widest text-zinc-400 font-bold uppercase block text-left" style={{ color: themeColor }}>
          Invested Projects
        </span>
        <div className="space-y-3">
          {projectsList.map((proj) => (
            <div key={proj.id} className="grid grid-cols-1 md:grid-cols-12 gap-1.5 md:gap-4">
              <div className="md:col-span-3 text-left">
                {proj.technologiesUsed && proj.technologiesUsed.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {proj.technologiesUsed.slice(0, 3).map((tech, idx) => (
                      <span key={idx} className="text-[8px] font-mono bg-zinc-50 border border-zinc-200/40 text-zinc-500 px-1 py-0.2 rounded">
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div className="md:col-span-9 space-y-0.5 text-left">
                <h4 className="font-bold text-zinc-850 text-xs">{proj.projectName || 'Project Title'}</h4>
                <p className="text-zinc-655 text-[10.5px] leading-relaxed text-justify">{proj.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
    skills: (technicalSkills.length > 0 || softSkills.length > 0) && (
      <div key="skills" className="space-y-2">
        <span className="text-[10px] font-mono tracking-widest text-zinc-400 font-bold uppercase block text-left" style={{ color: themeColor }}>
          Competencies
        </span>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-2 text-zinc-600 text-left">
          {technicalSkills.length > 0 && (
            <div className="md:col-span-6 space-y-0.5">
              <span className="font-bold text-[9px] font-mono text-zinc-400 uppercase tracking-widest block">Hard Skills</span>
              <p className="font-mono text-[10.5px]">{technicalSkills.join(', ')}</p>
            </div>
          )}
          {softSkills.length > 0 && (
            <div className="md:col-span-6 space-y-0.5">
              <span className="font-bold text-[9px] font-mono text-zinc-400 uppercase tracking-widest block">Core Strengths</span>
              <p className="font-sans text-[10.5px]">{softSkills.join(', ')}</p>
            </div>
          )}
        </div>
      </div>
    ),
    education: educationList.length > 0 && (
      <div key="education" className="space-y-2">
        <span className="text-[10px] font-mono tracking-widest text-zinc-400 font-bold uppercase block text-left" style={{ color: themeColor }}>
          Education Block
        </span>
        <div className="space-y-2 text-[11px] text-left">
          {educationList.map((edu) => (
            <div key={edu.id} className="flex justify-between items-start">
              <div>
                <span className="font-bold text-zinc-800 block">{edu.degree || 'Degree name'}</span>
                <span className="text-[10px] text-zinc-400">{edu.institution || 'University'}</span>
              </div>
              <span className="font-mono text-zinc-400 text-[10px] font-semibold">
                Class of {edu.graduationYear}
              </span>
            </div>
          ))}
        </div>
      </div>
    )
  };

  return (
    <div className="space-y-6 font-sans text-zinc-800 leading-relaxed text-xs">
      {/* Delicate Modernist Header */}
      <div className="flex items-center gap-5 pb-5 border-b border-zinc-150/80 text-left">
        {personalInfo.showPhoto && personalInfo.photoUrl && (
          <img
            id="minimal-resume-headshot"
            src={personalInfo.photoUrl}
            alt="Professional Headshot"
            className="w-16 h-16 rounded-full object-cover border border-zinc-200/85 dark:border-zinc-800/80 shadow-sm shrink-0"
            referrerPolicy="no-referrer"
          />
        )}
        <div className="space-y-2">
          <h1 className="font-display font-light text-3xl tracking-tight text-zinc-900 leading-none">
            <strong>{personalInfo.fullName?.split(' ')[0] || 'First'}</strong> {personalInfo.fullName?.split(' ').slice(1).join(' ') || 'Last'}
          </h1>
          {targetTitle && (
            <p className="text-zinc-500 font-mono text-[10px] tracking-widest font-semibold uppercase">
              {targetTitle}
            </p>
          )}
          
          {/* Soft Inline Info */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] text-zinc-400 font-mono font-medium pt-1">
            {personalInfo.email && <span className="hover:text-zinc-600 transition-all">{personalInfo.email}</span>}
            {personalInfo.phone && <span className="hover:text-zinc-600 transition-all">{personalInfo.phone}</span>}
            {personalInfo.location && <span className="hover:text-zinc-600 transition-all">{personalInfo.location}</span>}
            
            <div className="flex gap-2.5">
              {personalInfo.linkedinUrl && (
                <a href={personalInfo.linkedinUrl} target="_blank" rel="noopener noreferrer" className="hover:text-indigo-500 hover:underline transition-all font-semibold">
                  LinkedIn
                </a>
              )}
              {personalInfo.githubUrl && (
                <a href={personalInfo.githubUrl} target="_blank" rel="noopener noreferrer" className="hover:text-indigo-500 hover:underline transition-all font-semibold">
                  GitHub
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Narrative Outline */}
      {professionalSummary && (
        <div className="space-y-1 hover:opacity-95 transition-opacity text-left">
          <span className="text-[10px] font-mono tracking-widest text-zinc-400 font-bold uppercase transition-all block" style={{ color: themeColor }}>
            Abstract
          </span>
          <p className="text-zinc-600 font-sans tracking-wide leading-relaxed text-justify whitespace-pre-wrap">
            {professionalSummary}
          </p>
        </div>
      )}

      {/* Dynamically ordered sections */}
      {finalOrder.map(sectionId => sectionMap[sectionId])}

      {/* Languages (always aligned neatly) */}
      {languagesList.length > 0 && (
        <div className="space-y-2 border-t border-zinc-100 pt-3 text-left">
          <span className="text-[10px] font-mono tracking-widest text-zinc-400 font-bold uppercase block" style={{ color: themeColor }}>
            Languages
          </span>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 font-mono text-[10px]">
            {languagesList.map((lang) => (
              <div key={lang.id} className="flex justify-between border-b border-zinc-50 pb-0.5">
                <span className="text-zinc-600 font-semibold">{lang.name}</span>
                <span className="text-zinc-400">{lang.proficiency}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
