
import React from 'react';

interface UploadProgressProps {
  progress: number;
  fileName: string;
}

export const UploadProgress: React.FC<UploadProgressProps> = ({ progress, fileName }) => {
  return (
    <div className="fixed bottom-4 right-4 w-full max-w-sm bg-white dark:bg-gray-800 rounded-lg shadow-2xl p-4 border border-border-light dark:border-border-dark animate-fade-in-up z-50">
      <div className="flex justify-between items-center mb-2">
        <p className="text-sm font-medium text-text-light-primary dark:text-text-dark-primary truncate pr-4" title={fileName}>
          Uploading: {fileName}
        </p>
        <p className="text-sm font-semibold text-classic-blue-600 dark:text-classic-blue-500">{progress}%</p>
      </div>
      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
        <div 
          className="bg-classic-blue-600 h-2 rounded-full transition-all duration-150" 
          style={{ width: `${progress}%` }}
        ></div>
      </div>
      <style>{`
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
          animation: fade-in-up 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};
