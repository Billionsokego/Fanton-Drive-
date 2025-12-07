
import React from 'react';
import { ArrowUpIcon, ArrowDownIcon } from './icons/Icons';
import type { SortKey, SortDirection } from '../types';

interface SortControlsProps {
  sortKey: SortKey;
  sortDirection: SortDirection;
  onSortKeyChange: (key: SortKey) => void;
  onSortDirectionChange: () => void;
}

export const SortControls: React.FC<SortControlsProps> = ({
  sortKey,
  sortDirection,
  onSortKeyChange,
  onSortDirectionChange,
}) => {
  return (
    <div className="mt-4 pt-4 border-t border-border-light dark:border-border-dark flex items-center justify-end gap-4">
      <div className="text-sm font-medium text-text-light-secondary dark:text-text-dark-secondary">
        Sort by:
      </div>
      <div className="flex items-center gap-2">
        <select
          value={sortKey}
          onChange={(e) => onSortKeyChange(e.target.value as SortKey)}
          className="appearance-none pl-3 pr-8 py-1.5 bg-white dark:bg-gray-800 border-2 border-border-light dark:border-border-dark rounded-md focus:ring-classic-blue-500 focus:border-classic-blue-500 transition duration-200 text-sm text-text-light-primary dark:text-text-dark-primary"
        >
          <option value="uploadDate">Date</option>
          <option value="name">Name</option>
          <option value="size">Size</option>
        </select>
        <button
          onClick={onSortDirectionChange}
          className="p-1.5 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors text-text-light-secondary dark:text-text-dark-secondary focus:outline-none focus:ring-2 focus:ring-classic-blue-500"
          aria-label={`Sort in ${sortDirection === 'asc' ? 'descending' : 'ascending'} order`}
        >
          {sortDirection === 'asc' ? <ArrowUpIcon /> : <ArrowDownIcon />}
        </button>
      </div>
    </div>
  );
};