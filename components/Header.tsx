
import React, { useState, useRef, useEffect } from 'react';
import { UploadIcon, SearchIcon, FilterIcon, CalendarIcon, SunIcon, MoonIcon, TrashIcon, MenuIcon, GridIcon, ListIcon, CloseIcon } from './icons/Icons';
import { SortControls } from './SortControls';
import { FileTypeShortcuts } from './FileTypeShortcuts';
import type { DateFilter, FileTypeFilter, SortKey, SortDirection, ViewMode } from '../types';

interface HeaderProps {
  searchTerm: string;
  onSearchChange: (term: string) => void;
  fileTypeFilter: FileTypeFilter;
  onFileTypeChange: (type: FileTypeFilter) => void;
  dateFilter: DateFilter;
  onDateChange: (date: DateFilter) => void;
  onUploadClick: () => void;
  availableFileTypes: string[];
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  onGoToBin: () => void;
  sortKey: SortKey;
  sortDirection: SortDirection;
  onSortKeyChange: (key: SortKey) => void;
  onSortDirectionChange: () => void;
  viewMode: ViewMode;
  toggleViewMode: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  searchTerm,
  onSearchChange,
  fileTypeFilter,
  onFileTypeChange,
  dateFilter,
  onDateChange,
  onUploadClick,
  availableFileTypes,
  theme,
  toggleTheme,
  onGoToBin,
  sortKey,
  sortDirection,
  onSortKeyChange,
  onSortDirectionChange,
  viewMode,
  toggleViewMode,
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div role="toolbar" aria-label="File controls">
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <div className="flex items-center gap-4">
            <h1 className="text-4xl font-bold text-text-light-primary dark:text-text-dark-primary">Fanton Drive</h1>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={onUploadClick}
            className="flex items-center gap-2 bg-classic-blue-600 text-white font-semibold py-2.5 px-5 rounded-lg shadow-md hover:bg-classic-blue-700 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-classic-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-base-dark w-full md:w-auto"
            aria-label="Upload a new file"
          >
            <UploadIcon />
            Upload File
          </button>
           <div className="relative" ref={menuRef}>
            <button
              onClick={() => setIsMenuOpen(prev => !prev)}
              className="text-text-light-secondary dark:text-text-dark-secondary hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full p-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-classic-blue-500"
              aria-label="Open menu"
              aria-haspopup="true"
              aria-expanded={isMenuOpen}
            >
              <MenuIcon />
            </button>
            {isMenuOpen && (
              <div role="menu" className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-md shadow-lg py-1 z-20 border border-border-light dark:border-border-dark">
                <button 
                  role="menuitem"
                  onClick={() => { toggleViewMode(); setIsMenuOpen(false); }} 
                  className="w-full text-left px-4 py-2 text-sm text-text-light-primary dark:text-text-dark-primary hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-3 transition-colors focus:outline-none focus-visible:bg-gray-100 dark:focus-visible:bg-gray-700"
                >
                  {viewMode === 'grid' ? <ListIcon /> : <GridIcon />}
                  <span>{viewMode === 'grid' ? 'List View' : 'Grid View'}</span>
                </button>
                <button 
                  role="menuitem"
                  onClick={() => { toggleTheme(); setIsMenuOpen(false); }} 
                  className="w-full text-left px-4 py-2 text-sm text-text-light-primary dark:text-text-dark-primary hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-3 transition-colors focus:outline-none focus-visible:bg-gray-100 dark:focus-visible:bg-gray-700"
                >
                  {theme === 'light' ? <MoonIcon /> : <SunIcon />}
                  <span>Toggle Theme</span>
                </button>
                <button 
                  role="menuitem"
                  onClick={() => { onGoToBin(); setIsMenuOpen(false); }} 
                  className="w-full text-left px-4 py-2 text-sm text-text-light-primary dark:text-text-dark-primary hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-3 transition-colors focus:outline-none focus-visible:bg-gray-100 dark:focus-visible:bg-gray-700"
                >
                  <TrashIcon />
                  <span>Recycle Bin</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      
      <FileTypeShortcuts 
        activeFilter={fileTypeFilter}
        onFilterChange={onFileTypeChange}
      />

      <div className="mt-6 pt-6 border-t border-border-light dark:border-border-dark">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative md:col-span-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none" aria-hidden="true">
              <SearchIcon />
            </div>
            <input
              type="text"
              placeholder="Search files..."
              aria-label="Search files by name, notes, or extension"
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-10 pr-10 py-2 bg-white dark:bg-gray-800 border-2 border-border-light dark:border-border-dark rounded-lg focus:ring-classic-blue-500 focus:border-classic-blue-500 transition duration-200 text-text-light-primary dark:text-text-dark-primary placeholder-text-light-secondary dark:placeholder-text-dark-secondary"
            />
            {searchTerm && (
                <button
                    onClick={() => onSearchChange('')}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-text-light-secondary hover:text-text-light-primary dark:text-text-dark-secondary dark:hover:text-text-dark-primary"
                    aria-label="Clear search"
                >
                    <CloseIcon />
                </button>
            )}
          </div>
          
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none" aria-hidden="true">
              <FilterIcon />
            </div>
            <select
              aria-label="Filter by file type"
              value={fileTypeFilter}
              onChange={(e) => onFileTypeChange(e.target.value)}
              className="w-full appearance-none pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border-2 border-border-light dark:border-border-dark rounded-lg focus:ring-classic-blue-500 focus:border-classic-blue-500 transition duration-200 text-text-light-primary dark:text-text-dark-primary"
            >
              {availableFileTypes.map(type => (
                <option key={type} value={type}>
                  {type === 'all' ? 'All File Types' : `*.${type}`}
                </option>
              ))}
            </select>
          </div>

          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none" aria-hidden="true">
              <CalendarIcon />
            </div>
            <select
              aria-label="Filter by upload date"
              value={dateFilter}
              onChange={(e) => onDateChange(e.target.value as DateFilter)}
              className="w-full appearance-none pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border-2 border-border-light dark:border-border-dark rounded-lg focus:ring-classic-blue-500 focus:border-classic-blue-500 transition duration-200 text-text-light-primary dark:text-text-dark-primary"
            >
              <option value="all">All Time</option>
              <option value="today">Today</option>
              <option value="yesterday">Yesterday</option>
              <option value="last7days">Last 7 Days</option>
            </select>
          </div>
        </div>
        <SortControls 
          sortKey={sortKey}
          sortDirection={sortDirection}
          onSortKeyChange={onSortKeyChange}
          onSortDirectionChange={onSortDirectionChange}
        />
      </div>
    </div>
  );
};