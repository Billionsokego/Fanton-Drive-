
import React, { useState } from 'react';
import { TrashIcon, DownloadIcon, RestoreIcon } from './icons/Icons';
import type { FileItem } from '../types';

interface SelectionHeaderProps {
  selectedCount: number;
  selectedFiles: FileItem[];
  onDelete: () => void;
  onSelectAll: () => void;
  onCancel: () => void;
  isAllSelected: boolean;
  mode: 'default' | 'bin';
  onRestore: () => void;
}

export const SelectionHeader: React.FC<SelectionHeaderProps> = ({
  selectedCount,
  selectedFiles,
  onDelete,
  onSelectAll,
  onCancel,
  isAllSelected,
  mode,
  onRestore,
}) => {
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownload = async () => {
    // Use originalFile for highest quality, not previewUrl
    const downloadableFiles = selectedFiles.filter(f => f.originalFile);
    if (downloadableFiles.length === 0) {
      alert("Original files are not available for the selected items to download.");
      return;
    }

    setIsDownloading(true);
    try {
      const JSZip = (await import('https://esm.sh/jszip@3.10.1')).default;
      const zip = new JSZip();

      // Add original files directly to the zip
      downloadableFiles.forEach((file) => {
        zip.file(file.name, file.originalFile!);
      });

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(zipBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `fanton-drive-export-${Date.now()}.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

    // FIX: Renamed error variable in catch block to avoid reference errors.
    } catch (err) {
      console.error("Failed to create zip file:", err);
      alert("An error occurred while preparing the download.");
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="bg-classic-blue-500/10 dark:bg-classic-blue-500/20 p-4 rounded-lg border-2 border-classic-blue-500 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-4">
          <span className="text-lg font-semibold text-classic-blue-700 dark:text-classic-blue-400">
            {selectedCount} item{selectedCount > 1 ? 's' : ''} selected
          </span>
        </div>
        <div className="flex items-center gap-2 flex-wrap justify-center">
           <button
            onClick={onSelectAll}
            className="font-semibold py-2 px-4 rounded-lg hover:bg-classic-blue-500/20 transition-colors text-classic-blue-700 dark:text-classic-blue-400 focus:outline-none focus:ring-2 focus:ring-classic-blue-500"
          >
            {isAllSelected ? 'Deselect All' : 'Select All'}
          </button>
           
          {mode === 'default' && (
            <button
              onClick={handleDownload}
              disabled={isDownloading}
              className="flex items-center gap-2 bg-classic-blue-600 text-white font-semibold py-2 px-4 rounded-lg shadow-md hover:bg-classic-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-classic-blue-500 focus:ring-offset-2 dark:focus:ring-offset-base-dark disabled:bg-classic-blue-400 dark:disabled:bg-classic-blue-700 disabled:cursor-wait"
            >
              <DownloadIcon />
              {isDownloading ? 'Zipping...' : 'Download'}
            </button>
          )}

          {mode === 'bin' && (
            <button
              onClick={onRestore}
              className="flex items-center gap-2 bg-green-600 text-white font-semibold py-2 px-4 rounded-lg shadow-md hover:bg-green-700 transition-colors focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 dark:focus:ring-offset-base-dark"
            >
              <RestoreIcon />
              Restore
            </button>
          )}

           <button
            onClick={onDelete}
            className="flex items-center gap-2 bg-red-600 text-white font-semibold py-2 px-4 rounded-lg shadow-md hover:bg-red-700 transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 dark:focus:ring-offset-base-dark"
          >
            <TrashIcon />
            {mode === 'bin' ? 'Delete Permanently' : 'Delete'}
          </button>
          <button
            onClick={onCancel}
            className="font-semibold py-2 px-4 rounded-lg bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors text-text-light-primary dark:text-text-dark-primary focus:outline-none focus:ring-2 focus:ring-gray-500"
          >
            Cancel
          </button>
        </div>
      </div>
       <style>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};
