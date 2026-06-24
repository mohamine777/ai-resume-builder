/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type React from 'react';
import { Resume } from '../../../types';
import { Mail, Phone, MapPin, Linkedin, Github, Globe, Briefcase, GraduationCap, Award, FolderGit2 } from 'lucide-react';

interface TemplateProps {
  resume: Resume;
  themeColor: string;
}

export default function ModernTemplate({ resume, themeColor }: TemplateProps) {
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

  // Left column sections: 'skills', 'education'
  const leftOrder = ['skills', 'education'].sort((a, b) => finalOrder.indexOf(a) - finalOrder.indexOf(b));

  // Right column sections: 'experience', 'projects'
  const rightOrder = ['experience', 'projects'].sort((a, b) => finalOrder.indexOf(a) - finalOrder.indexOf(b));

  const leftMap: Record<string, React.ReactNode> = {
    skills: (technicalSkills.length > 0 || softSkills.length > 0) && (
      <div key="skills" className="space-y-3 text-left">
        <h3 className="font-display font-black text-xs tracking-wider uppercase flex items-center gap-1.5" style={{ color: themeColor }}>
          <Award className="w-3.5 h-3.5" />
          <span>Expertise</span>
        </h3>
        
        {technicalSkills.length > 0 && (
          <div className="space-y-1">
            <span className="text-[9px] font-mono font-bold text-zinc-400 uppercase tracking-wider block">Hard Skills</span>
            <div className="flex flex-wrap gap-1">
              {technicalSkills.map((sk, idx) => (
                <span key={idx} className="text-[10px] bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800 px-2 py-0.5 rounded-md font-mono text-zinc-750">
                  {sk}
                </span>
              ))}
            </div>
          </div>
        )}

        {softSkills.length > 0 && (
          <div className="space-y-1 pt-1">
            <span className="text-[9px] font-mono font-bold text-zinc-400 uppercase tracking-wider block">Soft Skills</span>
            <div className="flex flex-wrap gap-1">
              {softSkills.map((sk, idx) => (
                <span key={idx} className="text-[10px] bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/50 dark:border-zinc-800 px-2 py-0.5 rounded-md text-zinc-750 font-sans">
                  {sk}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    ),
    education: educationList.length > 0 && (
      <div key="education" className="space-y-3 text-left">
        <h3 className="font-display font-black text-xs tracking-wider uppercase flex items-center gap-1.5" style={{ color: themeColor }}>
          <GraduationCap className="w-3.5 h-3.5" />
          <span>Education</span>
        </h3>
        <div className="space-y-3 font-sans">
          {educationList.map((edu) => (
            <div key={edu.id} className="space-y-0.5">
              <h4 className="text-[11px] font-bold text-zinc-800 leading-snug">
                {edu.degree || 'Degree'}
              </h4>
              <p className="text-[10px] text-zinc-500 leading-snug">
                {edu.institution || 'University'}
              </p>
              <span className="inline-block text-[9px] font-mono font-medium text-zinc-400 bg-zinc-100 dark:bg-zinc-900 px-1.5 py-0.5 rounded">
                Class of {edu.graduationYear}
              </span>
            </div>
          ))}
        </div>
      </div>
    )
  };

  const rightMap: Record<string, React.ReactNode> = {
    experience: experienceList.length > 0 && (
      <div key="experience" className="space-y-3 text-left">
        <h3 className="font-display font-extrabold text-xs tracking-wider uppercase flex items-center gap-1.5" style={{ color: themeColor }}>
          <Briefcase className="w-4 h-4 shrink-0" />
          <span>Professional Experience</span>
        </h3>
        <div className="space-y-4">
          {experienceList.map((exp) => (
            <div key={exp.id} className="space-y-1 flex flex-col group">
              <div className="flex items-center justify-between text-xs leading-none">
                <span className="font-bold text-zinc-900">
                  {exp.position || 'Role Position'} <span className="font-normal text-zinc-400">at</span> {exp.companyName || 'Employer'}
                </span>
                <span className="font-mono text-zinc-500 text-[10px] font-bold bg-zinc-50 dark:bg-zinc-900 px-2 py-0.5 rounded-full border border-zinc-100 dark:border-zinc-850">
                  {exp.startDate} – {exp.isCurrentRole ? 'Present' : exp.endDate}
                </span>
              </div>

              <p className="text-[11px] leading-relaxed text-zinc-650 font-sans pl-1 whitespace-pre-wrap">
                {exp.responsibilities}
              </p>
            </div>
          ))}
        </div>
      </div>
    ),
    projects: projectsList.length > 0 && (
      <div key="projects" className="space-y-3 pt-1 text-left">
        <h3 className="font-display font-extrabold text-xs tracking-wider uppercase flex items-center gap-1.5" style={{ color: themeColor }}>
          <FolderGit2 className="w-4 h-4 shrink-0" />
          <span>Selected Projects</span>
        </h3>
        <div className="space-y-3">
          {projectsList.map((proj) => (
            <div key={proj.id} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-zinc-850">{proj.projectName || 'Project Title'}</span>
                {proj.technologiesUsed && proj.technologiesUsed.length > 0 && (
                  <div className="flex gap-1">
                    {proj.technologiesUsed.map((tech, idx) => (
                      <span key={idx} className="text-[8px] font-mono px-1.5 py-0.2 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-500 rounded">
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <p className="text-[10.5px] leading-relaxed text-zinc-655 font-sans pl-1">
                {proj.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    )
  };

  return (
    <div className="space-y-6 font-sans text-zinc-800">
      {/* Sleek Asymmetric Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between pb-6 border-b-2" style={{ borderBottomColor: themeColor }}>
        <div className="flex items-center gap-4 text-left">
          {personalInfo.showPhoto && personalInfo.photoUrl && (
            <img
              id="modern-resume-headshot"
              src={personalInfo.photoUrl}
              alt="Professional Headshot"
              className="w-16 h-16 rounded-full object-cover border-2 shadow-sm shrink-0"
              style={{ borderColor: themeColor }}
              referrerPolicy="no-referrer"
            />
          )}
          <div className="space-y-1.5">
            <h1 className="font-display font-extrabold text-2.5xl tracking-tight text-zinc-900 leading-tight" style={{ color: themeColor }}>
              {personalInfo.fullName || 'Candidate Name'}
            </h1>
            {targetTitle && (
              <p className="text-zinc-500 font-mono text-xs tracking-wider uppercase font-bold">
                {targetTitle}
              </p>
            )}
          </div>
        </div>
        
        {/* Contact Strip */}
        <div className="mt-4 md:mt-0 text-left md:text-right space-y-1 text-[10px] font-mono text-zinc-500 font-semibold shrink-0">
          {personalInfo.email && (
            <p className="flex items-center md:justify-end gap-1.5">
              <Mail className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
              <span>{personalInfo.email}</span>
            </p>
          )}
          {personalInfo.phone && (
            <p className="flex items-center md:justify-end gap-1.5">
              <Phone className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
              <span>{personalInfo.phone}</span>
            </p>
          )}
          {personalInfo.location && (
            <p className="flex items-center md:justify-end gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
              <span>{personalInfo.location}</span>
            </p>
          )}
          <div className="flex flex-wrap md:justify-end gap-2 pt-1">
            {personalInfo.linkedinUrl && (
              <a href={personalInfo.linkedinUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:underline text-indigo-500 text-[9px]">
                <Linkedin className="w-3 h-3 text-indigo-500 shrink-0" /> LinkedIn
              </a>
            )}
            {personalInfo.githubUrl && (
              <a href={personalInfo.githubUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:underline text-indigo-500 text-[9px]">
                <Github className="w-3 h-3 text-indigo-500 shrink-0" /> GitHub
              </a>
            )}
          </div>
        </div>
      </div>      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-1">
        {/* Profile Sidebar (col-span-4) */}
        <div className="md:col-span-4 space-y-5 border-r border-zinc-100 dark:border-zinc-800/20 pr-4">
          
          {/* Dynamically sorted left column */}
          {leftOrder.map(id => leftMap[id])}

          {/* Languages */}
          {languagesList.length > 0 && (
            <div className="space-y-2 text-left">
              <h3 className="font-display font-black text-xs tracking-wider uppercase flex items-center gap-1.5" style={{ color: themeColor }}>
                <Globe className="w-3.5 h-3.5" />
                <span>Languages</span>
              </h3>
              <div className="space-y-1.5 font-mono text-[10px]">
                {languagesList.map((lang) => (
                  <div key={lang.id} className="flex justify-between items-center bg-zinc-50 dark:bg-zinc-900 p-1.5 rounded border border-zinc-100 dark:border-zinc-800/40">
                    <span className="font-bold text-zinc-700">{lang.name}</span>
                    <span className="text-zinc-500 font-medium">{lang.proficiency}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Narrative Flow (col-span-8) */}
        <div className="md:col-span-8 space-y-5">
          {/* Summary section */}
          {professionalSummary && (
            <div className="space-y-1.5 text-left hover:opacity-95 transition-opacity">
              <h3 className="font-display font-extrabold text-xs tracking-wider uppercase" style={{ color: themeColor }}>
                About Me
              </h3>
              <p className="text-xs leading-relaxed text-zinc-650 font-sans text-justify whitespace-pre-wrap">
                {professionalSummary}
              </p>
            </div>
          )}

          {/* Dynamically sorted right column */}
          {rightOrder.map(id => rightMap[id])}
        </div>
      </div>
    </div>
  );
}
