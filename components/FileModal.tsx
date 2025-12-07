
import React, { useState, useEffect, useRef, useCallback } from 'react';
import type { FileItem } from '../types';
import { CloseIcon, DownloadIcon, ShareIcon } from './icons/Icons';
import { formatBytes, formatDate } from '../utils/fileUtils';

declare global {
  interface Window {
    docx: any;
  }
}

interface FileModalProps {
  file: FileItem;
  onClose: () => void;
  onUpdate: (file: FileItem) => void;
  onShare: (file: FileItem) => void;
}

const Preview: React.FC<{ file: FileItem }> = React.memo(({ file }) => {
    const docxContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (file.extension === 'docx' && file.previewUrl && docxContainerRef.current && window.docx) {
            const container = docxContainerRef.current;
            container.innerHTML = '<p class="p-4 text-text-light-secondary dark:text-text-dark-secondary">Loading preview...</p>';
            
            const fileToRender = file.originalFile || file.previewUrl;

            window.docx.renderAsync(fileToRender, container)
                .catch((error: any) => {
                    console.error("Error rendering docx:", error);
                    container.innerHTML = '<p class="p-4 text-red-500">Failed to load preview.</p>';
                });

            return () => {
                if (container) {
                    container.innerHTML = '';
                }
            };
        }
    }, [file]);

    if (file.previewUrl) {
        if (file.type.startsWith('image/')) {
            return <img src={file.previewUrl} alt={file.name} className="max-h-full max-w-full object-contain" />;
        }
        if (file.type === 'application/pdf') {
            return <iframe src={file.previewUrl} title={file.name} className="w-full h-full border-0" />;
        }
        if (file.extension === 'docx') {
            return <div ref={docxContainerRef} className="w-full h-full bg-white overflow-auto" />;
        }
    }
    
    const fileTypeDescription: { [key: string]: string } = {
        doc: 'Legacy Word Document',
        docx: 'Word Document',
        zip: 'Compressed Archive',
        mp4: 'Video File',
    };

    return (
        <div className="flex flex-col items-center justify-center h-full text-text-light-secondary dark:text-text-dark-secondary p-8 text-center">
            <span className={`fiv-viv fiv-icon-${file.extension} text-8xl w-24 h-24`} aria-hidden="true"></span>
            <p className="mt-4 text-lg font-semibold break-all" title={file.name}>{file.name}</p>
            {fileTypeDescription[file.extension] && <p className="mt-1 text-sm">{fileTypeDescription[file.extension]}</p>}
            <p className="mt-4 text-base">No preview available for this file type.</p>
        </div>
    );
});

export const FileModal: React.FC<FileModalProps> = ({ file, onClose, onUpdate, onShare }) => {
  const [notes, setNotes] = useState(file.notes);
  const [name, setName] = useState(file.name);
  const modalRef = useRef<HTMLDivElement>(null);

  const hasUnsavedChanges = name !== file.name || notes !== file.notes;

  const handleAttemptClose = useCallback(() => {
    if (hasUnsavedChanges) {
      if (window.confirm('You have unsaved changes. Are you sure you want to discard them?')) {
        onClose();
      }
    } else {
      onClose();
    }
  }, [hasUnsavedChanges, onClose]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleAttemptClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleAttemptClose]);

  const handleSave = () => {
    onUpdate({ ...file, notes, name });
    onClose();
  };

  const handleDownload = () => {
    const downloadFile = file.originalFile;
    if (!downloadFile) {
        alert("Original file is not available for download.");
        return;
    };

    const url = URL.createObjectURL(downloadFile);
    const link = document.createElement('a');
    link.href = url;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      onClick={(e) => { if (e.target === e.currentTarget) handleAttemptClose(); }}
      className="fixed inset-0 bg-black bg-opacity-60 dark:bg-opacity-80 flex items-center justify-center p-4 z-50 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="file-modal-title"
    >
      <div ref={modalRef} className="bg-base-light dark:bg-base-dark rounded-2xl shadow-2xl w-full max-w-6xl h-[90vh] flex flex-col md:flex-row overflow-hidden border border-border-light dark:border-border-dark">
        <div className="w-full md:w-2/3 bg-gray-200 dark:bg-gray-900 flex items-center justify-center p-4" aria-label="File preview">
           <Preview file={file} />
        </div>

        <div className="w-full md:w-1/3 flex flex-col p-8 overflow-y-auto" aria-labelledby="file-details-panel">
          <div className="flex justify-end items-start mb-6">
              <button
                onClick={handleAttemptClose}
                className="text-text-light-secondary hover:text-text-light-primary dark:text-text-dark-secondary dark:hover:text-text-dark-primary transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-classic-blue-500 rounded-md"
                aria-label="Close file details"
              >
              <CloseIcon />
            </button>
          </div>

          <div className="flex items-center gap-4 mb-5">
              <span className={`fiv-viv fiv-icon-${file.extension}`} aria-hidden="true"></span>
              <label htmlFor="fileNameInput" className="sr-only">File Name</label>
              <input 
                id="fileNameInput"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="text-2xl font-bold text-text-light-primary dark:text-text-dark-primary bg-transparent border-b-2 border-transparent focus:border-classic-blue-500 outline-none w-full transition-colors duration-200"
              />
          </div>

          <div className="text-sm text-text-light-secondary dark:text-text-dark-secondary space-y-2 mb-8">
            <p><strong className="font-medium text-text-light-primary dark:text-text-dark-primary">Size:</strong> {formatBytes(file.size)}</p>
            <p><strong className="font-medium text-text-light-primary dark:text-text-dark-primary">Uploaded:</strong> {formatDate(file.uploadDate)}</p>
          </div>

          <div className="flex-grow flex flex-col">
            <label htmlFor="notes" className="text-lg font-semibold text-text-light-primary dark:text-text-dark-primary mb-3">
              Notes
            </label>
            <textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add a note..."
              className="w-full flex-grow p-3 bg-white border-2 border-border-light rounded-lg resize-none focus:ring-2 focus:ring-classic-blue-500 focus:border-classic-blue-500 transition duration-200 dark:bg-gray-800 dark:border-border-dark dark:text-text-dark-primary dark:placeholder-text-dark-secondary"
            />
          </div>
            
           <div className="mt-8 flex gap-4">
             <button 
               onClick={handleSave}
               className="flex-1 bg-classic-blue-600 text-white font-semibold py-2.5 px-5 rounded-lg shadow-md hover:bg-classic-blue-700 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-classic-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-base-dark"
             >
              Save & Close
            </button>
             <button
                onClick={() => onShare(file)}
                disabled={!navigator.share}
                className="flex items-center justify-center gap-2 bg-gray-600 text-white font-semibold p-2.5 rounded-lg shadow-md hover:bg-gray-700 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-base-dark disabled:bg-gray-400 disabled:cursor-not-allowed dark:disabled:bg-gray-600"
                title={!navigator.share ? "Sharing not supported by your browser" : "Share file"}
                aria-label="Share file"
            >
              <ShareIcon />
            </button>
            <button
                onClick={handleDownload}
                disabled={!file.originalFile}
                className="flex items-center justify-center gap-2 bg-gray-600 text-white font-semibold p-2.5 rounded-lg shadow-md hover:bg-gray-700 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-base-dark disabled:bg-gray-400 disabled:cursor-not-allowed dark:disabled:bg-gray-600"
                title={!file.originalFile ? "Original file not available" : "Download file"}
                aria-label="Download file"
            >
              <DownloadIcon />
            </button>
           </div>
        </div>
      </div>
       <style>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fade-in {
          animation: fade-in 0.2s ease-out forwards;
        }
      `}</style>
    </div>
  );
};