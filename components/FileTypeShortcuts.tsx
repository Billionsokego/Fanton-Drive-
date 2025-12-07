
import React from 'react';
import type { FileTypeFilter } from '../types';

interface Shortcut {
  label: string;
  filter: FileTypeFilter;
  iconClass: string;
}

const shortcuts: Shortcut[] = [
  { label: 'All Files', filter: 'all', iconClass: 'fiv-icon-file' },
  { label: 'Documents', filter: 'documents', iconClass: 'fiv-icon-pdf' },
  { label: 'Images', filter: 'images', iconClass: 'fiv-icon-png' },
  { label: 'Videos', filter: 'videos', iconClass: 'fiv-icon-mp4' },
  { label: 'Archives', filter: 'archives', iconClass: 'fiv-icon-zip' },
];

interface FileTypeShortcutsProps {
  activeFilter: FileTypeFilter;
  onFilterChange: (filter: FileTypeFilter) => void;
}

export const FileTypeShortcuts: React.FC<FileTypeShortcutsProps> = ({ activeFilter, onFilterChange }) => {
  const getActiveShortcutFilter = () => {
    if (['pdf', 'docx', 'doc', 'txt'].includes(activeFilter)) return 'documents';
    if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'].includes(activeFilter)) return 'images';
    if (['mp4', 'mov', 'avi', 'mkv'].includes(activeFilter)) return 'videos';
    if (['zip', 'rar', '7z'].includes(activeFilter)) return 'archives';
    return activeFilter;
  };

  const currentActiveShortcut = getActiveShortcutFilter();

  return (
    <div className="mb-2">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
        {shortcuts.map(({ label, filter, iconClass }) => (
          <button
            key={filter}
            onClick={() => onFilterChange(filter)}
            className={`flex flex-col items-center justify-center p-4 rounded-lg border-2 transition-all duration-200 ${
              currentActiveShortcut === filter
                ? 'bg-classic-blue-500/10 border-classic-blue-500 text-classic-blue-600 dark:text-classic-blue-400'
                : 'bg-white dark:bg-gray-800 border-border-light dark:border-border-dark hover:border-classic-blue-500/50 hover:bg-gray-50 dark:hover:bg-gray-700/50 text-text-light-secondary dark:text-text-dark-secondary'
            }`}
          >
            <span className={`fiv-viv text-3xl mb-2 ${iconClass}`}></span>
            <span className="font-semibold text-sm">{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};