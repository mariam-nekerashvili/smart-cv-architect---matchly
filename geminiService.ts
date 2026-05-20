
import React from 'react';
import { User, Upload, X } from 'lucide-react';

import { Language } from '../types';
import { getTranslation } from '../translations';

interface PhotoUploadProps {
  photo: string | null;
  onPhotoChange: (url: string | null) => void;
  isLoading?: boolean;
  language: Language;
}

export const PhotoUpload: React.FC<PhotoUploadProps> = ({ photo, onPhotoChange, isLoading, language }) => {
  const t = getTranslation(language);
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onPhotoChange(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex flex-col items-center space-y-4">
      <div className="relative group">
        <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-violet-100 dark:border-violet-900/30 bg-gray-50 dark:bg-slate-900 flex items-center justify-center transition-all group-hover:border-violet-300 dark:group-hover:border-violet-500">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center space-y-2">
              <div className="w-8 h-8 border-4 border-violet-500 border-t-transparent rounded-full animate-spin"></div>
              <span className="text-[8px] font-black uppercase text-violet-500 animate-pulse">{t.photoGenerating}</span>
            </div>
          ) : photo ? (
            <img src={photo} alt="Profile" className="w-full h-full object-cover" />
          ) : (
            <User className="w-12 h-12 text-gray-300 dark:text-slate-600" />
          )}
        </div>
        {photo && !isLoading && (
          <button
            onClick={() => onPhotoChange(null)}
            className="absolute -top-1 -right-1 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors shadow-lg"
          >
            <X size={16} />
          </button>
        )}
      </div>
      
      <label className="cursor-pointer bg-white dark:bg-[#1a1825] px-4 py-2 border border-violet-200 dark:border-violet-900/40 rounded-lg shadow-sm hover:bg-violet-50 dark:hover:bg-violet-900/20 transition-colors flex items-center gap-2 text-sm font-medium text-violet-700 dark:text-violet-400">
        <Upload size={16} />
        {t.uploadPhoto}
        <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
      </label>
    </div>
  );
};
