
import type { FileItem, FileFilters, GroupedFiles, SortKey, SortDirection } from '../types';

export const formatBytes = (bytes: number, decimals = 2): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};

export const formatDate = (date: Date): string => {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
};

export const getDaysUntilDeletion = (deleteDate: Date): number => {
    const deletionPeriodDays = 21;
    const deletedAt = new Date(deleteDate).getTime();
    const now = new Date().getTime();
    const daysPassed = (now - deletedAt) / (1000 * 3600 * 24);
    const daysLeft = Math.ceil(deletionPeriodDays - daysPassed);
    return daysLeft > 0 ? daysLeft : 0;
};

const getGroupKey = (date: Date): string => {
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  today.setHours(0, 0, 0, 0);
  yesterday.setHours(0, 0, 0, 0);
  const checkDate = new Date(date);
  checkDate.setHours(0, 0, 0, 0);

  if (checkDate.getTime() === today.getTime()) {
    return 'Today';
  }
  if (checkDate.getTime() === yesterday.getTime()) {
    return 'Yesterday';
  }
  const last7days = new Date();
  last7days.setDate(today.getDate() - 7);
  last7days.setHours(0, 0, 0, 0);

  if (checkDate.getTime() >= last7days.getTime()) {
    return 'Last 7 Days';
  }

  return 'Older';
};

export const filterAndGroupFiles = (
    files: FileItem[], 
    filters: FileFilters,
    sortKey: SortKey,
    sortDirection: SortDirection
): GroupedFiles => {
  const filtered = files.filter(file => {
    // Search term filter
    const searchTermMatch =
      !filters.searchTerm ||
      file.name.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
      file.notes.toLowerCase().includes(filters.searchTerm.toLowerCase()) ||
      file.extension.toLowerCase().includes(filters.searchTerm.toLowerCase());

    // File type filter
    const fileTypeMatch = (() => {
      if (filters.fileTypeFilter === 'all') return true;

      const DOCUMENT_EXTENSIONS = ['pdf', 'docx', 'doc', 'txt'];
      const IMAGE_EXTENSIONS = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'];
      const VIDEO_EXTENSIONS = ['mp4', 'mov', 'avi', 'mkv'];
      const ARCHIVE_EXTENSIONS = ['zip', 'rar', '7z'];

      switch (filters.fileTypeFilter) {
        case 'documents':
          return DOCUMENT_EXTENSIONS.includes(file.extension);
        case 'images':
          return IMAGE_EXTENSIONS.includes(file.extension);
        case 'videos':
          return VIDEO_EXTENSIONS.includes(file.extension);
        case 'archives':
          return ARCHIVE_EXTENSIONS.includes(file.extension);
        default:
          // This handles specific extensions from the dropdown
          return file.extension === filters.fileTypeFilter;
      }
    })();
    
    // Date filter
    let dateMatch = true;
    if (filters.dateFilter !== 'all') {
      const groupKey = getGroupKey(file.uploadDate).replace(/\s/g, '').toLowerCase();
      dateMatch = groupKey === filters.dateFilter;
    }

    return searchTermMatch && fileTypeMatch && dateMatch;
  });

  // Sorting
  const sorted = [...filtered].sort((a, b) => {
    let comparison = 0;
    if (sortKey === 'name') {
      comparison = a.name.localeCompare(b.name);
    } else if (sortKey === 'size') {
      comparison = a.size - b.size;
    } else { // 'uploadDate'
      comparison = new Date(a.uploadDate).getTime() - new Date(b.uploadDate).getTime();
    }
    return sortDirection === 'asc' ? comparison : -comparison;
  });


  const grouped = sorted.reduce((acc, file) => {
    const group = getGroupKey(file.uploadDate);
    if (!acc[group]) {
      acc[group] = [];
    }
    acc[group].push(file);
    return acc;
  }, {} as GroupedFiles);
  
  // If sorting by name or size, the date grouping might not be ideal.
  // We return a single group in this case to show a flat, sorted list.
  if (sortKey === 'name' || sortKey === 'size') {
      if (sorted.length > 0) {
        return { 'All Files': sorted };
      }
      return {};
  }
  
  const orderedGroups: GroupedFiles = {};
  const order = ['Today', 'Yesterday', 'Last 7 Days', 'Older'];
  order.forEach(key => {
    if(grouped[key]) {
      orderedGroups[key] = grouped[key];
    }
  });

  return orderedGroups;
};