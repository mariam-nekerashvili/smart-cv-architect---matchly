
import React, { useRef, useState } from 'react';
import { CVData, CVTemplate, Language } from '../types';
import { Mail, Phone, MapPin, Download, Briefcase, GraduationCap, Award, Layout, Check, User, Sparkles, Loader2, ArrowRight, AlertCircle, LayoutDashboard } from 'lucide-react';
import { getTranslation } from '../translations';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

interface CVPreviewProps {
  data: CVData;
  photo: string | null;
  template: CVTemplate;
  onTemplateChange: (t: CVTemplate) => void;
  language: Language;
  cvLanguage: Language;
}

export const CVPreview: React.FC<CVPreviewProps> = ({ data, photo, template, onTemplateChange, language, cvLanguage }) => {
  const [isExporting, setIsExporting] = useState(false);
  const [pdfFormat, setPdfFormat] = useState<'a4' | 'letter'>('a4');
  const pdfRef = useRef<HTMLDivElement>(null);
  const t = getTranslation(language);
  const docT = getTranslation(cvLanguage);

  const getDesignTheme = (jobTitle: string = '') => {
    // ... rest of theme logic remains the same ...
    const title = jobTitle.toLowerCase();
    
    if (title.includes('doctor') || title.includes('nurse') || title.includes('med') || title.includes('health') || title.includes('eco') || title.includes('green')) {
      return { primary: '#059669', secondary: '#10b981', accent: '#ecfdf5', mood: 'organic' };
    }
    
    if (title.includes('dev') || title.includes('tech') || title.includes('eng') || title.includes('soft') || title.includes('data') || title.includes('ai') || title.includes('cloud')) {
      return { primary: '#4f46e5', secondary: '#6366f1', accent: '#e0e7ff', mood: 'technical' };
    }

    if (title.includes('design') || title.includes('art') || title.includes('creat') || title.includes('brand') || title.includes('market') || title.includes('content')) {
      return { primary: '#e11d48', secondary: '#f43f5e', accent: '#fff1f2', mood: 'creative' };
    }

    if (title.includes('law') || title.includes('fin') || title.includes('bank') || title.includes('manag') || title.includes('ceo') || title.includes('cfo') || title.includes('corp')) {
      return { primary: '#0f172a', secondary: '#334155', accent: '#f1f5f9', mood: 'executive' };
    }

    return { primary: '#1e293b', secondary: '#475569', accent: '#f8fafc', mood: 'default' };
  };

  const theme = getDesignTheme(data.jobTitle);

  const handleDownloadPDF = async () => {
    const element = document.getElementById('cv-pdf-render');
    if (!element) return;

    setIsExporting(true);
    const isLetter = pdfFormat === 'letter';
    
    const sanitizedName = (data.fullName || '').replace(/null|NULL/g, '').trim() || 'Professional_CV';
    const fileName = `${sanitizedName.replace(/\s+/g, '_')}.pdf`;

    try {
      // 1. Position element inviewport to guarantee html2canvas sees it, but behind other layers
      const originalLeft = element.style.left;
      const originalPosition = element.style.position;
      const originalZIndex = element.style.zIndex;
      const originalWidth = element.style.width;

      element.style.position = 'fixed';
      element.style.left = '0';
      element.style.top = '0';
      element.style.zIndex = '-9999';
      element.style.width = isLetter ? '215.9mm' : '210mm';

      // 2. Wait for rendering frames so browser layout is updated
      await new Promise(r => setTimeout(r, 200));

      // 3. Render Canvas
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
        onclone: (doc) => {
          const clonedEl = doc.getElementById('cv-pdf-render');
          if (clonedEl) {
            clonedEl.style.position = 'relative';
            clonedEl.style.left = '0';
            clonedEl.style.top = '0';
            
            // Fix gradients for html2canvas bug
            const children = clonedEl.querySelectorAll('*');
            children.forEach((item: any) => {
              const style = window.getComputedStyle(item);
              if (item.classList.contains('bg-clip-text') || (style.backgroundImage && style.backgroundImage.includes('gradient'))) {
                item.style.backgroundImage = 'none';
                item.style.background = 'none';
                item.style.webkitTextFillColor = 'initial';
                item.style.color = '#0f172a';
              }
            });
          }
        }
      });

      // 4. Restore original styles
      element.style.left = originalLeft;
      element.style.position = originalPosition;
      element.style.zIndex = originalZIndex;
      element.style.width = originalWidth;

      // 5. Build PDF
      const imgData = canvas.toDataURL('image/jpeg', 0.98);
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: pdfFormat
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      let pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      let renderWidth = pdfWidth;
      let renderHeight = pdfHeight;
      let xOffset = 0;

      // Force the CV to fit strictly onto one single page
      if (pdfHeight > pageHeight) {
        renderHeight = pageHeight;
        renderWidth = (canvas.width * pageHeight) / canvas.height;
        xOffset = (pdfWidth - renderWidth) / 2;
      }

      // Add single page
      pdf.addImage(imgData, 'JPEG', xOffset, 0, renderWidth, renderHeight);

      // 6. Save and Flush Stream
      pdf.save(fileName);

    } catch (error) {
      console.error('PDF Export Error:', error);
      alert(language === 'ka' ? 'PDF-ის გენერირებისას მოხდა შეცდომა.' : 'Error generating PDF.');
    } finally {
      setIsExporting(false);
    }
  };

  const contact = data.contact || { email: '', phone: '', location: '' };
  const fullName = (data.fullName || '').replace(/null|NULL/g, '').trim() || (language === 'ka' ? 'კანდიდატი' : 'Candidate');
  const jobTitle = (data.jobTitle || '').replace(/null|NULL/g, '').trim();
  const isLowMatch = data.matchScore !== undefined && data.matchScore < 85;

  if (isLowMatch) {
    return (
      <div className="w-full flex justify-center px-4 md:px-8 py-12 animate-in fade-in slide-in-from-bottom-8 duration-1000">
        <div className="w-full max-w-4xl bg-white dark:bg-slate-800 rounded-[2.5rem] md:rounded-[3.5rem] shadow-2xl border border-slate-100 dark:border-slate-700 overflow-hidden">
          <div className="bg-slate-900 p-8 md:p-12 text-center space-y-4">
            <div className="w-20 h-20 md:w-24 md:h-24 bg-red-500 rounded-3xl flex items-center justify-center text-white shadow-2xl shadow-red-500/30 mx-auto transform -rotate-6 rotate-in">
              <AlertCircle size={40} />
            </div>
            <h2 className="text-2xl md:text-3xl font-black text-white tracking-tighter uppercase">{docT.rejectionTitle}</h2>
            <div className="flex items-center justify-center gap-3">
              <div className="px-4 py-1.5 bg-red-500/20 text-red-400 rounded-full text-sm font-black uppercase tracking-widest border border-red-500/30">
                {docT.matchScore}: {data.matchScore}%
              </div>
            </div>
          </div>
          
          <div className="p-8 md:p-12 space-y-12">
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-violet-50 dark:bg-violet-900/20 rounded-xl flex items-center justify-center text-violet-600 dark:text-violet-400">
                  <Briefcase size={20} />
                </div>
                <h3 className="text-lg font-black text-slate-800 dark:text-white uppercase tracking-tight">{docT.whyLowMatch}</h3>
              </div>
              <div className="bg-slate-50 dark:bg-slate-900 p-6 md:p-8 rounded-[2rem] border border-slate-100 dark:border-slate-700 italic text-slate-600 dark:text-slate-300 text-lg leading-relaxed font-medium">
                "{data.rejectionFeedback || data.matchAnalysis || docT.defaultRejection}"
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-violet-50 dark:bg-violet-900/20 rounded-xl flex items-center justify-center text-violet-600 dark:text-violet-400">
                  <Sparkles size={20} />
                </div>
                <h3 className="text-lg font-black text-slate-800 dark:text-white uppercase tracking-tight">{docT.devPlan}</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-8 bg-violet-50/50 dark:bg-violet-900/10 rounded-[2rem] border border-violet-100 dark:border-violet-800/50 space-y-3">
                  <h4 className="text-xs font-black text-violet-600 dark:text-violet-400 uppercase tracking-widest">{docT.whatMissing}</h4>
                  <p className="text-sm text-slate-600 dark:text-slate-400 font-medium leading-relaxed">{docT.whatMissingDesc}</p>
                </div>
                <div className="p-8 bg-emerald-50/50 dark:bg-emerald-900/10 rounded-[2rem] border border-emerald-100 dark:border-emerald-800/50 space-y-3">
                  <h4 className="text-xs font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">{docT.howImprove}</h4>
                  <p className="text-sm text-slate-600 dark:text-slate-400 font-medium leading-relaxed">{docT.howImproveDesc}</p>
                </div>
              </div>
            </div>
            
            <div className="pt-8 border-t border-slate-100 dark:border-slate-700 flex justify-center">
               <button 
                onClick={() => window.location.reload()}
                className="px-8 py-4 bg-slate-900 dark:bg-slate-700 text-white font-black text-xs uppercase tracking-[0.2em] rounded-2xl hover:bg-black dark:hover:bg-slate-600 transition-all shadow-xl flex items-center gap-3"
               >
                 <ArrowRight size={16} />
                 {docT.startOver}
               </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- SUB-COMPONENTS FOR DIFFERENT TEMPLATES ---

  const ModernLayout = ({ isPrint = false }) => (
    <div className={`flex ${isPrint ? 'flex-row w-[210mm] min-h-[297mm]' : 'flex-col md:flex-row w-full rounded-[1.5rem] md:rounded-[2.5rem] overflow-hidden shadow-2xl'} bg-white cv-text border border-slate-100`}>
      <aside className={`${isPrint ? 'w-[32%] p-6' : 'w-full md:w-[32%] p-6 md:p-8'} flex flex-col space-y-8 shrink-0`} style={{ backgroundColor: theme.primary }}>
        <div className="flex flex-col items-center">
          {photo && (
            <div className={`${isPrint ? 'w-24 h-24' : 'w-28 h-28 md:w-36 md:h-36'} rounded-3xl overflow-hidden border-4 border-white/20 shadow-xl mb-6 bg-white/5 shrink-0 backdrop-blur-md`}>
              <img src={photo} className="w-full h-full object-cover" alt="Profile" />
            </div>
          )}
          <h1 className={`${isPrint ? 'text-2xl' : 'text-3xl'} font-black text-center text-white uppercase tracking-tighter leading-tight px-2`}>{fullName}</h1>
          <div className="h-1 w-12 bg-white/30 my-4"></div>
          <p className="text-white/80 text-xs font-black uppercase tracking-[0.2em] mt-1 text-center leading-relaxed">
            {jobTitle}
          </p>
        </div>

        <div className="space-y-8">
          <section className="space-y-4">
            <h3 className="text-xs font-black uppercase tracking-[0.3em] text-white/50 border-b border-white/20 pb-2">{cvLanguage === 'ka' ? 'კონტაქტი' : 'Contact'}</h3>
            <div className="space-y-3 text-sm text-white/90 font-medium tracking-wide">
              {contact.email && <div className="flex gap-3 items-start"><Mail size={14} className="text-white/50 shrink-0 mt-0.5" /> <span className="break-all">{contact.email}</span></div>}
              {contact.phone && <div className="flex gap-3 items-start"><Phone size={14} className="text-white/50 shrink-0 mt-0.5" /> <span>{contact.phone}</span></div>}
              {contact.location && <div className="flex gap-3 items-start"><MapPin size={14} className="text-white/50 shrink-0 mt-0.5" /> <span className="leading-tight">{contact.location}</span></div>}
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-xs font-black uppercase tracking-[0.3em] text-white/50 border-b border-white/20 pb-2">{cvLanguage === 'ka' ? 'უნარები' : 'Skills'}</h3>
            <div className="flex flex-wrap gap-2">
              {data.skills?.map((s, i) => (
                <span key={i} className="bg-white/10 px-2.5 py-1 rounded-md text-xs font-bold text-white shadow-sm border border-white/10">
                  {s}
                </span>
              ))}
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-xs font-black uppercase tracking-[0.3em] text-white/50 border-b border-white/20 pb-2">{cvLanguage === 'ka' ? 'განათლება' : 'Education'}</h3>
            <div className="space-y-4">
              {data.education?.map((edu, i) => (
                <div key={i} className="space-y-1">
                  <p className="text-[13px] font-black text-white leading-tight uppercase tracking-tight">{edu.degree}</p>
                  <div className="space-y-0.5">
                    <p className="text-[11px] text-white/80 font-semibold leading-tight">{edu.institution}</p>
                    <p className="text-[9px] text-white/50 font-black tracking-widest uppercase">{edu.year}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </aside>

      <main className={`flex-1 ${isPrint ? 'p-8' : 'p-8 md:p-10'} space-y-10 bg-white min-w-0`}>
        <section>
          <div className="flex items-center gap-4 mb-6">
            <h2 className="text-xs font-black uppercase tracking-[0.3em] text-slate-300 shrink-0">{cvLanguage === 'ka' ? 'პროფილი' : 'Profile'}</h2>
            <div className="h-px bg-slate-100 flex-1"></div>
          </div>
          <p className="text-slate-600 text-[15px] leading-relaxed font-medium border-l-[3px] pl-4" style={{ borderColor: theme.primary }}>
            {data.summary}
          </p>
        </section>

        <section className="space-y-6">
          <div className="flex items-center gap-4 mb-6">
            <h2 className="text-xs font-black uppercase tracking-[0.3em] text-slate-300 shrink-0">{cvLanguage === 'ka' ? 'გამოცდილება' : 'Experience'}</h2>
            <div className="h-px bg-slate-100 flex-1"></div>
          </div>
          <div className="space-y-8 pl-5 border-l-2 border-slate-100 relative ml-1">
            {data.experience?.map((exp, i) => (
              <div key={i} className="relative">
                <div className="absolute -left-[27px] top-1.5 w-3 h-3 rounded-full bg-white border-[2.5px] shadow-sm" style={{ borderColor: theme.primary }}></div>
                <div className="flex flex-wrap justify-between items-baseline mb-1 gap-3">
                  <h3 className="text-[17px] font-black text-slate-900 uppercase tracking-tight leading-none flex-1 min-w-[200px]">{exp.title}</h3>
                  <span className="text-[10px] font-black text-white px-3 py-1 rounded-full shrink-0 tracking-widest shadow-sm" style={{ backgroundColor: theme.primary }}>{exp.period}</span>
                </div>
                <p className="text-[11px] font-bold uppercase tracking-[0.1em] mb-3" style={{ color: theme.secondary }}>{exp.company}</p>
                <ul className="space-y-2">
                  {exp.description?.map((d, j) => (
                    <li key={j} className="text-slate-600 text-[13px] leading-relaxed pl-2 flex gap-3">
                      <span className="inline-block w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 opacity-60" style={{ backgroundColor: theme.primary }}></span>
                      <span className="flex-1">{d}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );

  const StrategicLayout = ({ isPrint = false }) => (
    <div className={`flex flex-col w-full bg-white cv-text ${isPrint ? 'w-[210mm] min-h-[297mm]' : 'rounded-[2rem] md:rounded-[3.5rem] shadow-2xl overflow-hidden border border-slate-100'}`}>
      <div className="flex h-full min-h-[297mm]">
        {/* Left Side (Dossier Mode) */}
        <div className={`${isPrint ? 'w-12' : 'w-12 md:w-16'} bg-slate-950 flex flex-col items-center py-8 shrink-0 relative overflow-hidden`}>
          <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent opacity-50"></div>
          <div className="relative z-10 rotate-180 [writing-mode:vertical-lr] text-[9px] font-black tracking-[1em] text-white/20 uppercase whitespace-nowrap">
            STRATEGIC PROFILE
          </div>
          <div className="relative z-10 mt-auto space-y-6 pb-6 flex flex-col items-center">
             <div className="w-1 h-6 bg-white/20 mx-auto rounded-full"></div>
             <div className="w-1.5 h-1.5 rounded-full bg-white/40 mx-auto"></div>
          </div>
        </div>

        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Header */}
          <header className={`${isPrint ? 'p-8 flex-row items-center' : 'p-8 md:p-10 flex-col md:flex-row items-start md:items-end'} flex justify-between gap-6 border-b-2 border-slate-100 bg-slate-50/50`}>
            <div className="space-y-4 flex-1">
               <div className="flex items-center gap-4">
                  <div className="w-8 h-1 bg-slate-900"></div>
                  <span className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400">Identity dossier</span>
               </div>
               <h1 className={`${isPrint ? 'text-3xl' : 'text-4xl md:text-5xl'} font-black text-slate-900 tracking-tighter leading-none uppercase`}>
                  {fullName}
               </h1>
            </div>
            <div className={`flex flex-col ${isPrint ? 'items-end' : 'items-start md:items-end'} gap-3 text-right shrink-0`}>
               <div className="px-4 py-1.5 bg-slate-900 text-white rounded-lg text-[10px] font-black uppercase tracking-widest">{jobTitle}</div>
               <div className={`flex flex-col ${isPrint ? 'items-end' : 'items-start md:items-end'} gap-1 text-[9px] font-black text-slate-400 uppercase tracking-[0.3em]`}>
                  <span>{contact.location}</span>
                  <span>{contact.phone}</span>
               </div>
            </div>
          </header>

          <div className={`flex-1 grid ${isPrint ? 'grid-cols-12' : 'grid-cols-1 lg:grid-cols-12'} min-w-0`}>
            {/* Main Content Area */}
            <div className={`${isPrint ? 'col-span-8 p-8' : 'col-span-1 lg:col-span-8 p-8 md:p-10'} space-y-10 border-r border-slate-100 min-w-0 bg-white`}>
               <section className="space-y-5">
                  <div className="flex items-center gap-4">
                    <span className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400">{cvLanguage === 'ka' ? 'შეჯამება' : 'Executive Summary'}</span>
                    <div className="h-px bg-slate-200 flex-1"></div>
                  </div>
                  <p className={`${isPrint ? 'text-sm' : 'text-sm md:text-base'} font-bold text-slate-800 tracking-tight leading-relaxed max-w-3xl`}>
                    {data.summary}
                  </p>
               </section>

               <section className="space-y-8">
                  <div className="flex items-center gap-4">
                    <span className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400">{cvLanguage === 'ka' ? 'გამოცდილება' : 'Experience Record'}</span>
                    <div className="h-px bg-slate-200 flex-1"></div>
                  </div>
                  <div className="space-y-8">
                    {data.experience?.map((exp, i) => (
                      <div key={i} className={`grid ${isPrint ? 'grid-cols-4' : 'grid-cols-1 md:grid-cols-4'} gap-6`}>
                        <div className={isPrint ? 'col-span-1' : 'col-span-1 md:col-span-1'}>
                           <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none border-l-2 pl-3 border-slate-300 block">{exp.period}</span>
                        </div>
                        <div className={`${isPrint ? 'col-span-3' : 'col-span-1 md:col-span-3'} space-y-4 min-w-0`}>
                           <div className="space-y-1">
                              <h3 className="text-[17px] font-black text-slate-900 uppercase tracking-tighter leading-none">{exp.title}</h3>
                              <p className="text-[10px] font-black uppercase tracking-[0.2em] flex items-center gap-2 text-slate-500">
                                {exp.company}
                              </p>
                           </div>
                           <ul className="space-y-2.5">
                              {exp.description?.map((d, j) => (
                                <li key={j} className="text-slate-600 text-[13px] leading-relaxed font-medium flex gap-3">
                                   <span className="text-slate-300 font-bold">/</span>
                                   {d}
                                </li>
                              ))}
                           </ul>
                        </div>
                      </div>
                    ))}
                  </div>
               </section>
            </div>

            {/* Sidebar area */}
            <div className={`${isPrint ? 'col-span-4 p-8' : 'col-span-1 lg:col-span-4 p-8 md:p-10'} bg-slate-50 space-y-10`}>
               <section className="space-y-5">
                  <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">{cvLanguage === 'ka' ? 'ტექნიკური უნარები' : 'Technical Assets'}</h3>
                  <div className="flex flex-col gap-4">
                    {data.skills?.map((s, i) => (
                      <div key={i} className="flex flex-col gap-1.5">
                         <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-tight text-slate-700">
                            <span>{s}</span>
                         </div>
                         <div className="h-1 bg-slate-200 rounded-full overflow-hidden">
                            <div className="h-full bg-slate-800" style={{ width: `${85 - (i * 5)}%` }}></div>
                         </div>
                      </div>
                    ))}
                  </div>
               </section>

               {photo && (
                <section className="space-y-5 text-center bg-slate-900 p-6 rounded-3xl shadow-xl text-white">
                    <div className="mx-auto w-24 h-24 mb-4">
                       <img src={photo} className="w-full h-full rounded-full object-cover border-4 border-white/10" alt="Profile" />
                    </div>
                    <div className="space-y-1.5">
                       <h4 className="text-[9px] font-black uppercase tracking-[0.4em] text-white/40">Official Contact</h4>
                       <p className="text-[10px] font-black leading-tight uppercase tracking-widest break-all">{contact.email}</p>
                    </div>
                </section>
               )}

               <section className="space-y-5">
                  <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">{cvLanguage === 'ka' ? 'აკადემიური' : 'Academic'}</h3>
                  <div className="space-y-5 flex flex-col">
                    {data.education?.map((edu, i) => (
                      <div key={i} className="space-y-1.5 border-l-2 pl-3 border-slate-300">
                        <p className="text-[13px] font-black text-slate-800 uppercase tracking-tight leading-tight">{edu.degree}</p>
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{edu.institution}</p>
                        <p className="text-[9px] text-slate-400 font-black tracking-[0.3em]">{edu.year}</p>
                      </div>
                    ))}
                  </div>
               </section>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const ExecutiveLayout = ({ isPrint = false }) => (
    <div className={`flex flex-col w-full bg-slate-50 ${isPrint ? 'p-8 w-[210mm] min-h-[297mm]' : 'p-8 md:p-12 rounded-[2rem] shadow-2xl border border-slate-200'} cv-text`}>
      <header className={`flex ${isPrint ? 'flex-row items-center' : 'flex-col md:flex-row items-start'} justify-between border-b-[3px] pb-8 mb-8 gap-8 relative`} style={{ borderColor: theme.primary }}>
        <div className="space-y-6 flex-1">
          <div className="space-y-3">
             <div className="flex items-center gap-3">
                <span className="w-8 h-1.5 rounded-r-full" style={{ backgroundColor: theme.primary }}></span>
                <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Professional Profile</span>
             </div>
             <h1 className={`${isPrint ? 'text-4xl' : 'text-4xl md:text-5xl'} font-black text-slate-900 tracking-tighter uppercase leading-[0.85]`}>{fullName}</h1>
          </div>
          <div className="flex flex-col gap-4">
            <p className="text-lg font-black uppercase tracking-tight" style={{ color: theme.secondary }}>{jobTitle}</p>
            <div className={`grid ${isPrint ? 'grid-cols-3' : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'} gap-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest bg-white p-4 rounded-2xl border border-slate-200 shadow-sm`}>
              <span className="flex items-center gap-2"><Mail size={14} className="text-slate-400 shrink-0" /> <span className="break-all">{contact.email}</span></span>
              <span className="flex items-center gap-2"><Phone size={14} className="text-slate-400 shrink-0" /> <span>{contact.phone}</span></span>
              <span className="flex items-center gap-2"><MapPin size={14} className="text-slate-400 shrink-0" /> <span>{contact.location}</span></span>
            </div>
          </div>
        </div>
        {photo && (
          <div className="shrink-0">
             <img src={photo} className={`${isPrint ? 'w-28 h-28' : 'w-32 h-32 md:w-40 md:h-40'} rounded-[2rem] object-cover shadow-xl border-[6px] border-white ring-1 ring-slate-200`} alt="Profile" />
          </div>
        )}
      </header>
      <div className={`grid ${isPrint ? 'grid-cols-12' : 'grid-cols-1 lg:grid-cols-12'} gap-10 min-w-0`}>
        <div className={`${isPrint ? 'col-span-8' : 'lg:col-span-8'} space-y-10 min-w-0`}>
          <section>
            <div className="flex items-center gap-4 mb-6">
              <h2 className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-400 shrink-0">{cvLanguage === 'ka' ? 'შეჯამება' : 'Summary'}</h2>
              <div className="h-px bg-slate-200 flex-1"></div>
            </div>
            <p className="text-slate-700 text-[15px] leading-relaxed font-semibold bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative">
              <span className="absolute -top-3 -left-1 text-4xl text-slate-200 font-serif leading-none line-height-0">"</span>
              <span className="relative z-10">{data.summary}</span>
            </p>
          </section>
          
          <section className="space-y-8">
            <div className="flex items-center gap-4 mb-6">
              <h2 className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-400 shrink-0">{cvLanguage === 'ka' ? 'გამოცდილება' : 'Experience'}</h2>
              <div className="h-px bg-slate-200 flex-1"></div>
            </div>
            <div className="space-y-8 pl-3 border-l-[2.5px] border-slate-200 ml-1">
              {data.experience?.map((exp, i) => (
                <div key={i} className="space-y-4 relative">
                  <div className="absolute -left-[19.5px] top-1.5 w-4 h-4 rounded-full bg-white border-[3px]" style={{ borderColor: theme.primary }}></div>
                  <div className="flex flex-wrap justify-between items-start gap-3">
                    <div className="space-y-1 flex-1 min-w-[200px]">
                      <h3 className="text-xl font-black text-slate-900 tracking-tight uppercase leading-none">{exp.title}</h3>
                      <p className="text-sm font-bold uppercase tracking-widest text-slate-500">{exp.company}</p>
                    </div>
                    <span className="text-[10px] font-black text-white px-4 py-2 rounded-full uppercase tracking-widest shrink-0 shadow-sm" style={{ backgroundColor: theme.primary }}>{exp.period}</span>
                  </div>
                  <ul className="space-y-2">
                    {exp.description?.map((d, j) => (
                      <li key={j} className="text-slate-600 text-[13px] leading-relaxed flex gap-3 font-medium pl-1 relative">
                        <span className="absolute left-0 top-2 w-1.5 h-1.5 rounded-full bg-slate-300"></span>
                        <span className="pl-3">{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        </div>
        
        <div className={`${isPrint ? 'col-span-4' : 'lg:col-span-4'} space-y-10`}>
          <section className="space-y-6">
            <div className="flex items-center gap-4">
              <h2 className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-400 shrink-0">{cvLanguage === 'ka' ? 'უნარები' : 'Skills'}</h2>
              <div className="h-px bg-slate-200 flex-1"></div>
            </div>
            <div className="flex flex-col gap-2">
              {data.skills?.map((s, i) => (
                <div key={i} className="text-xs font-bold text-slate-700 flex items-center gap-3 p-3 bg-white rounded-xl border border-slate-200 shadow-sm">
                  <div className="w-2 h-2 rounded-sm shrink-0 rotate-45" style={{ backgroundColor: theme.primary }}></div>
                  {s}
                </div>
              ))}
            </div>
          </section>
          
          <section className="space-y-6">
            <div className="flex items-center gap-4">
              <h2 className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-400 shrink-0">{cvLanguage === 'ka' ? 'განათლება' : 'Education'}</h2>
              <div className="h-px bg-slate-200 flex-1"></div>
            </div>
            <div className="space-y-4">
              {data.education?.map((edu, i) => (
                <div key={i} className="space-y-2 p-5 bg-slate-900 rounded-2xl text-white shadow-md translate-y-0.5 border-b-[4px]" style={{ borderBottomColor: theme.secondary }}>
                  <p className="text-xs font-black uppercase tracking-tight leading-tight">{edu.degree}</p>
                  <div className="space-y-0.5">
                     <p className="text-[11px] text-slate-300 font-bold">{edu.institution}</p>
                     <p className="text-[9px] font-black italic text-slate-500 tracking-[0.2em]">{edu.year}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );

  const TraditionalLayout = ({ isPrint = false }) => (
    <div className={`flex flex-col w-full bg-[#fdfaf6] p-8 md:p-12 cv-text border-2 border-slate-900 ${isPrint ? 'w-[210mm] min-h-[297mm]' : 'rounded-sm shadow-xl'}`}>
      <header className="text-center space-y-4 border-b-[2px] border-double border-slate-900 pb-8 mb-8">
        <div className="space-y-2">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-950 font-serif leading-none">{fullName}</h1>
          <p className="text-lg font-semibold text-slate-700 italic font-serif">{jobTitle}</p>
        </div>
        <div className="flex flex-wrap justify-center items-center gap-x-4 gap-y-2 text-[11px] font-medium text-slate-600 font-sans tracking-wide">
          <span className="break-all">{contact.email}</span>
          <span className="hidden sm:inline w-1 h-1 rounded-full bg-slate-400"></span>
          <span>{contact.phone}</span>
          <span className="hidden sm:inline w-1 h-1 rounded-full bg-slate-400"></span>
          <span>{contact.location}</span>
        </div>
      </header>

      <div className="space-y-10 font-serif">
        <section className="space-y-4">
          <h2 className="text-sm font-black uppercase tracking-[0.2em] text-slate-950 border-b border-slate-300 pb-2">{cvLanguage === 'ka' ? 'შეჯამება' : 'Professional Summary'}</h2>
          <p className="text-slate-800 text-[14px] leading-relaxed">{data.summary}</p>
        </section>

        <section className="space-y-6">
          <h2 className="text-sm font-black uppercase tracking-[0.2em] text-slate-950 border-b border-slate-300 pb-2">{cvLanguage === 'ka' ? 'გამოცდილება' : 'Professional Experience'}</h2>
          <div className="space-y-8 border-l border-slate-300 pl-5 ml-1">
            {data.experience?.map((exp, i) => (
              <div key={i} className="space-y-3 relative">
                <div className="absolute -left-[25px] top-1.5 w-2 h-2 rounded-full bg-slate-900 ring-[3px] ring-[#fdfaf6]"></div>
                <div className="flex flex-wrap justify-between items-baseline gap-4">
                  <div className="flex flex-col gap-1 min-w-[200px]">
                    <h3 className="text-[17px] text-slate-950 font-bold">{exp.title}</h3>
                    <span className="text-[11px] font-bold text-slate-700 uppercase tracking-widest">{exp.company}</span>
                  </div>
                  <span className="text-[11px] font-bold text-slate-600 italic shrink-0">{exp.period}</span>
                </div>
                <ul className="list-none space-y-2 text-slate-800 text-[13px]">
                  {exp.description?.map((d, j) => (
                    <li key={j} className="leading-relaxed relative pl-4">
                      <span className="absolute left-0 top-2 w-1 h-1 bg-slate-400 rounded-none rotate-45"></span>
                      {d}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <div className="grid grid-cols-2 gap-10 pt-4 border-t border-slate-300">
          <section className="space-y-4">
            <h2 className="text-sm font-black uppercase tracking-[0.2em] text-slate-950 border-b border-slate-300 pb-2">{cvLanguage === 'ka' ? 'უნარები' : 'Key Expertise'}</h2>
            <ul className="grid grid-cols-1 gap-2">
              {data.skills?.map((s, i) => (
                <li key={i} className="text-slate-800 text-[13px] flex items-center gap-3 font-sans tracking-wide">
                  <span className="w-1 h-1 bg-slate-900 rounded-none rotate-45 shrink-0"></span>
                  {s}
                </li>
              ))}
            </ul>
          </section>

          <section className="space-y-4">
            <h2 className="text-sm font-black uppercase tracking-[0.2em] text-slate-950 border-b border-slate-300 pb-2">{cvLanguage === 'ka' ? 'განათლება' : 'Education'}</h2>
            <div className="space-y-5 pl-3 border-l border-slate-300">
              {data.education?.map((edu, i) => (
                <div key={i} className="space-y-1.5 relative">
                  <div className="absolute -left-[16px] top-1.5 w-1.5 h-1.5 bg-slate-900 rotate-45 ring-[3px] ring-[#fdfaf6]"></div>
                  <p className="text-[15px] font-bold text-slate-950 leading-none">{edu.degree}</p>
                  <p className="text-[12px] text-slate-700 font-semibold">{edu.institution}</p>
                  <p className="text-[10px] text-slate-500 font-sans tracking-widest">{edu.year}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );

  const CleanLayout = ({ isPrint = false }) => (
    <div className={`flex flex-col w-full bg-white cv-text ${isPrint ? 'w-[210mm] min-h-[297mm]' : 'rounded-[2rem] md:rounded-[4rem] shadow-2xl overflow-hidden border border-slate-100'}`}>
      <div className={`${isPrint ? 'p-8' : 'p-8 md:p-12'} flex flex-col justify-between items-start bg-slate-50 border-b border-slate-100 gap-8 relative overflow-hidden`}>
        <div className="absolute top-0 right-0 w-64 h-64 bg-slate-100 rounded-full blur-3xl opacity-50 transform translate-x-1/3 -translate-y-1/3"></div>
        <div className={`flex ${isPrint ? 'flex-row' : 'flex-col md:flex-row'} justify-between items-center w-full gap-8 relative z-10`}>
          <div className={`space-y-6 ${isPrint ? 'text-left' : 'text-center md:text-left'} flex-1`}>
            <div className="space-y-2">
              <span className="text-[9px] font-black uppercase tracking-[0.6em] text-slate-400">Professional Identity</span>
              <h1 className={`${isPrint ? 'text-4xl' : 'text-4xl md:text-5xl'} font-black text-slate-900 tracking-tighter uppercase leading-none`}>{fullName}</h1>
            </div>
            <div className={`flex ${isPrint ? 'flex-row' : 'flex-col md:flex-row'} items-center gap-4`}>
              <p className="text-lg font-bold text-slate-500 tracking-tight">{jobTitle}</p>
              <div className={`${isPrint ? 'block' : 'hidden md:block'} w-1.5 h-1.5 rounded-full bg-slate-300`}></div>
              <div className="flex gap-4 text-[10px] font-black text-slate-400 tracking-widest uppercase">
                <span>{contact.location}</span>
                <span>{contact.phone}</span>
              </div>
            </div>
          </div>
          {photo && (
            <div className="relative shrink-0">
              <img src={photo} className={`${isPrint ? 'w-24 h-24' : 'w-32 h-32 md:w-40 md:h-40'} rounded-full object-cover relative z-10 border-[6px] border-white shadow-xl`} alt="Profile" />
            </div>
          )}
        </div>
      </div>
      <div className={`grid ${isPrint ? 'grid-cols-12' : 'grid-cols-1 md:grid-cols-12'} flex-1 min-w-0`}>
        <div className={`${isPrint ? 'col-span-8 p-8' : 'md:col-span-8 p-8 md:p-12'} space-y-12 min-w-0 bg-white`}>
           <section className="space-y-6">
              <div className="flex items-center gap-4">
                <h2 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-300">{cvLanguage === 'ka' ? 'პროფილი' : 'Profile'}</h2>
                <div className="h-px bg-slate-100 flex-1"></div>
              </div>
              <p className="text-slate-600 text-[15px] leading-relaxed font-medium max-w-3xl">{data.summary}</p>
           </section>
           <section className="space-y-10">
              <div className="flex items-center gap-4">
                <h2 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-300">{cvLanguage === 'ka' ? 'გამოცდილება' : 'Experience'}</h2>
                <div className="h-px bg-slate-100 flex-1"></div>
              </div>
              <div className="space-y-10">
                {data.experience?.map((exp, i) => (
                  <div key={i} className="space-y-4 relative">
                    <div className="flex flex-wrap justify-between items-baseline gap-4">
                      <div className="space-y-1 flex-1 min-w-[200px]">
                        <h3 className="text-[22px] font-black text-slate-900 tracking-tighter leading-none">{exp.title}</h3>
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-[0.2em]">{exp.company}</p>
                      </div>
                      <span className="text-[10px] font-black text-slate-500 bg-slate-50 px-4 py-1.5 rounded-full uppercase tracking-widest shrink-0 border border-slate-100">{exp.period}</span>
                    </div>
                    <ul className="space-y-3">
                      {exp.description?.map((d, j) => (
                        <li key={j} className="text-slate-600 text-[13px] leading-relaxed relative pl-5">
                           <span className="absolute left-0 top-2.5 w-3 h-0.5 bg-slate-300"></span>
                           {d}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
           </section>
        </div>
        <aside className={`${isPrint ? 'col-span-4 p-8' : 'md:col-span-4 p-8 md:p-12'} bg-slate-50 space-y-10 border-l border-slate-100 shrink-0`}>
           <section className="space-y-6">
              <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">{cvLanguage === 'ka' ? 'კონტაქტი' : 'Contact'}</h3>
              <div className="space-y-4 text-sm font-semibold text-slate-700">
                 <div className="flex flex-col gap-1"><span className="text-[9px] text-slate-400 uppercase tracking-widest font-black">{cvLanguage === 'ka' ? 'ელფოსტა' : 'Email'}</span> <span className="break-all text-[12px]">{contact.email}</span></div>
                 <div className="flex flex-col gap-1"><span className="text-[9px] text-slate-400 uppercase tracking-widest font-black">{cvLanguage === 'ka' ? 'ტელეფონი' : 'Phone'}</span> <span className="text-[12px]">{contact.phone}</span></div>
              </div>
           </section>
           <section className="space-y-6">
              <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">{cvLanguage === 'ka' ? 'უნარები' : 'Skills'}</h3>
              <div className="flex flex-wrap gap-2">
                {data.skills?.map((s, i) => <span key={i} className="bg-white border border-slate-200 text-slate-700 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-tight shadow-sm inline-block">{s}</span>)}
              </div>
           </section>
           <section className="space-y-6">
              <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">{cvLanguage === 'ka' ? 'განათლება' : 'Education'}</h3>
              <div className="space-y-6">
                {data.education?.map((edu, i) => (
                  <div key={i} className="space-y-1.5 relative pl-4 border-l-2 border-slate-300">
                    <p className="text-[13px] font-black text-slate-900 uppercase tracking-tight leading-tight">{edu.degree}</p>
                    <div className="space-y-0.5">
                      <p className="text-[10px] text-slate-500 font-bold leading-tight uppercase tracking-widest">{edu.institution}</p>
                      <p className="text-[9px] text-slate-400 font-black tracking-[0.3em]">{edu.year}</p>
                    </div>
                  </div>
                ))}
              </div>
           </section>
        </aside>
      </div>
    </div>
  );

  const DashboardLayout = () => {
    return (
      <div className="w-full bg-[#0a0a0c] text-slate-300 rounded-[2rem] md:rounded-[3rem] p-8 md:p-12 shadow-2xl flex flex-col lg:flex-row gap-12 font-sans border border-slate-800">
        {/* Left Column: CV Elements */}
        <div className="flex-1 space-y-12">
          <div className="border-b border-slate-800 pb-10">
             <div className="flex items-center gap-4 mb-8">
                <span className="w-12 h-1.5 rounded-r-full bg-emerald-500"></span>
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">{cvLanguage === 'ka' ? 'კანდიდატის ანალიზი' : 'Candidate Analysis'}</span>
             </div>
             <h2 className="text-5xl md:text-6xl font-black text-white tracking-tighter leading-none mb-3">{data.fullName}</h2>
             <h3 className="text-emerald-400 font-bold text-xl md:text-2xl tracking-tight">{data.jobTitle}</h3>
             <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold text-slate-400 mt-6">
               <span className="flex items-center gap-2"><span className="text-emerald-500/50 uppercase text-[10px] tracking-widest">{cvLanguage === 'ka' ? 'ფოსტა' : 'EM'}</span> {data.contact?.email}</span>
               <span className="flex items-center gap-2"><span className="text-emerald-500/50 uppercase text-[10px] tracking-widest">{cvLanguage === 'ka' ? 'ტელ' : 'PH'}</span> {data.contact?.phone}</span>
               <span className="flex items-center gap-2"><span className="text-emerald-500/50 uppercase text-[10px] tracking-widest">{cvLanguage === 'ka' ? 'ლოკ' : 'LO'}</span> {data.contact?.location}</span>
             </div>
          </div>

          <div className="space-y-6">
            <h4 className="text-emerald-500 font-black uppercase tracking-[0.2em] text-[11px]">
              {docT.profile}
            </h4>
            <div className="text-slate-300 text-lg leading-relaxed font-medium">
                {data.summary}
            </div>
          </div>

          <div className="space-y-8">
             <h4 className="text-emerald-500 font-black uppercase tracking-[0.2em] text-[11px]">{docT.experience}</h4>
             <div className="space-y-12">
               {data.experience.map((exp, i) => (
                 <div key={i} className="space-y-4">
                   <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
                     <span className="font-black text-white text-2xl tracking-tight">{exp.title}</span>
                     <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400/80 bg-emerald-500/10 px-4 py-1.5 rounded-full shrink-0 border border-emerald-500/20">{exp.period}</span>
                   </div>
                   <div className="text-slate-500 font-bold uppercase tracking-widest text-[11px]">{exp.company}</div>
                   <ul className="space-y-3 text-slate-300 mt-5">
                     {exp.description.map((desc, j) => (
                       <li key={j} className="flex gap-4 items-start text-base font-medium">
                         <span className="text-emerald-500 mt-2.5 w-1 h-1 rounded-full shrink-0"></span>
                         <span>{desc}</span>
                       </li>
                     ))}
                   </ul>
                 </div>
               ))}
             </div>
          </div>
        </div>

        {/* Right Column: Score & Stats */}
        <div className="w-full lg:w-[340px] space-y-6 shrink-0">
          <div className="bg-[#101217] rounded-3xl p-8 text-center border border-slate-800 shadow-xl relative overflow-hidden">
             <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-emerald-500/0 via-emerald-500 to-emerald-500/0"></div>
             <div className="text-7xl font-black text-emerald-400 mb-2 tracking-tighter">{data.matchScore || 0}</div>
             <div className="text-[10px] uppercase tracking-[0.2em] text-slate-500 font-black mb-5">Match Score</div>
             <div className="inline-block px-5 py-2 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-black uppercase tracking-widest border border-emerald-500/20">
               {data.matchScore && data.matchScore >= 80 ? docT.strongMatch : docT.mediumMatch}
             </div>
          </div>

          <div className="bg-[#101217] rounded-3xl p-8 border border-slate-800 shadow-xl space-y-6">
             <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{docT.categoryAnalysis}</h4>
             <div className="space-y-5">
               {[
                 { label: docT.skills, score: Math.min(100, (data.matchScore || 80) + 2) },
                 { label: docT.expShort, score: Math.max(0, (data.matchScore || 80) - 6) },
                 { label: docT.keywords, score: Math.min(100, (data.matchScore || 80) + 5) },
                 { label: docT.structure, score: Math.max(0, (data.matchScore || 80) - 4) },
               ].map(cat => (
                 <div key={cat.label} className="flex items-center gap-4">
                   <span className="w-20 text-[10px] text-slate-400 font-bold uppercase tracking-wider">{cat.label}</span>
                   <div className="flex-1 h-1.5 bg-slate-800/80 rounded-full overflow-hidden">
                     <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${cat.score}%` }}></div>
                   </div>
                   <span className="text-[10px] font-black text-emerald-500 w-8 text-right">{cat.score}</span>
                 </div>
               ))}
             </div>
          </div>

          <div className="bg-[#101217] rounded-3xl p-8 border border-slate-800 shadow-xl space-y-6">
             <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{docT.keywordsTitle}</h4>
             <div className="flex flex-wrap gap-2">
               {(data.skills || []).slice(0, 10).map((skill, i) => (
                 <span key={i} className="px-3 py-1.5 bg-slate-800 text-slate-300 text-[10px] font-black uppercase tracking-widest rounded-lg">
                   {skill}
                 </span>
               ))}
             </div>
          </div>

          <div className="bg-[#101217] rounded-3xl p-8 border border-slate-800 shadow-xl space-y-6">
             <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{docT.aiNotes}</h4>
             <div className="space-y-4 text-xs text-slate-400 leading-relaxed font-medium">
               <div className="flex gap-4 items-start">
                 <span className="text-emerald-500 font-black text-[10px] mt-1 shrink-0">01</span>
                 <p>{data.matchAnalysis || docT.aiNote1}</p>
               </div>
               <div className="flex gap-4 items-start">
                 <span className="text-emerald-500 font-black text-[10px] mt-1 shrink-0">02</span>
                 <p>{data.rejectionFeedback || docT.aiNote2}</p>
               </div>
             </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full flex flex-col items-center">
      
      {/* TOOLBAR */}
      <div className="w-full max-w-5xl no-print mb-12 flex flex-col md:flex-row justify-between items-center gap-6 bg-white/90 dark:bg-slate-800/90 backdrop-blur-xl p-6 rounded-[2rem] border border-white dark:border-slate-700 shadow-xl sticky top-4 z-[100]">
        <div className="flex flex-col md:flex-row items-center gap-6 w-full md:w-auto">
          <div className="flex flex-col gap-3 w-full md:w-auto">
            <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-1">{language === 'ka' ? 'დიზაინი' : 'Design'}</span>
            <div className="flex gap-2">
              {(['dashboard', 'strategic', 'modern', 'executive', 'traditional', 'clean'] as CVTemplate[]).map((tmpl) => (
                <button
                  key={tmpl}
                  onClick={() => onTemplateChange(tmpl)}
                  className={`flex-1 md:flex-none px-5 py-3 rounded-xl flex items-center justify-center gap-2 transition-all font-black text-[10px] uppercase tracking-widest ${template === tmpl ? 'bg-emerald-600 text-white shadow-lg' : 'bg-slate-50 dark:bg-slate-900 text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                >
                  {tmpl === 'dashboard' ? <LayoutDashboard size={14} /> : <Layout size={14} />}
                  {tmpl === 'dashboard' ? (language === 'ka' ? 'დეშბორდი' : 'Dashboard') : tmpl}
                </button>
              ))}
            </div>
          </div>
          
          {(data.matchScore !== undefined || data.matchAnalysis) && (
            <div className="hidden md:flex flex-col gap-3">
              <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest ml-1">{docT.matchScore}</span>
              <div className="px-6 py-2.5 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 rounded-xl border border-emerald-100 dark:border-emerald-800/50 flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                <span className="text-sm font-black tracking-widest">{data.matchScore || 0}%</span>
              </div>
            </div>
          )}
        </div>
        
        <div className="flex items-center gap-4 w-full md:w-auto">
          {(data.matchScore !== undefined || data.matchAnalysis) && (
            <div className="md:hidden flex-1 px-4 py-3 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 rounded-xl border border-emerald-100 dark:border-emerald-800/50 flex items-center justify-center gap-3">
              <span className="text-[10px] font-black uppercase tracking-widest">{data.matchScore || 0}% MATCH</span>
            </div>
          )}

          <div className="flex bg-slate-50 dark:bg-slate-900 p-1 rounded-xl border border-slate-100 dark:border-slate-800">
            <button 
              onClick={() => setPdfFormat('a4')}
              className={`px-3 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${pdfFormat === 'a4' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
            >
              A4
            </button>
            <button 
              onClick={() => setPdfFormat('letter')}
              className={`px-3 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${pdfFormat === 'letter' ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
            >
              US
            </button>
          </div>

          <button 
            onClick={template === 'dashboard' ? undefined : handleDownloadPDF}
            disabled={isExporting || template === 'dashboard'}
            className={`flex-1 md:flex-none ${template === 'dashboard' ? 'bg-slate-300 dark:bg-slate-800 text-slate-500 cursor-not-allowed' : 'bg-slate-900 dark:bg-slate-700 hover:bg-black dark:hover:bg-slate-600 outline-none'} text-white px-10 py-4 rounded-xl flex items-center justify-center gap-3 transition-all shadow-xl font-black text-xs uppercase tracking-widest`}
          >
            {isExporting ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
            {isExporting ? docT.loading : (template === 'dashboard' ? (language === 'ka' ? 'აირჩიე დიზაინი' : 'Choose Design') : `${docT.downloadPdf} (${pdfFormat.toUpperCase()})`)}
          </button>
        </div>
      </div>

      {/* WEB VIEW (Responsive) */}
      <div className="w-full max-w-5xl no-print animate-in fade-in slide-in-from-bottom-4 duration-700">
        {template === 'dashboard' && <DashboardLayout />}
        {template === 'strategic' && <StrategicLayout />}
        {template === 'modern' && <ModernLayout />}
        {template === 'executive' && <ExecutiveLayout />}
        {template === 'traditional' && <TraditionalLayout />}
        {template === 'clean' && <CleanLayout />}
      </div>

      {/* HIDDEN RENDERER (Exactly A4 for html2pdf) */}
      <div 
        id="cv-pdf-render" 
        className="print-only"
        style={{ width: '210mm', minHeight: '297mm', background: 'white' }}
      >
        {template === 'strategic' && <StrategicLayout isPrint={true} />}
        {template === 'modern' && <ModernLayout isPrint={true} />}
        {template === 'executive' && <ExecutiveLayout isPrint={true} />}
        {template === 'traditional' && <TraditionalLayout isPrint={true} />}
        {template === 'clean' && <CleanLayout isPrint={true} />}
      </div>
      
      {/* ANALYSIS & REJECTION (Consolidated into the main view above, so this is hidden) */}
      {false && isLowMatch && (
        <div className="w-full max-w-5xl no-print mt-12 mb-32 bg-[#0f172a] text-white p-10 rounded-[3rem] shadow-2xl relative overflow-hidden group">
          <div className="relative z-10 flex flex-col md:flex-row gap-12 items-center md:items-start">
            <div className="flex flex-col items-center gap-4 shrink-0">
               <div className="w-24 h-24 bg-red-500 rounded-3xl flex items-center justify-center text-white shadow-2xl shadow-red-500/30 mx-auto transform -rotate-6">
                  <AlertCircle size={48} />
               </div>
               <div className="text-xl font-black text-red-400">{data.matchScore}% {docT.match}</div>
            </div>
            
            <div className="space-y-6 flex-1 text-center md:text-left">
              <div className="space-y-4">
                <h3 className="text-xs font-black uppercase tracking-[0.4em] text-red-400">{docT.rejectionTitle}</h3>
              </div>
              <p className="text-slate-200 text-lg leading-relaxed font-medium italic">
                "{data.rejectionFeedback || docT.defaultRejection}"
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
