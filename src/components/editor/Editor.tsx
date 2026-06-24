/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Trash2, 
  Award,
  Layers, 
  CheckCircle2, 
  AlertCircle, 
  FileText, 
  Printer, 
  Mail, 
  Phone, 
  MapPin, 
  Linkedin, 
  Github, 
  Zap,
  Tag,
  Undo2,
  Cpu,
  RefreshCw,
  FolderOpen,
  Download,
  Upload,
  Cloud,
  Camera,
  CameraOff,
  Check,
  Target
} from 'lucide-react';
import { useResumeStore } from '../../store/useResumeStore';
import { useUIStore } from '../../store/useUIStore';
import { useAuth } from '../../hooks/useAuth';
import { Resume, Experience, Education, TemplateType, LanguageProficiency } from '../../types';
import { toast } from 'sonner';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { ModernTemplate, ClassicTemplate, MinimalTemplate } from './templates';
import AISuggestionsSidebar from './AISuggestionsSidebar';
import SectionReorder from './SectionReorder';

// Helper to calculate real-time ATS score and detailed breakdown
function calculateRealTimeScore(resume: Resume) {
  const content = resume?.content;
  if (!content) {
    return {
      score: 0,
      breakdown: [],
      missingKeywordsChecked: []
    };
  }

  const breakdown = [];

  // 1. Personal Profile & Contact (Max 15pts)
  let contactPts = 0;
  if (content.personalInfo?.email?.trim()) contactPts += 5;
  if (content.personalInfo?.phone?.trim()) contactPts += 5;
  if (content.personalInfo?.location?.trim()) contactPts += 5;
  breakdown.push({
    label: 'Contact Information Specified',
    score: contactPts,
    max: 15,
    passed: contactPts === 15
  });

  // 2. Target Title Specified (Max 10pts)
  const hasTargetTitle = !!content.targetTitle?.trim();
  breakdown.push({
    label: 'Target Job Title Match',
    score: hasTargetTitle ? 10 : 0,
    max: 10,
    passed: hasTargetTitle
  });

  // 3. Professional Summary Strength (Max 15pts)
  const summaryLength = content.professionalSummary?.length || 0;
  let summaryPts = 0;
  if (summaryLength > 120) {
    summaryPts = 15;
  } else if (summaryLength > 40) {
    summaryPts = 8;
  }
  breakdown.push({
    label: 'Professional Summary Depth',
    score: summaryPts,
    max: 15,
    passed: summaryPts === 15
  });

  // 4. Work Experience & STAR Metrics (Max 20pts)
  let expPts = 0;
  const experiences = content.experience || [];
  if (experiences.length > 0) {
    expPts += 10; // base points for having work files
    const fullExpText = experiences.map(e => e.responsibilities || '').join(' ');
    // Check for metrics or quantifiable impact verbs
    const metricRegex = /[0-9]+%|\$[0-9]+|(?:million|billion|revenue|engineered|slashed|reduced|impact|increased)/gi;
    if (metricRegex.test(fullExpText)) {
      expPts += 10;
    }
  }
  breakdown.push({
    label: 'STAR Metrics & Impact',
    score: expPts,
    max: 20,
    passed: expPts === 20
  });

  // 5. Skills Variety & Density (Max 20pts)
  const techSkills = content.skills?.technical || [];
  const softSkills = content.skills?.soft || [];
  let skillPts = 0;
  if (techSkills.length >= 6) skillPts += 12;
  else skillPts += techSkills.length * 2;
  
  if (softSkills.length >= 3) skillPts += 8;
  else skillPts += softSkills.length * 2.5;

  breakdown.push({
    label: 'Core Skills & Competencies',
    score: Math.min(20, Math.round(skillPts)),
    max: 20,
    passed: skillPts >= 18
  });

  // 6. Gemini ATS Keyword Match (Max 20pts)
  let keywordPts = 0;
  const missingKeywordsChecked: { word: string; found: boolean }[] = [];
  const fullContentText = [
    content.professionalSummary || '',
    ...(content.skills?.technical || []),
    ...(content.skills?.soft || []),
    ...(content.experience?.map(e => `${e.position} ${e.responsibilities}`) || []),
    ...(content.projects?.map(p => `${p.projectName} ${p.description}`) || [])
  ].join(' ').toLowerCase();

  const storedMissingKeywords = resume.ai_analysis?.missingKeywords || [];
  if (storedMissingKeywords.length > 0) {
    let foundCount = 0;
    storedMissingKeywords.forEach(kw => {
      const isFound = fullContentText.includes(kw.toLowerCase());
      missingKeywordsChecked.push({ word: kw, found: isFound });
      if (isFound) foundCount++;
    });
    
    // Base 8pt for doing deep audit, additional points per addressed keyword
    const baseKeywordPts = 8;
    const pointsPerMatch = storedMissingKeywords.length > 0 ? (12 / storedMissingKeywords.length) : 0;
    keywordPts = Math.round(baseKeywordPts + (foundCount * pointsPerMatch));
  } else {
    // completeness of projects & education as fallback
    if (content.projects && content.projects.length > 0) keywordPts += 10;
    if (content.education && content.education.length > 0) keywordPts += 10;
  }
  breakdown.push({
    label: 'Industry Keyword Match',
    score: Math.min(20, keywordPts),
    max: 20,
    passed: keywordPts >= 15
  });

  const rawTotal = breakdown.reduce((sum, b) => sum + b.score, 0);

  return {
    score: Math.min(100, Math.max(0, rawTotal)),
    breakdown,
    missingKeywordsChecked
  };
}

const STEPS = [
  { id: 'essentials', title: 'Essentials', desc: 'Contact details' },
  { id: 'summary', title: 'Summary & Goals', desc: 'Pitch and title' },
  { id: 'experience', title: 'Experience', desc: 'STAR Work achievements' },
  { id: 'education', title: 'Education & Skills', desc: 'Tools and degrees' },
  { id: 'ats', title: 'AI ATS Auditor', desc: 'Score optimization' }
];

const PRESET_COLORS = [
  { id: 'zinc', value: '#18181b', label: 'Classic Onyx' },
  { id: 'indigo', value: '#4f46e5', label: 'Indigo Tech' },
  { id: 'emerald', value: '#059669', label: 'Emerald Lead' },
  { id: 'rose', value: '#db2777', label: 'Rose Creative' },
  { id: 'blue', value: '#2563eb', label: 'Corporate Azure' }
];

export default function Editor() {
  const { resumes, currentResumeId, updateResume, addResume, setCurrentResumeId } = useResumeStore();
  const { setActiveView } = useUIStore();
  const { user } = useAuth();
  
  // Step indicator
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [themeColor, setThemeColor] = useState('#4f46e5'); // default Indigo
  const [isLlmLoading, setIsLlmLoading] = useState(false);
  const [isAiSidebarOpen, setIsAiSidebarOpen] = useState(false);
  const [showAtsDetails, setShowAtsDetails] = useState(false);

  // Skill tags temporary states
  const [newTechSkill, setNewTechSkill] = useState('');
  const [newSoftSkill, setNewSoftSkill] = useState('');

  // AI Keyword Suggestion States
  const [suggestedKeywords, setSuggestedKeywords] = useState<{
    coreKeywords: string[];
    technicalSkills: string[];
    softSkills: string[];
  } | null>(null);
  const [isSuggestingKeywords, setIsSuggestingKeywords] = useState(false);
  const [suggestKeywordsError, setSuggestKeywordsError] = useState<string | null>(null);

  // Camera & Image Capture States
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Auto clean-up of camera stream
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // Cleanup on step transitions
  useEffect(() => {
    if (currentStepIdx !== 0 && isCameraActive) {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
      setIsCameraActive(false);
    }
  }, [currentStepIdx, isCameraActive]);

  // Bind camera stream to video element when active and mounted
  useEffect(() => {
    if (isCameraActive && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(err => console.log("Stream play interrupted: ", err));
    }
  }, [isCameraActive]);

  const startCamera = async () => {
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 400, height: 400, facingMode: 'user' }
      });
      streamRef.current = stream;
      setIsCameraActive(true);
    } catch (err: any) {
      console.error("Camera access error:", err);
      let errMsg = 'Could not access the camera hardware. Please check your system permissions.';
      if (err.name === 'NotAllowedError') {
        errMsg = 'Camera access blocked. Please grant camera permission to this origin.';
      } else if (err.name === 'NotFoundError') {
        errMsg = 'No camera device discovered on your computer.';
      }
      setCameraError(errMsg);
      toast.error('Unable to open webcam.');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    if (!videoRef.current) {
      toast.error('Webcam stream is not ready yet.');
      return;
    }
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 400;
      canvas.height = 400;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const video = videoRef.current;
        // Center-crop squaring video dimensions
        const videoWidth = video.videoWidth || 400;
        const videoHeight = video.videoHeight || 400;
        const size = Math.min(videoWidth, videoHeight);
        const sx = (videoWidth - size) / 2;
        const sy = (videoHeight - size) / 2;
        ctx.drawImage(video, sx, sy, size, size, 0, 0, 400, 400);
        
        const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
        updatePersonalInfo('photoUrl', dataUrl);
        updatePersonalInfo('showPhoto', true);
        toast.success('Professional portrait snapped!');
        stopCamera();
      }
    } catch (err: any) {
      console.error("Snapshot capture failure:", err);
      toast.error('Snap error: ' + err.message);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file (PNG/JPG).');
      return;
    }

    if (file.size > 1.5 * 1024 * 1024) {
      toast.error('Photo size exceeds 1.5 MB limit. Please select a lighter image.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        updatePersonalInfo('photoUrl', event.target.result as string);
        updatePersonalInfo('showPhoto', true);
        toast.success('Professional headshot loaded!');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    updatePersonalInfo('photoUrl', '');
    updatePersonalInfo('showPhoto', false);
    toast.success('Photo removed.');
  };

  // Active resume resolution
  const activeResume = resumes.find(r => r.id === currentResumeId) || resumes[0];

  // Calculate real-time ATS optimization stats
  const atsResult = calculateRealTimeScore(activeResume);

  // Auto-save feedback state
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving'>('saved');
  const prevResumeIdRef = useRef<string | null>(null);
  const prevContentRef = useRef<string>('');

  useEffect(() => {
    if (!activeResume) return;

    const currentSerialized = JSON.stringify({
      title: activeResume.title,
      template: activeResume.template,
      content: activeResume.content,
      ai_analysis: activeResume.ai_analysis,
    });

    // If we switched resumes, update references and keep 'saved' style
    if (prevResumeIdRef.current !== activeResume.id) {
      prevResumeIdRef.current = activeResume.id;
      prevContentRef.current = currentSerialized;
      setSaveStatus('saved');
      return;
    }

    // If content is identical, skip saving flicker
    if (prevContentRef.current === currentSerialized) {
      return;
    }

    // Otherwise, user is active! Trigger 'saving' and resolve to 'saved'
    prevContentRef.current = currentSerialized;
    setSaveStatus('saving');

    const timer = setTimeout(() => {
      setSaveStatus('saved');
    }, 1000);

    return () => clearTimeout(timer);
  }, [activeResume]);

  // Ref for print extraction
  const printAreaRef = useRef<HTMLDivElement>(null);

  // Backup & Import Refs/Handlers
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExportJSON = () => {
    try {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(activeResume, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      
      const fileName = `${activeResume.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-backup.json`;
      downloadAnchor.setAttribute("download", fileName);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      
      toast.success('Backup exported successfully!', {
        description: `Saved as ${fileName}`
      });
    } catch (err: any) {
      toast.error('Failed to export backup', {
        description: err.message || 'Unknown error'
      });
    }
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        
        if (!parsed || typeof parsed !== 'object') {
          throw new Error('File content is not a valid JSON object.');
        }
        if (!parsed.title || !parsed.content) {
          throw new Error('Backup must contain a resume "title" and "content".');
        }

        const importedResume: Resume = {
          ...parsed,
          id: `resume-${Date.now()}`,
          user_id: user?.id || '',
          created_at: parsed.created_at || new Date().toISOString(),
          updated_at: new Date().toISOString()
        };

        addResume(importedResume);
        setCurrentResumeId(importedResume.id);

        toast.success('Backup restored successfully!', {
          description: `Loaded "${importedResume.title}" in the builder.`
        });
      } catch (err: any) {
        toast.error('Failed to import backup file', {
          description: err.message || 'Please check the file format.'
        });
      } finally {
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
    };
    reader.onerror = () => {
      toast.error('Error reading the backup file.');
    };
    reader.readAsText(file);
  };

  if (!activeResume) {
    return (
      <div className="p-12 text-center text-zinc-500 font-sans">
        <h3 className="text-lg font-semibold">No active resume loaded</h3>
        <button
          onClick={() => setActiveView('dashboard')}
          className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-xl"
        >
          Go to Dashboard
        </button>
      </div>
    );
  }

  const content = activeResume.content;
  const personalInfo = content.personalInfo;
  const targetTitle = content.targetTitle || '';
  const professionalSummary = content.professionalSummary || '';
  const experienceList = content.experience || [];
  const educationList = content.education || [];
  const technicalSkills = content.skills?.technical || [];
  const softSkills = content.skills?.soft || [];

  // Update handlers
  const updatePersonalInfo = (field: string, value: any) => {
    updateResume(activeResume.id, {
      content: {
        ...content,
        personalInfo: {
          ...personalInfo,
          [field]: value
        }
      }
    });
  };

  const updateRootContent = (field: string, value: any) => {
    updateResume(activeResume.id, {
      content: {
        ...content,
        [field]: value
      }
    });
  };

  const switchTemplate = (tmpl: TemplateType) => {
    updateResume(activeResume.id, { template: tmpl });
    toast.success(`Swapped to ${tmpl.toUpperCase()} Template style!`);
  };

  // Add standard experience
  const handleAddExperience = () => {
    const newExp: Experience = {
      id: `exp-${Date.now()}`,
      companyName: '',
      position: '',
      startDate: '',
      endDate: '',
      isCurrentRole: false,
      responsibilities: ''
    };
    updateRootContent('experience', [...experienceList, newExp]);
  };

  const handleUpdateExperience = (id: string, field: keyof Experience, value: any) => {
    const updated = experienceList.map((exp) => {
      if (exp.id === id) {
        return { ...exp, [field]: value };
      }
      return exp;
    });
    updateRootContent('experience', updated);
  };

  const handleRemoveExperience = (id: string) => {
    const filtered = experienceList.filter((exp) => exp.id !== id);
    updateRootContent('experience', filtered);
    toast.info('Experience card removed');
  };

  // Add education
  const handleAddEducation = () => {
    const newEdu: Education = {
      id: `edu-${Date.now()}`,
      institution: '',
      degree: '',
      graduationYear: ''
    };
    updateRootContent('education', [...educationList, newEdu]);
  };

  const handleUpdateEducation = (id: string, field: keyof Education, value: string) => {
    const updated = educationList.map((edu) => {
      if (edu.id === id) {
        return { ...edu, [field]: value };
      }
      return edu;
    });
    updateRootContent('education', updated);
  };

  const handleRemoveEducation = (id: string) => {
    const filtered = educationList.filter((edu) => edu.id !== id);
    updateRootContent('education', filtered);
    toast.info('Education record removed');
  };

  // Tag skill controls
  const handleAddTechSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTechSkill.trim()) return;
    if (technicalSkills.includes(newTechSkill.trim())) {
      toast.warning('Skill already exists');
      return;
    }
    const updated = [...technicalSkills, newTechSkill.trim()];
    updateResume(activeResume.id, {
      content: {
        ...content,
        skills: {
          ...content.skills,
          technical: updated
        }
      }
    });
    setNewTechSkill('');
  };

  const handleRemoveTechSkill = (skill: string) => {
    const filtered = technicalSkills.filter((s) => s !== skill);
    updateResume(activeResume.id, {
      content: {
        ...content,
        skills: {
          ...content.skills,
          technical: filtered
        }
      }
    });
  };

  const handleAddSoftSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSoftSkill.trim()) return;
    if (softSkills.includes(newSoftSkill.trim())) {
      toast.warning('Skill already exists');
      return;
    }
    const updated = [...softSkills, newSoftSkill.trim()];
    updateResume(activeResume.id, {
      content: {
        ...content,
        skills: {
          ...content.skills,
          soft: updated
        }
      }
    });
    setNewSoftSkill('');
  };

  const handleRemoveSoftSkill = (skill: string) => {
    const filtered = softSkills.filter((s) => s !== skill);
    updateResume(activeResume.id, {
      content: {
        ...content,
        skills: {
          ...content.skills,
          soft: filtered
        }
      }
    });
  };

  // CALL SERVER-SIDE GEMINI AI API
  const handleOptimiseWithAI = async () => {
    setIsLlmLoading(true);
    toast.loading('Gemini AI is analyzing resume with professional ATS guidelines...', { id: 'ai-run' });

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          content: {
            personalInfo: activeResume.content.personalInfo,
            professionalSummary: activeResume.content.professionalSummary,
            education: activeResume.content.education,
            skills: activeResume.content.skills,
            experience: activeResume.content.experience,
            projects: activeResume.content.projects,
            languages: activeResume.content.languages
          },
          targetTitle: activeResume.content.targetTitle || 'Senior Software Leader'
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Server rejected AI generation request.');
      }

      const parsedResult = await response.json();

      // Successfully generated. Update the resume score & analysis metrics inside state!
      updateResume(activeResume.id, {
        ats_score: parsedResult.atsScore || 75,
        ai_analysis: parsedResult,
        // Proactively merge the AI written professional summary if generated and fields are blank
        content: {
          ...content,
          professionalSummary: parsedResult.summary || content.professionalSummary
        }
      });

      toast.success('Resume optimized by Gemini AI!', {
        description: `New score calculated: ${parsedResult.atsScore}%. Head to step 5 for suggestions.`,
        id: 'ai-run',
      });
      
      // Pivot to the ATS Auditor step to see results visually!
      setCurrentStepIdx(4);

    } catch (err: any) {
      console.error(err);
      toast.error('AI Optimization failed', {
        description: err.message || 'Check Server Logs.',
        id: 'ai-run',
      });
    } finally {
      setIsLlmLoading(false);
    }
  };

  // Selectable printing style triggers
  const handlePrint = () => {
    toast.success('Opening print dialog...', {
      description: 'Choose "Save as PDF" for selectable vector-text formatting.'
    });
    window.print();
  };

  const handleSuggestKeywords = async () => {
    if (!targetTitle.trim()) {
      toast.error('Please enter a target job title first.', {
        description: 'E.g. Senior Frontend Engineer'
      });
      return;
    }

    setIsSuggestingKeywords(true);
    setSuggestKeywordsError(null);
    toast.loading('Analyzing title expectation with recruiter intelligence...', { id: 'keywords-run' });

    try {
      const response = await fetch('/api/suggest-keywords', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ targetTitle: targetTitle.trim() })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Server rejected request.');
      }

      const data = await response.json();
      setSuggestedKeywords(data);
      toast.success('Successfully retrieved customized key phrase expectations!', { id: 'keywords-run' });
    } catch (err: any) {
      console.error(err);
      setSuggestKeywordsError(err.message || 'Key expectation retrieve failed.');
      toast.error('Could not load suggestions', {
        description: err.message || 'Please check server logs.',
        id: 'keywords-run'
      });
    } finally {
      setIsSuggestingKeywords(false);
    }
  };

  const handleToggleSuggestedTechSkill = (skill: string) => {
    const exists = technicalSkills.includes(skill);
    let updated;
    if (exists) {
      updated = technicalSkills.filter(s => s !== skill);
    } else {
      updated = [...technicalSkills, skill];
    }
    updateResume(activeResume.id, {
      content: {
        ...content,
        skills: {
          ...content.skills,
          technical: updated
        }
      }
    });
    toast.success(exists ? `Skill "${skill}" removed.` : `Skill "${skill}" added!`);
  };

  const handleToggleSuggestedSoftSkill = (skill: string) => {
    const exists = softSkills.includes(skill);
    let updated;
    if (exists) {
      updated = softSkills.filter(s => s !== skill);
    } else {
      updated = [...softSkills, skill];
    }
    updateResume(activeResume.id, {
      content: {
        ...content,
        skills: {
          ...content.skills,
          soft: updated
        }
      }
    });
    toast.success(exists ? `Soft skill "${skill}" removed.` : `Soft skill "${skill}" added!`);
  };

  const handleToggleSuggestedKeyword = (kw: string) => {
    const currentAtsAnalysis = activeResume.ai_analysis || {
      atsScore: 70,
      strengthAnalysis: 'Please run deep AI analysis for customized recommendation reports.',
      missingKeywords: [],
      improvementSuggestions: ['Fill out all step components first.'],
      summary: '',
      experienceBullets: [],
      projectDescriptions: [],
      recommendedSkills: []
    };
    const currentKws = currentAtsAnalysis.missingKeywords || [];
    const exists = currentKws.includes(kw);
    let updated;
    if (exists) {
      updated = currentKws.filter((k: string) => k !== kw);
    } else {
      updated = [...currentKws, kw];
    }

    const currentScore = activeResume.ats_score || 0;

    updateResume(activeResume.id, {
      ats_score: currentScore,
      ai_analysis: {
        ...currentAtsAnalysis,
        missingKeywords: updated
      }
    });
    toast.success(exists ? `Keyword "${kw}" unlinked from targets.` : `Target keyword "${kw}" added to ATS watchlist!`);
  };

  const [isExportingPDF, setIsExportingPDF] = useState(false);

  const handleExportPDF = async () => {
    const element = printAreaRef.current;
    if (!element) {
      toast.error('Could not find the resume preview to generate PDF.');
      return;
    }

    setIsExportingPDF(true);
    const toastId = toast.loading('Generating selectable PDF...', {
      description: 'Assembling elements and vector-formatting text layers...'
    });

    // Save current design attributes & Tailwind classes to restore post-compile
    const originalHeight = element.style.height;
    const originalMaxHeight = element.style.maxHeight;
    const originalOverflow = element.style.overflow;
    const originalBoxShadow = element.style.boxShadow;
    const originalBorderRadius = element.style.borderRadius;
    const originalBorder = element.style.border;

    const hadAspect = element.classList.contains('aspect-[1/1.4]');
    const hadOverflow = element.classList.contains('overflow-y-auto');
    const hadRounded = element.classList.contains('rounded-2xl');
    const hadShadow = element.classList.contains('shadow-lg');
    const hadBorder = element.classList.contains('border');

    // Force element to expand fully without layout constraints, borders, or scrollbars
    element.style.height = 'auto';
    element.style.maxHeight = 'none';
    element.style.overflow = 'visible';
    element.style.boxShadow = 'none';
    element.style.borderRadius = '0px';
    element.style.border = 'none';

    if (hadAspect) element.classList.remove('aspect-[1/1.4]');
    if (hadOverflow) element.classList.remove('overflow-y-auto');
    if (hadRounded) element.classList.remove('rounded-2xl');
    if (hadShadow) element.classList.remove('shadow-lg');
    if (hadBorder) element.classList.remove('border');

    const restoreStyles = () => {
      element.style.height = originalHeight;
      element.style.maxHeight = originalMaxHeight;
      element.style.overflow = originalOverflow;
      element.style.boxShadow = originalBoxShadow;
      element.style.borderRadius = originalBorderRadius;
      element.style.border = originalBorder;

      if (hadAspect) element.classList.add('aspect-[1/1.4]');
      if (hadOverflow) element.classList.add('overflow-y-auto');
      if (hadRounded) element.classList.add('rounded-2xl');
      if (hadShadow) element.classList.add('shadow-lg');
      if (hadBorder) element.classList.add('border');
    };

    try {
      // Create a document with pt (points) as unit
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'pt',
        format: 'a4',
        hotfixes: ['px_scaling']
      });

      // Scale content to fit standard A4 width beautifully
      const margin = 20;
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const contentWidth = pdfWidth - (margin * 2);

      await pdf.html(element, {
        html2canvas: {
          scale: contentWidth / element.offsetWidth,
          useCORS: true,
          logging: false,
          allowTaint: true,
          backgroundColor: '#ffffff'
        },
        x: margin,
        y: margin,
        autoPaging: 'text',
        margin: [margin, margin, margin, margin],
        callback: function (doc) {
          restoreStyles();
          const fileName = `${activeResume.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.pdf`;
          doc.save(fileName);
          toast.success('PDF exported successfully!', {
            id: toastId,
            description: `Downloaded ${fileName} with selectable text.`
          });
          setIsExportingPDF(false);
        }
      });
    } catch (err: any) {
      console.error('PDF generation error:', err);
      restoreStyles();
      toast.error('Failed to export PDF', {
        id: toastId,
        description: 'Trying fallback high-fidelity canvas export...'
      });
      
      // Fallback: high-res canvas image PDF
      try {
        // Apply styling for image render too
        element.style.height = 'auto';
        element.style.maxHeight = 'none';
        element.style.overflow = 'visible';
        element.style.boxShadow = 'none';
        element.style.borderRadius = '0px';
        element.style.border = 'none';

        if (hadAspect) element.classList.remove('aspect-[1/1.4]');
        if (hadOverflow) element.classList.remove('overflow-y-auto');
        if (hadRounded) element.classList.remove('rounded-2xl');
        if (hadShadow) element.classList.remove('shadow-lg');
        if (hadBorder) element.classList.remove('border');

        const canvas = await html2canvas(element, {
          scale: 2,
          useCORS: true,
          logging: false,
          backgroundColor: '#ffffff',
          scrollX: 0,
          scrollY: 0
        });
        
        restoreStyles();

        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF({
          orientation: 'portrait',
          unit: 'pt',
          format: 'a4'
        });
        
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();
        const imgWidth = canvas.width;
        const imgHeight = canvas.height;
        const ratio = imgWidth / imgHeight;
        
        let renderWidth = pdfWidth;
        let renderHeight = pdfWidth / ratio;
        
        if (renderHeight > pdfHeight) {
          renderHeight = pdfHeight;
          renderWidth = pdfHeight * ratio;
        }
        
        pdf.addImage(imgData, 'PNG', 0, 0, renderWidth, renderHeight, undefined, 'FAST');
        const fileName = `${activeResume.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.pdf`;
        pdf.save(fileName);
        
        toast.success('PDF compiled via high-res snapshot!', {
          id: toastId,
          description: `Downloaded ${fileName}`
        });
      } catch (fallbackErr: any) {
        console.error('Fallback export error:', fallbackErr);
        restoreStyles();
        toast.error('Could not compile PDF', {
          id: toastId,
          description: fallbackErr.message || 'Please use standard print dialog.'
        });
      } finally {
        setIsExportingPDF(false);
      }
    }
  };

  const fullContentText = [
    content?.professionalSummary || '',
    ...(content?.skills?.technical || []),
    ...(content?.skills?.soft || []),
    ...(content?.experience?.map(e => `${e.position} ${e.responsibilities}`) || []),
    ...(content?.projects?.map(p => `${p.projectName} ${p.description}`) || [])
  ].join(' ').toLowerCase();

  return (
    <div id="editor-workspace" className="radial-mesh min-h-screen py-6 px-4 md:px-8 font-sans">
      
      {/* Hide controls on standard media printing */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #print-export-preview-box, #print-export-preview-box * {
            visibility: visible;
          }
          #print-export-preview-box {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            height: auto;
            border: none !important;
            box-shadow: none !important;
            background: white !important;
            color: black !important;
          }
        }
      `}</style>

      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Workspace Top Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200/60 dark:border-zinc-800/60">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveView('dashboard')}
              type="button"
              className="p-2 border border-zinc-200 dark:border-zinc-800 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-900 text-zinc-500 dark:text-zinc-400 focus:outline-none"
              title="Return to list dashboard"
            >
              <Undo2 className="w-5 h-5" />
            </button>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-mono tracking-widest uppercase font-semibold text-zinc-400">Builder Workspace</span>
                <span className="text-zinc-300 dark:text-zinc-800 text-[10px] font-mono">•</span>
                
                {/* Auto-save Status Indicator */}
                <span className={`flex items-center gap-1.5 text-[10px] font-mono font-medium transition-all duration-300 ${
                  saveStatus === 'saving' 
                    ? 'text-indigo-500 animate-pulse' 
                    : 'text-emerald-600 dark:text-emerald-400 font-semibold'
                }`} title="Changes are automatically backed up to local storage">
                  <Cloud className={`w-3.5 h-3.5 ${saveStatus === 'saving' ? 'animate-bounce' : ''}`} />
                  <span>{saveStatus === 'saving' ? 'Saving...' : 'Saved'}</span>
                </span>

                {isLlmLoading && (
                  <>
                    <span className="text-zinc-300 dark:text-zinc-800 text-[10px] font-mono">•</span>
                    <span className="flex items-center gap-1 text-[10px] bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded-full border border-indigo-200/40 animate-pulse">
                      <RefreshCw className="w-2.5 h-2.5 animate-spin" /> Processing AI
                    </span>
                  </>
                )}
              </div>
              <h2 className="font-display font-bold text-xl text-zinc-900 dark:text-zinc-100 truncate max-w-[240px]">
                {activeResume.title}
              </h2>
            </div>

            {/* ATS Real-time Metric Badge with Hover/Click Details Popover */}
            <div className="relative ml-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowAtsDetails(!showAtsDetails)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border font-mono text-xs font-bold transition-all cursor-pointer ${
                  atsResult.score >= 80 
                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20 shadow-sm shadow-emerald-500/5'
                    : atsResult.score >= 60
                      ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20 hover:bg-amber-500/20'
                      : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20 hover:bg-rose-500/20'
                }`}
                title="View Real-time ATS Optimization Audit checklist"
              >
                <Award className={`w-3.5 h-3.5 ${atsResult.score >= 80 ? 'animate-pulse' : ''}`} />
                <span>ATS Match: {atsResult.score}%</span>
              </button>

              <AnimatePresence>
                {showAtsDetails && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute left-0 md:left-auto md:-right-20 mt-2 w-[340px] md:w-[400px] z-50 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-xl p-5 text-zinc-900 dark:text-zinc-100 font-sans"
                  >
                    {/* Popover Header */}
                    <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800/85 pb-3 mb-4">
                      <div>
                        <h4 className="font-display font-bold text-sm tracking-tight text-zinc-900 dark:text-zinc-100">
                          Live ATS Optimiser
                        </h4>
                        <p className="text-[9px] text-indigo-500 font-mono tracking-wider">
                          REAL-TIME TRACKING INDEX
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowAtsDetails(false)}
                        className="text-xs hover:bg-zinc-100 dark:hover:bg-zinc-900 px-2 py-1 rounded-lg text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-all font-bold"
                      >
                        ✕
                      </button>
                    </div>

                    {/* Ring progress layout */}
                    <div className="flex items-center gap-4 bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-100 dark:border-zinc-900 rounded-xl p-3 mb-4">
                      <div className="relative w-12 h-12 flex items-center justify-center shrink-0">
                        <svg className="w-12 h-12 transform -rotate-90">
                          <circle
                            cx="24"
                            cy="24"
                            r="20"
                            className="stroke-zinc-200 dark:stroke-zinc-800"
                            strokeWidth="3.5"
                            fill="transparent"
                          />
                          <circle
                            cx="24"
                            cy="24"
                            r="20"
                            className={`transition-all duration-500 ${
                              atsResult.score >= 80 
                                ? 'stroke-emerald-500' 
                                : atsResult.score >= 60 
                                  ? 'stroke-amber-500' 
                                  : 'stroke-rose-500'
                            }`}
                            strokeWidth="3.5"
                            fill="transparent"
                            strokeDasharray={`${2 * Math.PI * 20}`}
                            strokeDashoffset={`${2 * Math.PI * 20 * (1 - atsResult.score / 100)}`}
                          />
                        </svg>
                        <span className="absolute inset-0 flex items-center justify-center font-mono font-bold text-xs">
                          {atsResult.score}%
                        </span>
                      </div>
                      <div>
                        <div className="font-semibold text-xs text-zinc-800 dark:text-zinc-200">
                          {atsResult.score >= 80 
                            ? 'Excellent ATS Match! ✓' 
                            : atsResult.score >= 60 
                              ? 'Good Match, but room to grow' 
                              : 'Highly recommended to audit'}
                        </div>
                        <p className="text-[10px] text-zinc-500 leading-normal">
                          Dynamic checklist scans layout density, action verbs, and target roles in real-time.
                        </p>
                      </div>
                    </div>

                    {/* Checklist parameters */}
                    <div className="space-y-2.5 mb-4">
                      {atsResult.breakdown.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center text-xs">
                          <div className="flex items-center gap-2">
                            {item.passed ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                            ) : (
                              <AlertCircle className="w-3.5 h-3.5 text-zinc-400 dark:text-zinc-600 shrink-0" />
                            )}
                            <span className={item.passed ? 'text-zinc-800 dark:text-zinc-200 font-medium' : 'text-zinc-400 dark:text-zinc-500'}>
                              {item.label}
                            </span>
                          </div>
                          <span className="font-mono text-[10px] text-zinc-500">
                            {item.score}/{item.max}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Interactive Keyword Checker */}
                    <div className="border-t border-zinc-100 dark:border-zinc-800/80 pt-3">
                      <div className="text-xs font-semibold mb-2 flex items-center justify-between">
                        <span>Gemini Target Keywords Audit</span>
                        <span className="text-[9px] font-mono bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 px-1.5 py-0.5 rounded font-bold">
                          AI Scanned
                        </span>
                      </div>
                      
                      {atsResult.missingKeywordsChecked.length > 0 ? (
                        <div>
                          <p className="text-[10px] text-zinc-500 mb-2 leading-relaxed">
                            Integrate these keywords anywhere in your text. Fixed terms automatically turn green!
                          </p>
                          <div className="flex flex-wrap gap-1.5 max-h-[105px] overflow-y-auto pr-1">
                            {atsResult.missingKeywordsChecked.map((kw, idx) => (
                              <span 
                                key={idx} 
                                className={`text-[10px] px-2 py-0.5 rounded-full font-medium transition-all ${
                                  kw.found 
                                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20' 
                                    : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-500 dark:text-zinc-400 border border-transparent'
                                }`}
                              >
                                {kw.found ? '✓' : ''} {kw.word}
                              </span>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="text-center py-2">
                          <p className="text-[10px] text-zinc-400 dark:text-zinc-500 mb-3 leading-normal">
                            Retrieve deep target keywords optimized precisely for your dream job title with Gemini.
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setShowAtsDetails(false);
                              handleOptimiseWithAI();
                            }}
                            disabled={isLlmLoading}
                            className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-all disabled:opacity-50 cursor-pointer"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Scan Keywords with Gemini AI</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Hidden Input for Backup Restoring */}
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImportJSON}
              className="hidden"
            />
            
            <button
              id="toggle-ai-sidebar-btn"
              onClick={() => setIsAiSidebarOpen(true)}
              className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:hover:bg-indigo-900/60 text-indigo-650 dark:text-indigo-300 font-bold text-sm transition-all border border-indigo-150 dark:border-indigo-900/40 relative overflow-hidden shadow-sm shadow-indigo-500/10 cursor-pointer"
              title="Open Gemini AI Suggestions Assistant"
            >
              <Sparkles className="w-4 h-4 text-indigo-500 animate-pulse" />
              <span className="hidden leading-none md:inline">AI Suggestions</span>
              <span className="absolute top-1 right-1 flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-indigo-500"></span>
              </span>
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800 font-semibold text-sm transition-all"
              title="Upload JSON Resume Backup"
            >
              <Upload className="w-4 h-4" />
              <span className="hidden md:inline">Import Backup</span>
            </button>

            <button
              onClick={handleExportJSON}
              className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800 font-semibold text-sm transition-all"
              title="Download JSON Resume Backup"
            >
              <Download className="w-4 h-4" />
              <span className="hidden md:inline">Export Backup</span>
            </button>

            <button
              onClick={handleOptimiseWithAI}
              disabled={isLlmLoading}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 hover:opacity-95 active:scale-95 disabled:opacity-50 text-white font-semibold text-sm shadow-md shadow-indigo-500/10 cursor-pointer transition-all"
            >
              <Sparkles className={`w-4 h-4 ${isLlmLoading ? 'animate-spin text-amber-300' : ''}`} />
              <span>{isLlmLoading ? 'Analyzing...' : 'Audit Resume with AI'}</span>
            </button>

            <button
              onClick={handleExportPDF}
              disabled={isExportingPDF}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800 font-semibold text-sm transition-all disabled:opacity-50"
              title="Save resume as selectable PDF via jsPDF & html2canvas"
            >
              <FileText className="w-4 h-4 text-indigo-500" />
              <span>{isExportingPDF ? 'Exporting...' : 'Export PDF'}</span>
            </button>

            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800 font-semibold text-sm transition-all"
              title="Open standard browser print/save layout"
            >
              <Printer className="w-4 h-4" />
              <span>Print</span>
            </button>
          </div>
        </div>

        {/* Step Progression Indicators */}
        <div id="step-nav-bar" className="flex items-center justify-between overflow-x-auto space-x-2 p-1.5 rounded-2xl bg-zinc-100/60 dark:bg-zinc-900/40 border border-zinc-200/40 dark:border-zinc-800/40">
          {STEPS.map((step, idx) => {
            const isCompleted = idx < currentStepIdx;
            const isActive = idx === currentStepIdx;
            return (
              <button
                key={step.id}
                onClick={() => setCurrentStepIdx(idx)}
                className={`flex-1 min-w-[120px] flex items-center gap-2.5 p-2 rounded-xl text-left transition-all duration-200 ${
                  isActive 
                    ? 'bg-white dark:bg-zinc-950 shadow-sm border border-zinc-200/40 dark:border-zinc-800/40 text-indigo-600 dark:text-indigo-400' 
                    : 'text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300'
                }`}
              >
                <div className={`w-6 h-6 rounded-lg font-mono font-bold text-xs flex items-center justify-center shrink-0 border ${
                  isActive 
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : isCompleted 
                      ? 'bg-indigo-100 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border-indigo-200/30'
                      : 'bg-zinc-100 dark:bg-zinc-800/60 text-zinc-400 border-transparent'
                }`}>
                  {isCompleted ? '✓' : idx + 1}
                </div>
                <div className="truncate">
                  <h4 className="text-xs font-bold leading-tight">{step.title}</h4>
                  <p className="text-[9px] text-zinc-400 leading-none">{step.desc}</p>
                </div>
              </button>
            )
          })}
        </div>

        {/* Two-Column Workspace Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT COLUMN: Input Forms (7/12 cols) */}
          <div className="lg:col-span-6 space-y-6">
            <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800/60 shadow-sm min-h-[500px] flex flex-col justify-between">
              
              <div>
                {/* Step Title Header */}
                <div className="border-b border-zinc-100 dark:border-zinc-800/80 pb-4 mb-6">
                  <span className="text-[10px] font-mono uppercase tracking-widest font-semibold text-zinc-400">Step {currentStepIdx + 1} of 5</span>
                  <h3 className="font-display font-bold text-xl text-zinc-900 dark:text-zinc-50">{STEPS[currentStepIdx].title}</h3>
                </div>

                {/* STEP CONTENT SWITCHERS */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentStepIdx}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.2 }}
                  >
                    {/* step 1: Essentials */}
                    {currentStepIdx === 0 && (
                      <div className="space-y-4 font-sans text-sm">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-1 text-left">
                            <label className="font-semibold text-zinc-700 dark:text-zinc-300 text-xs">Full Name</label>
                            <input
                              type="text"
                              value={personalInfo.fullName}
                              onChange={(e) => updatePersonalInfo('fullName', e.target.value)}
                              placeholder="e.g. Jordan Vance"
                              className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-transparent text-zinc-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                            />
                          </div>
                          <div className="space-y-1 text-left">
                            <label className="font-semibold text-zinc-700 dark:text-zinc-300 text-xs">Contact Email</label>
                            <input
                              type="email"
                              value={personalInfo.email}
                              onChange={(e) => updatePersonalInfo('email', e.target.value)}
                              placeholder="e.g. jordan.vance@recruiter.com"
                              className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-transparent text-zinc-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-1 text-left">
                            <label className="font-semibold text-zinc-700 dark:text-zinc-300 text-xs">Phone Number</label>
                            <input
                              type="text"
                              value={personalInfo.phone}
                              onChange={(e) => updatePersonalInfo('phone', e.target.value)}
                              placeholder="e.g. +1 (555) 834-0192"
                              className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-transparent text-zinc-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                            />
                          </div>
                          <div className="space-y-1 text-left">
                            <label className="font-semibold text-zinc-700 dark:text-zinc-300 text-xs">Location Office</label>
                            <input
                              type="text"
                              value={personalInfo.location}
                              onChange={(e) => updatePersonalInfo('location', e.target.value)}
                              placeholder="e.g. San Francisco, CA"
                              className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-transparent text-zinc-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                          <div className="space-y-1 text-left">
                            <label className="font-semibold text-zinc-700 dark:text-zinc-300 text-xs">LinkedIn Profile Url</label>
                            <input
                              type="text"
                              value={personalInfo.linkedinUrl || ''}
                              onChange={(e) => updatePersonalInfo('linkedinUrl', e.target.value)}
                              placeholder="e.g. linkedin.com/in/jordan"
                              className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-transparent text-zinc-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                            />
                          </div>
                          <div className="space-y-1 text-left">
                            <label className="font-semibold text-zinc-700 dark:text-zinc-300 text-xs">GitHub Profile Url</label>
                            <input
                              type="text"
                              value={personalInfo.githubUrl || ''}
                              onChange={(e) => updatePersonalInfo('githubUrl', e.target.value)}
                              placeholder="e.g. github.com/jordan"
                              className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-transparent text-zinc-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                            />
                          </div>
                        </div>

                        {/* Professional Portrait Section */}
                        <div className="mt-6 pt-5 border-t border-zinc-100 dark:border-zinc-850 text-left space-y-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <h4 className="font-display font-bold text-xs uppercase tracking-wider text-zinc-800 dark:text-zinc-200">
                                Professional Headshot Profile
                              </h4>
                              <p className="text-[10px] text-zinc-400 dark:text-zinc-500 leading-tight">
                                Toggle rendering of your passport or professional headshot photo on supporting templates.
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              {personalInfo.photoUrl && (
                                <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-semibold text-zinc-750 dark:text-zinc-300">
                                  <input
                                    type="checkbox"
                                    checked={!!personalInfo.showPhoto}
                                    onChange={(e) => updatePersonalInfo('showPhoto', e.target.checked)}
                                    className="rounded border-zinc-300 dark:border-zinc-800 text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                                  />
                                  <span>Render photo in resume</span>
                                </label>
                              )}
                            </div>
                          </div>

                          <div className="bg-zinc-50/50 dark:bg-zinc-900/30 border border-zinc-200/50 dark:border-zinc-800/80 rounded-2xl p-4 flex flex-col md:flex-row gap-5 items-center">
                            {/* Photo and controls frame */}
                            <div className="relative w-24 h-24 rounded-full border-2 border-zinc-250 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center overflow-hidden shrink-0 group shadow-sm">
                              {personalInfo.photoUrl ? (
                                <>
                                  <img 
                                    src={personalInfo.photoUrl} 
                                    alt="Profile Candidate portrait" 
                                    className="w-full h-full object-cover"
                                    referrerPolicy="no-referrer"
                                  />
                                  <button
                                    type="button"
                                    onClick={handleRemovePhoto}
                                    className="absolute inset-0 bg-red-600/95 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-[10px] font-bold uppercase tracking-wider gap-1"
                                    title="Unlink and discard portrait image"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" /> Remove
                                  </button>
                                </>
                              ) : (
                                <div className="text-zinc-400 dark:text-zinc-650 flex flex-col items-center">
                                  <Camera className="w-6 h-6 animate-pulse mb-1 text-zinc-400" />
                                  <span className="text-[9px] font-mono font-bold tracking-wider uppercase">NO PHOTO</span>
                                </div>
                              )}
                            </div>

                            {/* Camera feed / upload triggers container */}
                            <div className="flex-1 space-y-3 w-full">
                              {!isCameraActive ? (
                                <div className="flex flex-col sm:flex-row gap-2">
                                  {/* Camera activation button */}
                                  <button
                                    type="button"
                                    onClick={startCamera}
                                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-zinc-200 dark:border-zinc-800 dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-all font-mono shadow-sm"
                                  >
                                    <Camera className="w-4 h-4 text-indigo-500" />
                                    <span>Capture Webcam Photo</span>
                                  </button>

                                  {/* Base64 File Uploader */}
                                  <label className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-zinc-200 dark:border-zinc-800 dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-all font-mono cursor-pointer shadow-sm">
                                    <Upload className="w-4 h-4 text-amber-500" />
                                    <span>Upload Headshot File</span>
                                    <input
                                      type="file"
                                      accept="image/*"
                                      onChange={handlePhotoUpload}
                                      className="hidden"
                                    />
                                  </label>
                                </div>
                              ) : (
                                <div className="space-y-3 border border-indigo-500/20 bg-indigo-500/5 p-3 rounded-2xl">
                                  {/* Real Webcam Stream Display Frame */}
                                  <div className="relative w-full aspect-square max-w-[180px] mx-auto rounded-full border-2 border-indigo-500 overflow-hidden bg-black shadow-inner">
                                    <video
                                      ref={videoRef}
                                      autoPlay
                                      playsInline
                                      muted
                                      className="w-full h-full object-cover scale-x-[-1]"
                                    />
                                    <div className="absolute top-1.5 right-1.5 bg-red-600 text-white text-[8px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider animate-pulse">
                                      Cam Live
                                    </div>
                                  </div>

                                  <div className="flex gap-2 justify-center">
                                    <button
                                      type="button"
                                      onClick={capturePhoto}
                                      className="flex-1 max-w-[200px] flex items-center justify-center gap-1 pl-2 pr-3 py-1.5 text-xs font-extrabold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white transition-all font-mono shadow-sm"
                                    >
                                      ✓ Capture Snapshot
                                    </button>
                                    <button
                                      type="button"
                                      onClick={stopCamera}
                                      className="px-3 py-1.5 text-xs font-medium rounded-lg bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 transition-all"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                </div>
                              )}

                              {cameraError && (
                                <p className="text-[10px] text-red-500 bg-red-500/5 border border-red-500/10 px-2 py-1.5 rounded-md mt-1 leading-relaxed">
                                  ⚠️ {cameraError}
                                </p>
                              )}
                              
                              {!isCameraActive && !personalInfo.photoUrl && (
                                <div className="text-[10.5px] text-zinc-400 dark:text-zinc-500 flex items-center gap-1.5 pl-1 leading-relaxed">
                                  <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                                  <span>Snap an image securely using your browser's integrated webcam or upload a local image file. Images are preserved fully client-side.</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* step 2: Target summary goals */}
                    {currentStepIdx === 1 && (
                      <div className="space-y-4 font-sans text-sm">
                        <div className="space-y-1 text-left">
                          <label className="font-semibold text-zinc-700 dark:text-zinc-300 text-xs">Target Professional Title</label>
                          <input
                            type="text"
                            value={targetTitle}
                            onChange={(e) => updateRootContent('targetTitle', e.target.value)}
                            placeholder="e.g. Senior Software Engineer"
                            className="w-full px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-transparent text-zinc-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                          />
                          <div className="flex items-center justify-between mt-1 sm:mt-1.5 flex-wrap gap-2">
                            <span className="text-[10px] text-zinc-400 dark:text-zinc-500">
                              Auto-discover industry-specific skills and target keywords.
                            </span>
                            <button
                              type="button"
                              disabled={isSuggestingKeywords}
                              onClick={handleSuggestKeywords}
                              className="text-[10px] font-extrabold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 flex items-center gap-1 bg-indigo-50 dark:bg-indigo-950/40 hover:bg-indigo-100 dark:hover:bg-indigo-950/70 border border-indigo-200/40 dark:border-indigo-900/40 px-2.5 py-1 rounded-lg transition-all"
                            >
                              {isSuggestingKeywords ? (
                                <>
                                  <RefreshCw className="w-3 h-3 animate-spin text-indigo-500" />
                                  <span>Analyzing title...</span>
                                </>
                              ) : (
                                <>
                                  <Sparkles className="w-3 h-3 text-indigo-500" />
                                  <span>Suggest Keywords & Skills</span>
                                </>
                              )}
                            </button>
                          </div>

                          {/* Suggested Keywords Display Panel */}
                          {suggestedKeywords && (
                            <div className="mt-3 p-3.5 bg-zinc-50/60 dark:bg-zinc-900/30 border border-zinc-200/60 dark:border-zinc-800/80 rounded-xl space-y-3.5">
                              <div className="flex items-center justify-between border-b border-zinc-200/40 dark:border-zinc-800/60 pb-2">
                                <div className="text-left">
                                  <h4 className="text-[11px] font-mono font-bold text-zinc-800 dark:text-zinc-200 uppercase tracking-wider flex items-center gap-1.5">
                                    <Target className="w-3.5 h-3.5 text-indigo-500" />
                                    <span>AI Targets for "{targetTitle}"</span>
                                  </h4>
                                  <p className="text-[9.5px] text-zinc-400 dark:text-zinc-500 mt-0.5 leading-normal">
                                    Click keywords to set as benchmark targets. Click skills to insert them into your resume sections.
                                  </p>
                                </div>
                              </div>

                              {/* Core ATS Keywords */}
                              <div className="space-y-1.5 text-left">
                                <span className="text-[9px] font-mono font-bold tracking-wider uppercase text-zinc-500 dark:text-zinc-400">
                                  Critical Job Description Keywords (ATS Benchmarks)
                                </span>
                                <div className="flex flex-wrap gap-1.5 pt-0.5">
                                  {suggestedKeywords.coreKeywords?.map((kw, idx) => {
                                    const currentAtsKws = activeResume.ai_analysis?.missingKeywords || [];
                                    const isAdded = currentAtsKws.includes(kw);
                                    const isFound = fullContentText.includes(kw.toLowerCase());
                                    
                                    return (
                                      <button
                                        key={idx}
                                        type="button"
                                        onClick={() => handleToggleSuggestedKeyword(kw)}
                                        className={`text-[10px] px-2 py-0.5 rounded-md border transition-all flex items-center gap-1.5 ${
                                          isAdded 
                                            ? isFound
                                              ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/25 shadow-sm'
                                              : 'bg-indigo-500/15 border-indigo-500/30 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-500/25 shadow-sm font-semibold'
                                            : 'bg-white/80 dark:bg-zinc-950/80 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-900/60'
                                        }`}
                                      >
                                        {isAdded ? (
                                          isFound ? (
                                            <Check className="w-2.5 h-2.5 text-emerald-500 stroke-[3]" />
                                          ) : (
                                            <Target className="w-2.5 h-2.5 text-indigo-500 animate-pulse stroke-[2.5]" />
                                          )
                                        ) : (
                                          <Plus className="w-2.5 h-2.5 text-zinc-400" />
                                        )}
                                        <span>{kw}</span>
                                        {isAdded && isFound && (
                                          <span className="text-[8px] bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-bold px-1 rounded uppercase tracking-wider scale-90">Found</span>
                                        )}
                                        {isAdded && !isFound && (
                                          <span className="text-[8px] bg-indigo-500/25 text-indigo-700 dark:text-indigo-300 font-bold px-1 rounded uppercase tracking-wider scale-90">Targeted</span>
                                        )}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>

                              {/* Technical Skills */}
                              <div className="space-y-1.5 text-left">
                                <span className="text-[9px] font-mono font-bold tracking-wider uppercase text-zinc-500 dark:text-zinc-400">
                                  Standard Technical Tools & Tech Stack
                                </span>
                                <div className="flex flex-wrap gap-1.5 pt-0.5">
                                  {suggestedKeywords.technicalSkills?.map((skill, idx) => {
                                    const isAdded = technicalSkills.includes(skill);
                                    return (
                                      <button
                                        key={idx}
                                        type="button"
                                        onClick={() => handleToggleSuggestedTechSkill(skill)}
                                        className={`text-[10px] px-2 py-0.5 rounded-md border transition-all flex items-center gap-1.5 ${
                                          isAdded 
                                            ? 'bg-blue-500/15 border-blue-500/30 text-blue-700 dark:text-blue-400 hover:bg-blue-500/25 shadow-sm'
                                            : 'bg-white/80 dark:bg-zinc-950/80 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-900/60'
                                        }`}
                                      >
                                        {isAdded ? (
                                          <Check className="w-2.5 h-2.5 text-blue-500 stroke-[3]" />
                                        ) : (
                                          <Plus className="w-2.5 h-2.5 text-zinc-400" />
                                        )}
                                        <span>{skill}</span>
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>

                              {/* Workplace/Soft Skills */}
                              <div className="space-y-1.5 text-left">
                                <span className="text-[9px] font-mono font-bold tracking-wider uppercase text-zinc-500 dark:text-zinc-400">
                                  Crucial Soft & Workplace Skills
                                </span>
                                <div className="flex flex-wrap gap-1.5 pt-0.5">
                                  {suggestedKeywords.softSkills?.map((skill, idx) => {
                                    const isAdded = softSkills.includes(skill);
                                    return (
                                      <button
                                        key={idx}
                                        type="button"
                                        onClick={() => handleToggleSuggestedSoftSkill(skill)}
                                        className={`text-[10px] px-2 py-0.5 rounded-md border transition-all flex items-center gap-1.5 ${
                                          isAdded 
                                            ? 'bg-amber-500/15 border-amber-500/30 text-amber-700 dark:text-amber-400 hover:bg-amber-500/25 shadow-sm'
                                            : 'bg-white/80 dark:bg-zinc-950/80 border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-900/60'
                                        }`}
                                      >
                                        {isAdded ? (
                                          <Check className="w-2.5 h-2.5 text-amber-500 stroke-[3]" />
                                        ) : (
                                          <Plus className="w-2.5 h-2.5 text-zinc-400" />
                                        )}
                                        <span>{skill}</span>
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="space-y-1 text-left">
                          <div className="flex items-center justify-between">
                            <label className="font-semibold text-zinc-700 dark:text-zinc-300 text-xs">Professional Summary Introduction</label>
                            <button
                              type="button"
                              onClick={handleOptimiseWithAI}
                              className="text-[10px] flex items-center gap-1 font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                            >
                              <Sparkles className="w-3 h-3" /> Re-draft Summary with AI
                            </button>
                          </div>
                          <div className="relative rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 overflow-hidden focus-within:ring-2 focus-within:ring-indigo-500/20 shadow-sm">
                            <textarea
                              rows={6}
                              value={professionalSummary}
                              onChange={(e) => updateRootContent('professionalSummary', e.target.value)}
                              placeholder="Write a clear summary highlighting your architecture expertise, experience years, and core values..."
                              className="w-full px-3 py-2 bg-transparent text-zinc-800 dark:text-zinc-100 focus:outline-none leading-relaxed text-xs border-0 resize-none min-h-[120px]"
                            />
                            {/* ATS Live Highlight Assistant Bar */}
                            {atsResult.missingKeywordsChecked.length > 0 && (
                              <div className="bg-zinc-50/90 dark:bg-zinc-900/40 border-t border-zinc-100 dark:border-zinc-800/80 px-3 py-2 text-left">
                                <div className="flex items-center justify-between mb-1.5">
                                  <span className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400 font-bold uppercase tracking-wider flex items-center gap-1">
                                    <Zap className="w-3 h-3 text-amber-500" />
                                    ATS Keyword Target Assistant
                                  </span>
                                  <span className="text-[9px] text-zinc-400 font-mono">
                                    {atsResult.missingKeywordsChecked.filter(k => k.found).length} / {atsResult.missingKeywordsChecked.length} matched
                                  </span>
                                </div>
                                <div className="flex flex-wrap gap-1 max-h-[70px] overflow-y-auto">
                                  {atsResult.missingKeywordsChecked.map((kw, idx) => {
                                    const isInField = professionalSummary.toLowerCase().includes(kw.word.toLowerCase());
                                    return (
                                      <span
                                        key={idx}
                                        className={`text-[9px] font-mono px-2 py-0.5 rounded-md flex items-center gap-1 border transition-all ${
                                          isInField
                                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 font-semibold shadow-sm'
                                            : kw.found
                                              ? 'bg-zinc-100/30 dark:bg-zinc-900/30 text-zinc-400 dark:text-zinc-500 border-transparent strike-through line-through opacity-50'
                                              : 'bg-red-500/5 text-amber-600 dark:text-amber-500 border-red-500/10 animate-pulse font-medium'
                                        }`}
                                        title={isInField ? "Addressed in this field!" : kw.found ? "Addressed in another section" : "Missing altogether! Write this keyword in this text box to boost your score."}
                                      >
                                        {isInField ? '✓' : kw.found ? '✓' : '⚠️'} {kw.word}
                                      </span>
                                    );
                                  })}
                                </div>
                              </div>
                            )}
                          </div>
                          <p className="text-[10px] text-zinc-400">Aim for between 150 and 300 characters for high ATS density parameters.</p>
                        </div>
                      </div>
                    )}

                    {/* step 3: Work experience bullets */}
                    {currentStepIdx === 2 && (
                      <div className="space-y-6 text-sm">
                        <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-2">
                          <span className="text-zinc-500 text-xs">Highlight quantitative accomplishments with timeline bounds.</span>
                          <button
                            onClick={handleAddExperience}
                            className="text-xs flex items-center gap-1 text-indigo-600 dark:text-indigo-400 font-bold hover:underline"
                          >
                            <Plus className="w-3.5 h-3.5" /> Add Job Role
                          </button>
                        </div>

                        <div className="max-h-[380px] overflow-y-auto space-y-4 pr-1">
                          {experienceList.map((exp, expIdx) => (
                            <div key={exp.id || expIdx} className="p-4 rounded-xl border border-zinc-200/60 dark:border-zinc-800/60 bg-zinc-50/50 dark:bg-zinc-950/20 space-y-3 relative group/exp text-left">
                              <button
                                onClick={() => handleRemoveExperience(exp.id)}
                                className="absolute right-3 top-3 p-1 rounded-lg text-zinc-400 hover:text-red-500 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
                                title="Remove Job"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>

                              <h4 className="font-display font-semibold text-xs text-zinc-400 uppercase tracking-wider">Job Position #{expIdx + 1}</h4>
                              
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="space-y-0.5">
                                  <label className="font-semibold text-zinc-700 dark:text-zinc-300 text-[10px] uppercase">Company</label>
                                  <input
                                    type="text"
                                    value={exp.companyName}
                                    onChange={(e) => handleUpdateExperience(exp.id, 'companyName', e.target.value)}
                                    placeholder="e.g. Acme Tech Corp"
                                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent text-zinc-800 dark:text-zinc-100 focus:outline-none"
                                  />
                                </div>
                                <div className="space-y-0.5">
                                  <label className="font-semibold text-zinc-700 dark:text-zinc-300 text-[10px] uppercase">Role Position</label>
                                  <input
                                    type="text"
                                    value={exp.position}
                                    onChange={(e) => handleUpdateExperience(exp.id, 'position', e.target.value)}
                                    placeholder="e.g. Systems Developer"
                                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent text-zinc-800 dark:text-zinc-100 focus:outline-none"
                                  />
                                </div>
                              </div>

                              <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-0.5">
                                  <label className="font-semibold text-zinc-700 dark:text-zinc-300 text-[10px] uppercase">Start Month</label>
                                  <input
                                    type="text"
                                    value={exp.startDate}
                                    placeholder="Y-M (e.g. 2021-08)"
                                    onChange={(e) => handleUpdateExperience(exp.id, 'startDate', e.target.value)}
                                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent text-zinc-800 dark:text-zinc-100 focus:outline-none"
                                  />
                                </div>
                                <div className="space-y-0.5">
                                  <label className="font-semibold text-zinc-700 dark:text-zinc-300 text-[10px] uppercase">End Month (or "Present")</label>
                                  <input
                                    type="text"
                                    value={exp.endDate}
                                    placeholder="e.g. Present"
                                    onChange={(e) => handleUpdateExperience(exp.id, 'endDate', e.target.value)}
                                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent text-zinc-800 dark:text-zinc-100 focus:outline-none"
                                  />
                                </div>
                              </div>

                              <div className="space-y-1">
                                <div className="flex items-center justify-between">
                                  <label className="font-semibold text-zinc-700 dark:text-zinc-300 text-[10px] uppercase">Core Responsibilities & Achievements</label>
                                </div>
                                <div className="relative rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 overflow-hidden focus-within:ring-2 focus-within:ring-indigo-500/20 shadow-sm">
                                  <textarea
                                    rows={3}
                                    value={exp.responsibilities}
                                    onChange={(e) => handleUpdateExperience(exp.id, 'responsibilities', e.target.value)}
                                    placeholder="Describe the tasks completed, systems build, and measurable business result outcomes..."
                                    className="w-full px-2.5 py-1.5 text-xs bg-transparent text-zinc-800 dark:text-zinc-100 focus:outline-none leading-relaxed border-0 resize-none min-h-[80px]"
                                  />
                                  {atsResult.missingKeywordsChecked.length > 0 && (
                                    <div className="bg-zinc-50/90 dark:bg-zinc-900/40 border-t border-zinc-100 dark:border-zinc-800/80 px-2.5 py-1.5 text-left">
                                      <div className="flex items-center justify-between mb-1">
                                        <span className="text-[9px] font-mono text-zinc-500 dark:text-zinc-400 font-bold uppercase tracking-wider flex items-center gap-1">
                                          <Zap className="w-2.5 h-2.5 text-amber-500" />
                                          ATS Keyword Target Assistant
                                        </span>
                                        <span className="text-[8px] text-zinc-400 font-mono">
                                          {atsResult.missingKeywordsChecked.filter(k => (exp.responsibilities || '').toLowerCase().includes(k.word.toLowerCase())).length} matched in role
                                        </span>
                                      </div>
                                      <div className="flex flex-wrap gap-1 max-h-[60px] overflow-y-auto">
                                        {atsResult.missingKeywordsChecked.map((kw, idx) => {
                                          const isInField = (exp.responsibilities || '').toLowerCase().includes(kw.word.toLowerCase());
                                          return (
                                            <span
                                              key={idx}
                                              className={`text-[8px] font-mono px-1.5 py-0.2 rounded flex items-center gap-1 border transition-all ${
                                                isInField
                                                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 font-semibold shadow-sm'
                                                  : kw.found
                                                    ? 'bg-zinc-100/30 dark:bg-zinc-900/30 text-zinc-400 dark:text-zinc-500 border-transparent strike-through line-through opacity-50'
                                                    : 'bg-red-500/5 text-amber-600 dark:text-amber-500 border-red-500/10 animate-pulse font-medium'
                                              }`}
                                              title={isInField ? "Addressed in this field!" : kw.found ? "Addressed in another section" : "Missing altogether! Include this keyword in your role description."}
                                            >
                                              {isInField ? '✓' : kw.found ? '✓' : '⚠️'} {kw.word}
                                            </span>
                                          );
                                        })}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>

                        {experienceList.length === 0 && (
                          <div className="py-8 text-center text-zinc-400">
                            <p>No job positions added. Click "Add Job Role" to start filling details.</p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* step 4: Education & Skills tags */}
                    {currentStepIdx === 3 && (
                      <div className="space-y-6 text-sm">
                        
                        {/* Degrees listing segment */}
                        <div className="space-y-3 block">
                          <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800 pb-1.5">
                            <h4 className="font-display font-semibold text-xs uppercase tracking-wider text-zinc-500">Academic Background</h4>
                            <button
                              onClick={handleAddEducation}
                              className="text-xs flex items-center gap-1 text-indigo-600 dark:text-indigo-400 font-bold hover:underline"
                            >
                              <Plus className="w-3.5 h-3.5" /> Add Degree
                            </button>
                          </div>

                          <div className="space-y-2.5 max-h-[140px] overflow-y-auto pr-1">
                            {educationList.map((edu, eduIdx) => (
                              <div key={edu.id || eduIdx} className="flex gap-2.5 items-end p-2.5 rounded-lg border border-zinc-200/60 dark:border-zinc-800/60 relative group bg-zinc-50/50 dark:bg-zinc-950/20">
                                <div className="grid grid-cols-3 gap-2 flex-grow text-left">
                                  <div>
                                    <label className="text-[9px] text-zinc-400 font-bold uppercase">Degree Major</label>
                                    <input
                                      type="text"
                                      value={edu.degree}
                                      onChange={(e) => handleUpdateEducation(edu.id, 'degree', e.target.value)}
                                      placeholder="e.g. BS Computer Science"
                                      className="w-full px-2 py-1 text-xs bg-transparent border-b border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-100 focus:outline-none"
                                    />
                                  </div>
                                  <div>
                                    <label className="text-[9px] text-zinc-400 font-bold uppercase">University</label>
                                    <input
                                      type="text"
                                      value={edu.institution}
                                      onChange={(e) => handleUpdateEducation(edu.id, 'institution', e.target.value)}
                                      placeholder="e.g. UC Berkeley"
                                      className="w-full px-2 py-1 text-xs bg-transparent border-b border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-100 focus:outline-none"
                                    />
                                  </div>
                                  <div>
                                    <label className="text-[9px] text-zinc-400 font-bold uppercase">Graduation Year</label>
                                    <input
                                      type="text"
                                      value={edu.graduationYear}
                                      onChange={(e) => handleUpdateEducation(edu.id, 'graduationYear', e.target.value)}
                                      placeholder="e.g. 2020"
                                      className="w-full px-2 py-1 text-xs bg-transparent border-b border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-100 focus:outline-none"
                                    />
                                  </div>
                                </div>
                                <button
                                  onClick={() => handleRemoveEducation(edu.id)}
                                  className="p-1 rounded text-zinc-400 hover:text-red-500 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Skills interactive tagging segment */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          
                          {/* Tech skill tags */}
                          <div className="space-y-2 text-left">
                            <h4 className="font-display font-semibold text-xs uppercase tracking-wider text-zinc-500 border-b border-zinc-100 dark:border-zinc-800 pb-1.5">Technical & Hard Skills</h4>
                            <form onSubmit={handleAddTechSkill} className="flex gap-2">
                              <input
                                type="text"
                                placeholder="Add skill (e.g. React)..."
                                value={newTechSkill}
                                onChange={(e) => setNewTechSkill(e.target.value)}
                                className="flex-grow px-2 py-1 bg-transparent text-xs border border-zinc-200 dark:border-zinc-800 rounded focus:outline-none text-zinc-800 dark:text-zinc-100"
                              />
                              <button type="submit" className="px-2 py-1 bg-indigo-600 text-white rounded text-xs font-bold shrink-0">Add</button>
                            </form>
                            <div className="flex flex-wrap gap-1.5 max-h-[120px] overflow-y-auto pt-1">
                              {technicalSkills.map((sk) => (
                                <button
                                  key={sk}
                                  type="button"
                                  onClick={() => handleRemoveTechSkill(sk)}
                                  className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 border border-indigo-200/20 flex items-center gap-1 hover:bg-red-50 dark:hover:bg-red-950 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                                >
                                  <span>{sk}</span>
                                  <span className="opacity-60 text-[8px]">×</span>
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Soft skill tags */}
                          <div className="space-y-2 text-left">
                            <h4 className="font-display font-semibold text-xs uppercase tracking-wider text-zinc-500 border-b border-zinc-100 dark:border-zinc-800 pb-1.5">Soft & Leadership Skills</h4>
                            <form onSubmit={handleAddSoftSkill} className="flex gap-2">
                              <input
                                type="text"
                                placeholder="Add soft skill (e.g. Scrum)..."
                                value={newSoftSkill}
                                onChange={(e) => setNewSoftSkill(e.target.value)}
                                className="flex-grow px-2 py-1 bg-transparent text-xs border border-zinc-200 dark:border-zinc-800 rounded focus:outline-none text-zinc-800 dark:text-zinc-100"
                              />
                              <button type="submit" className="px-2 py-1 bg-indigo-600 text-white rounded text-xs font-bold shrink-0">Add</button>
                            </form>
                            <div className="flex flex-wrap gap-1.5 max-h-[120px] overflow-y-auto pt-1">
                              {softSkills.map((sk) => (
                                <button
                                  key={sk}
                                  type="button"
                                  onClick={() => handleRemoveSoftSkill(sk)}
                                  className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-400 border border-teal-200/20 flex items-center gap-1 hover:bg-red-50 dark:hover:bg-red-950 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                                >
                                  <span>{sk}</span>
                                  <span className="opacity-60 text-[8px]">×</span>
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Interactive Drag & Drop Section Reordering */}
                        <div className="space-y-4 pt-4 border-t border-zinc-100 dark:border-zinc-800">
                          <div className="text-left">
                            <h4 className="font-display font-semibold text-xs uppercase tracking-wider text-zinc-500 mb-1">
                              Resume Section Order (Drag & Drop)
                            </h4>
                            <p className="text-[10px] text-zinc-400 dark:text-zinc-500 mb-3 leading-tight">
                              Drag and drop sections with the handle to rearrange their output sequence in your templates (Work History, Education, Skills, Selected Projects).
                            </p>
                          </div>
                          
                          <SectionReorder
                            sectionOrder={content?.sectionOrder || ['experience', 'education', 'skills', 'projects']}
                            onChange={(newOrder) => updateRootContent('sectionOrder', newOrder)}
                          />
                        </div>
                      </div>
                    )}

                    {/* step 5: AI ATS Auditor */}
                    {currentStepIdx === 4 && (
                      <div className="space-y-6 text-sm">
                        <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-xl border border-zinc-200/60 dark:border-zinc-800/60 bg-zinc-50/50 dark:bg-zinc-950/10 text-left">
                          
                          {/* Main Score Radial Indicator */}
                          <div className="relative w-20 h-20 shrink-0">
                            <svg className="w-full h-full transform -rotate-90 animate-fade-in" viewBox="0 0 40 40">
                              <circle cx="20" cy="20" r="18" className="stroke-zinc-100 dark:stroke-zinc-850" strokeWidth="3.5" fill="transparent" />
                              <circle
                                cx="20"
                                cy="20"
                                r="18"
                                className={`stroke-current ${
                                  activeResume.ats_score >= 80 
                                    ? 'text-emerald-500' 
                                    : activeResume.ats_score >= 50 
                                      ? 'text-amber-500' 
                                      : 'text-red-500'
                                }`}
                                strokeWidth="3.5"
                                fill="transparent"
                                strokeDasharray="113"
                                strokeDashoffset={113 - (113 * activeResume.ats_score) / 100}
                                strokeLinecap="round"
                              />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                              <span className="text-lg font-bold font-display text-zinc-900 dark:text-zinc-50">{activeResume.ats_score}%</span>
                              <span className="text-[8px] font-bold text-zinc-400">Score Rating</span>
                            </div>
                          </div>

                          <div className="space-y-1">
                            <h4 className="font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5 text-sm">
                              <Award className="w-4 h-4 text-indigo-500" />
                              Compliance Diagnostics
                            </h4>
                            <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed max-w-sm">
                              This score represents matching guidelines evaluated for a <strong className="text-zinc-800 dark:text-zinc-300">"{targetTitle || 'Professional Role'}"</strong> position standard.
                            </p>
                          </div>
                        </div>

                        {/* AI audit list elements */}
                        {activeResume.ai_analysis ? (
                          <div className="space-y-5 text-left">
                            <div className="space-y-1.5">
                              <h5 className="text-[10px] font-mono uppercase tracking-widest font-bold text-[#4f46e5]">Missing Critical Keywords</h5>
                              <div className="flex flex-wrap gap-1.5">
                                {activeResume.ai_analysis.missingKeywords?.map((kw) => (
                                  <span key={kw} className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/10 animate-fade-in">
                                    <AlertCircle className="w-3 h-3" />
                                    {kw}
                                  </span>
                                ))}
                              </div>
                            </div>

                            <div className="space-y-2">
                              <h5 className="text-[10px] font-mono uppercase tracking-widest font-bold text-[#4f46e5]">Actionable Improvements</h5>
                              <ul className="space-y-1.5 text-xs text-zinc-600 dark:text-zinc-400 leading-snug">
                                {activeResume.ai_analysis.improvementSuggestions?.map((tip, idx) => (
                                  <li key={idx} className="flex gap-2 items-start bg-zinc-50 dark:bg-zinc-950 p-2 rounded border border-zinc-200/40 dark:border-zinc-800/40">
                                    <span className="text-indigo-600 dark:text-indigo-400 shrink-0 font-bold">•</span>
                                    <span>{tip}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div className="space-y-1 block border-t border-zinc-100 dark:border-zinc-800/80 pt-3">
                              <h5 className="text-[10px] font-mono uppercase tracking-widest font-bold text-[#4f46e5]">Gemini Strength Analysis Feedback</h5>
                              <p className="text-xs text-zinc-500 leading-relaxed font-sans mt-1">
                                {activeResume.ai_analysis.strengthAnalysis}
                              </p>
                            </div>
                          </div>
                        ) : (
                          <div className="py-8 text-center text-zinc-400 space-y-4">
                            <Cpu className="w-8 h-8 mx-auto text-zinc-300 dark:text-zinc-700" />
                            <h4 className="font-semibold text-sm">No analysis recorded yet</h4>
                            <p className="text-xs max-w-xs mx-auto">Click "Audit Resume with AI" in the header to run Gemini models on your entries and generate formatting feedback.</p>
                          </div>
                        )}
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Step Navigation Actions */}
              <div className="flex items-center justify-between border-t border-zinc-100 dark:border-zinc-800/80 pt-4 mt-8">
                <button
                  type="button"
                  disabled={currentStepIdx === 0}
                  onClick={() => setCurrentStepIdx(prev => prev - 1)}
                  className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 disabled:opacity-30"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>

                <button
                  type="button"
                  disabled={currentStepIdx === STEPS.length - 1}
                  onClick={() => setCurrentStepIdx(prev => prev + 1)}
                  className="flex items-center gap-1 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold disabled:opacity-30 active:scale-95 transition-all"
                >
                  <span>Next Step</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

            </div>
          </div>

          {/* RIGHT COLUMN: Live selection and pdf compilation (5/12 cols) */}
          <div className="lg:col-span-6 space-y-6">
            
            {/* Live custom controls (Template Swapper, presets) */}
            <div className="p-4 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800/60 shadow-sm space-y-4 text-left">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-100 dark:border-zinc-800/80 pb-3">
                <h4 className="font-display font-bold text-xs uppercase tracking-wider text-zinc-500 flex items-center gap-1.5">
                  <Layers className="w-4 h-4" /> Layout Configuration
                </h4>
                
                {/* Switcher Presets */}
                <div className="flex items-center gap-1.5">
                  {(['modern', 'professional', 'minimal'] as TemplateType[]).map((tmpl) => (
                    <button
                      key={tmpl}
                      onClick={() => switchTemplate(tmpl)}
                      className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-lg border ${
                        activeResume.template === tmpl
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-zinc-50 dark:bg-zinc-950 text-zinc-500 border-zinc-200 dark:border-zinc-800/60 hover:text-zinc-700 dark:hover:text-zinc-300'
                      }`}
                    >
                      {tmpl}
                    </button>
                  ))}
                </div>
              </div>

              {/* Dynamic Color Palette presets */}
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">Heading Hue</span>
                <div className="flex items-center gap-2">
                  {PRESET_COLORS.map((col) => (
                    <button
                      key={col.id}
                      onClick={() => setThemeColor(col.value)}
                      className="w-4.5 h-4.5 rounded-full border-2 transition-all relative shrink-0"
                      style={{ 
                        backgroundColor: col.value, 
                        borderColor: themeColor === col.value ? 'white' : 'transparent',
                        outline: themeColor === col.value ? `2px solid ${col.value}` : 'none'
                      }}
                      title={col.label}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* LIVE EXPORT PREVIEW CANVAS: COMPILATION PREVIEW */}
            <div 
              id="print-export-preview-box" 
              ref={printAreaRef}
              className="bg-white text-zinc-900 rounded-2xl border border-zinc-200/60 dark:border-zinc-800/60 shadow-lg p-8 w-full max-w-[800px] aspect-[1/1.4] overflow-y-auto leading-relaxed text-left relative font-sans selection:bg-indigo-100 print:rounded-none print:shadow-none print:border-none"
            >
              {activeResume.template === 'modern' ? (
                <ModernTemplate resume={activeResume} themeColor={themeColor} />
              ) : activeResume.template === 'professional' ? (
                <ClassicTemplate resume={activeResume} themeColor={themeColor} />
              ) : (
                <MinimalTemplate resume={activeResume} themeColor={themeColor} />
              )}
            </div>

            {/* Quick print alert caption */}
            <div className="text-zinc-400 text-[10px] text-center font-sans tracking-tight">
              ⚡ Selected print layouts compile real vector fonts optimized for applicant parsing systems.
            </div>

          </div>

        </div>

      </div>

      <AISuggestionsSidebar
        isOpen={isAiSidebarOpen}
        onClose={() => setIsAiSidebarOpen(false)}
        resume={activeResume}
        updateResume={updateResume}
        targetTitle={activeResume.content.targetTitle || 'Senior Software Engineer'}
      />

    </div>
  );
}
