
import React from 'react';
import { TrashIcon } from './icons/Icons';

interface BinHeaderProps {
  onBackToFiles: () => void;
  onEmptyBin: () => void;
  binFileCount: number;
}

export const BinHeader: React.FC<BinHeaderProps> = ({ onBackToFiles, onEmptyBin, binFileCount }) => {
  return (
    <div>
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <h1 className="text-4xl font-bold text-text-light-primary dark:text-text-dark-primary">Recycle Bin</h1>
        <div className="flex items-center gap-4">
           <button 
            onClick={onBackToFiles} 
            className="font-semibold py-2.5 px-5 rounded-lg bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors text-text-light-primary dark:text-text-dark-primary focus:outline-none focus:ring-2 focus:ring-gray-500"
           >
             Back to Files
           </button>
           <button 
            onClick={onEmptyBin} 
            disabled={binFileCount === 0}
            className="flex items-center gap-2 bg-red-600 text-white font-semibold py-2.5 px-5 rounded-lg shadow-md hover:bg-red-700 transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 dark:focus:ring-offset-base-dark disabled:bg-red-400 dark:disabled:bg-red-800 disabled:cursor-not-allowed"
           >
             <TrashIcon /> Empty Bin
           </button>
        </div>
      </div>
      <p className="text-text-light-secondary dark:text-text-dark-secondary text-center md:text-left border-t border-border-light dark:border-border-dark pt-4">
        Items in the recycle bin will be permanently deleted after 21 days.
      </p>
    </div>
  );
};