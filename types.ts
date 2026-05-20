
export type CVTemplate = 'dashboard' | 'strategic' | 'modern' | 'executive' | 'traditional' | 'clean';
export type Theme = 'light' | 'dark';
export type Language = 'ka' | 'en';

export interface Experience {
  title: string;
  company: string;
  period: string;
  description: string[];
}

export interface Education {
  degree: string;
  institution: string;
  year: string;
}

export interface CVData {
  fullName: string;
  jobTitle: string;
  summary: string;
  experience: Experience[];
  education: Education[];
  skills: string[];
  contact: {
    email: string;
    phone: string;
    location: string;
  };
  matchAnalysis?: string;
  matchScore?: number;
  rejectionFeedback?: string;
}

export interface FileData {
  data: string; // Base64
  mimeType: string;
  name: string;
}

export interface AppState {
  cvFile: FileData | null;
  vacancyFiles: FileData[];
  profileText: string;
  jobText: string;
  photoUrl: string | null;
  cvData: CVData | null;
  loading: boolean;
  isPhotoGenerating: boolean;
  error: string | null;
  selectedTemplate: CVTemplate;
  theme: Theme;
  language: Language;
  cvLanguage: Language;
}
