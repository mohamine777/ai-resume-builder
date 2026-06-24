/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type React from 'react';
import { Resume } from '../../../types';
import { Mail, Phone, MapPin, Linkedin, Github, Globe } from 'lucide-react';

interface TemplateProps {
  resume: Resume;
  themeColor: string;
}

export default function ClassicTemplate({ resume, themeColor }: TemplateProps) {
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
        <h3 className="font-sans font-extrabold text-xs tracking-wider uppercase border-l-2 pl-2" style={{ borderLeftColor: themeColor, color: themeColor }}>
          Professional History
        </h3>
        <div className="space-y-3.5">
          {experienceList.map((exp) => (
            <div key={exp.id} className="space-y-1 flex flex-col">
              <div className="flex items-end justify-between text-xs font-sans">
                <div className="font-bold text-zinc-950 text-left">
                  <span className="font-serif italic font-black text-sm">{exp.position || 'Role Title'}</span> 
                  <span className="font-normal mx-1 font-sans text-zinc-400">at</span> 
                  <span className="font-bold text-zinc-800">{exp.companyName || 'Institution'}</span>
                </div>
                <span className="font-mono text-zinc-500 text-[10px] font-bold shrink-0">
                  {exp.startDate} – {exp.isCurrentRole ? 'Present' : exp.endDate}
                </span>
              </div>
              <p className="text-[11.5px] leading-relaxed text-zinc-700 font-serif whitespace-pre-wrap text-justify">
                {exp.responsibilities}
              </p>
            </div>
          ))}
        </div>
      </div>
    ),
    projects: projectsList.length > 0 && (
      <div key="projects" className="space-y-3">
        <h3 className="font-sans font-extrabold text-xs tracking-wider uppercase border-l-2 pl-2" style={{ borderLeftColor: themeColor, color: themeColor }}>
          Key Projects
        </h3>
        <div className="space-y-3">
          {projectsList.map((proj) => (
            <div key={proj.id} className="space-y-1 text-left">
              <div className="flex items-center justify-between text-xs font-sans">
                <span className="font-serif font-bold italic text-zinc-900">{proj.projectName || 'Project Title'}</span>
                {proj.technologiesUsed && proj.technologiesUsed.length > 0 && (
                  <span className="font-mono text-[9px] text-zinc-400">
                    {proj.technologiesUsed.join(', ')}
                  </span>
                )}
              </div>
              <p className="text-[11px] leading-relaxed text-zinc-700 font-serif text-justify">
                {proj.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    ),
    skills: (technicalSkills.length > 0 || softSkills.length > 0) && (
      <div key="skills" className="space-y-2.5">
        <h3 className="font-sans font-extrabold text-xs tracking-wider uppercase border-l-2 pl-2" style={{ borderLeftColor: themeColor, color: themeColor }}>
          Areas of Expertise
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-left">
          {technicalSkills.length > 0 && (
            <div className="space-y-1">
              <span className="font-sans font-extrabold text-[9px] text-zinc-500 uppercase tracking-wider block">Technical Suite</span>
              <p className="text-[11px] text-zinc-700 font-mono leading-relaxed">
                {technicalSkills.join(', ')}
              </p>
            </div>
          )}
          {softSkills.length > 0 && (
            <div className="space-y-1">
              <span className="font-sans font-extrabold text-[9px] text-zinc-500 uppercase tracking-wider block">Domain Competency</span>
              <p className="text-[11px] text-zinc-700 font-serif leading-relaxed">
                {softSkills.join(', ')}
              </p>
            </div>
          )}
        </div>
      </div>
    ),
    education: educationList.length > 0 && (
      <div key="education" className="space-y-2">
        <h3 className="font-sans font-extrabold text-xs tracking-wider uppercase border-l-2 pl-2" style={{ borderLeftColor: themeColor, color: themeColor }}>
          Academic Background
        </h3>
        <div className="space-y-2 text-xs text-left">
          {educationList.map((edu) => (
            <div key={edu.id} className="flex justify-between items-start font-sans">
              <div>
                <span className="font-serif font-black italic text-zinc-850 block">{edu.degree || 'Degree name'}</span>
                <span className="text-[11px] text-zinc-500">{edu.institution || 'University Name'}</span>
              </div>
              <span className="font-mono text-zinc-500 text-[10px] font-bold">
                Class of {edu.graduationYear}
              </span>
            </div>
          ))}
        </div>
      </div>
    )
  };

  return (
    <div className="space-y-5 font-serif text-zinc-900 leading-normal">
      {/* Symmetrical Corporate Header */}
      <div className="text-center space-y-2 pb-4 border-b flex flex-col items-center justify-center" style={{ borderColor: themeColor }}>
        {personalInfo.showPhoto && personalInfo.photoUrl && (
          <img
            id="classic-resume-headshot"
            src={personalInfo.photoUrl}
            alt="Professional Headshot"
            className="w-18 h-18 rounded-full object-cover border-2 shadow-sm mb-1"
            style={{ borderColor: themeColor }}
            referrerPolicy="no-referrer"
          />
        )}
        <h1 className="font-serif font-black text-3.5xl tracking-tight text-zinc-950 leading-tight">
          {personalInfo.fullName || 'Candidate Name'}
        </h1>
        {targetTitle && (
          <p className="text-xs font-sans font-extrabold tracking-widest text-zinc-500 uppercase" style={{ color: themeColor }}>
            {targetTitle}
          </p>
        )}
        
        {/* Centered Pipeline Contact Row */}
        <div className="flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1.5 text-[10px] font-medium text-zinc-500 font-mono">
          {personalInfo.email && (
            <span className="flex items-center gap-1">
              <Mail className="w-3 h-3 text-zinc-450 shrink-0" />
              <span>{personalInfo.email}</span>
            </span>
          )}
          {personalInfo.phone && (
            <>
              <span className="text-zinc-300">•</span>
              <span className="flex items-center gap-1">
                <Phone className="w-3 h-3 text-zinc-450 shrink-0" />
                <span>{personalInfo.phone}</span>
              </span>
            </>
          )}
          {personalInfo.location && (
            <>
              <span className="text-zinc-300">•</span>
              <span className="flex items-center gap-1">
                <MapPin className="w-3 h-3 text-zinc-450 shrink-0" />
                <span>{personalInfo.location}</span>
              </span>
            </>
          )}
          {personalInfo.linkedinUrl && (
            <>
              <span className="text-zinc-300">•</span>
              <a href={personalInfo.linkedinUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:underline text-indigo-600">
                <Linkedin className="w-3 h-3 text-indigo-500 shrink-0" />
                <span>LinkedIn</span>
              </a>
            </>
          )}
          {personalInfo.githubUrl && (
            <>
              <span className="text-zinc-300">•</span>
              <a href={personalInfo.githubUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:underline text-indigo-600">
                <Github className="w-3 h-3 text-indigo-500 shrink-0" />
                <span>GitHub</span>
              </a>
            </>
          )}
        </div>
      </div>

      {/* Summary Vibe */}
      {professionalSummary && (
        <div className="space-y-1.5 hover:opacity-95 transition-opacity">
          <h3 className="font-sans font-extrabold text-xs tracking-wider uppercase border-l-2 pl-2" style={{ borderLeftColor: themeColor, color: themeColor }}>
            Executive Overview
          </h3>
          <p className="text-xs leading-relaxed text-zinc-700 font-serif text-justify whitespace-pre-wrap">
            {professionalSummary}
          </p>
        </div>
      )}

      {/* Dynamically ordered sections */}
      {finalOrder.map(sectionId => sectionMap[sectionId])}

      {/* Languages (always aligned correctly) */}
      {languagesList.length > 0 && (
        <div className="space-y-2 border-t border-zinc-100 dark:border-zinc-800/20 pt-3">
          <h4 className="font-sans font-extrabold text-xs tracking-wider uppercase border-l-2 pl-2" style={{ borderLeftColor: themeColor, color: themeColor }}>
            Languages
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 font-mono text-[10px] text-left">
            {languagesList.map((lang) => (
              <div key={lang.id} className="flex justify-between border-b border-zinc-100 dark:border-zinc-800/40 pb-1">
                <span className="text-zinc-700 font-bold">{lang.name}</span>
                <span className="text-zinc-500">{lang.proficiency}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
