
import React, { useState, useRef, useCallback } from 'react';
import type { FileItem as FileItemType, ViewMode } from '../types';
import { formatBytes, getDaysUntilDeletion } from '../utils/fileUtils';
import { ContextMenu } from './ContextMenu';
import type { MenuItem } from './ContextMenu';

interface FileItemProps {
  file: FileItemType;
  onSelectFile: (file: FileItemType) => void;
  isSelected: boolean;
  onToggleSelect: (fileId: string) => void;
  isBinView?: boolean;
  viewMode: ViewMode;
  onShare: (file: FileItemType) => void;
  onDelete: (fileId: string) => void;
}

export const FileItem: React.FC<FileItemProps> = ({ 
    file, 
    onSelectFile, 
    isSelected, 
    onToggleSelect, 
    isBinView = false, 
    viewMode,
    onShare,
    onDelete
}) => {
  const [contextMenu, setContextMenu] = useState<{ x: number, y: number } | null>(null);
  const itemRef = useRef<HTMLDivElement>(null);

  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY });
  }, []);

  const closeContextMenu = useCallback(() => setContextMenu(null), []);

  const handleCardClick = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).tagName === 'INPUT' || (e.target as HTMLElement).closest('button')) {
      return;
    }
    if (isBinView || viewMode === 'list') {
      onToggleSelect(file.id);
      return;
    }
    onSelectFile(file);
  };
  
  const handleCheckboxClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleSelect(file.id);
  };

  const handleLinkClick = (e: React.MouseEvent) => {
      e.stopPropagation();
      onSelectFile(file);
  }

  const selectedClasses = isSelected
    ? 'border-classic-blue-500 ring-2 ring-classic-blue-500 bg-blue-50 dark:bg-gray-700/50'
    : 'border-border-light dark:border-border-dark';

  const daysLeft = isBinView && file.deletedAt ? getDaysUntilDeletion(file.deletedAt) : 0;
  
  const menuItems: MenuItem[] = [
    { label: "Open", action: () => onSelectFile(file) },
    { label: "Share", action: () => onShare(file), disabled: !navigator.share },
    { label: "Rename", action: () => onSelectFile(file) },
    { label: "Delete", action: () => onDelete(file.id), isDestructive: true },
  ];

  if (viewMode === 'list' && !isBinView) {
      return (
        <div
            ref={itemRef}
            onClick={handleCardClick}
            onContextMenu={handleContextMenu}
            className={`flex items-center px-4 py-2 rounded-lg cursor-pointer transition-colors duration-200 hover:bg-gray-100 dark:hover:bg-gray-800/80 ${isSelected ? 'bg-blue-50 dark:bg-gray-700/50' : ''}`}
            role="listitem"
            aria-selected={isSelected}
        >
            <div className="w-12 flex-shrink-0">
                <input 
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => onToggleSelect(file.id)}
                    className="h-5 w-5 rounded border-gray-300 text-classic-blue-600 focus:ring-classic-blue-500 cursor-pointer"
                    aria-label={`Select ${file.name}`}
                />
            </div>
            <div className="flex-grow flex items-center gap-4 truncate">
                <span className={`fiv-viv fiv-icon-${file.extension}`} aria-hidden="true"></span>
                <button 
                  onClick={handleLinkClick} 
                  className="font-medium text-text-light-primary dark:text-text-dark-primary truncate text-left hover:underline focus:outline-none focus-visible:underline" title={file.name}>
                    {file.name}
                </button>
            </div>
            <div className="w-1/4 text-sm text-text-light-secondary dark:text-text-dark-secondary truncate px-4 hidden lg:block">
                {file.notes || '-'}
            </div>
            <div className="w-24 text-sm text-text-light-secondary dark:text-text-dark-secondary text-right flex-shrink-0 hidden md:block">
                {formatBytes(file.size)}
            </div>
            <div className="w-32 text-sm text-text-light-secondary dark:text-text-dark-secondary text-right flex-shrink-0">
                {file.uploadDate.toLocaleDateString()}
            </div>
            {contextMenu && <ContextMenu items={menuItems} position={contextMenu} onClose={closeContextMenu} />}
        </div>
      )
  }

  return (
    <div
      ref={itemRef}
      onClick={handleCardClick}
      onContextMenu={handleContextMenu}
      className={`group bg-white dark:bg-gray-800 rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer border overflow-hidden flex flex-col hover:-translate-y-1 relative ${selectedClasses}`}
      role="listitem"
      aria-selected={isSelected}
    >
      <div 
        className="absolute top-3 right-3 z-10"
        onClick={handleCheckboxClick}
      >
        <input 
          type="checkbox"
          checked={isSelected}
          onChange={() => {}}
          className="h-5 w-5 rounded border-gray-300 text-classic-blue-600 focus:ring-classic-blue-500 cursor-pointer"
          aria-label={`Select ${file.name}`}
        />
      </div>

      <div className="p-5 flex-grow">
        <div className="flex items-center gap-4 mb-3 pr-8">
          <span className={`fiv-viv fiv-icon-${file.extension}`} aria-hidden="true"></span>
          <h3 className="font-semibold text-text-light-primary dark:text-text-dark-primary truncate flex-1" title={file.name}>
            {file.name}
          </h3>
        </div>
        <p className="text-sm text-text-light-secondary dark:text-text-dark-secondary line-clamp-2 h-10">
          {file.notes || 'No notes for this file.'}
        </p>
      </div>
      <div className="bg-gray-50 dark:bg-gray-800/50 px-5 py-3 border-t border-inherit text-xs text-text-light-secondary dark:text-text-dark-secondary flex justify-between items-center">
        <span>{formatBytes(file.size)}</span>
        {isBinView ? (
          <span className={`font-medium ${daysLeft < 5 ? 'text-red-500' : ''}`}>
            {daysLeft > 0 ? `Deletes in ${daysLeft} day${daysLeft > 1 ? 's' : ''}`: 'Deleting soon'}
          </span>
        ) : (
          <span>{file.uploadDate.toLocaleDateString()}</span>
        )}
      </div>
      {contextMenu && <ContextMenu items={menuItems} position={contextMenu} onClose={closeContextMenu} />}
    </div>
  );
};