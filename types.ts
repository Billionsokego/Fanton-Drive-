
export interface FileItem {
  id: string;
  name: string;
  size: number;
  type: string;
  extension: string;
  uploadDate: Date;
  notes: string;
  previewUrl: string | null;
  deletedAt?: Date | null;
  originalFile?: File;
}

export type DateFilter = 'all' | 'today' | 'yesterday' | 'last7days' | 'older';
export type FileTypeFilter = string;
export type SortKey = 'name' | 'size' | 'uploadDate';
export type SortDirection = 'asc' | 'desc';
export type ViewMode = 'grid' | 'list';


export interface FileFilters {
  searchTerm: string;
  fileTypeFilter: FileTypeFilter;
  dateFilter: DateFilter;
}

export type GroupedFiles = {
  [key: string]: FileItem[];
};