
import React, { useRef, useCallback } from 'react';
import { FileItem as FileItemComponent } from './FileItem';
import { useVirtualization } from '../hooks/useVirtualization';
import type { FileItem, GroupedFiles, ViewMode } from '../types';

interface FileListProps {
  groupedFiles: GroupedFiles;
  onSelectFile: (file: FileItem) => void;
  selectedFileIds: Set<string>;
  onToggleSelect: (fileId: string) => void;
  isBinView?: boolean;
  viewMode: ViewMode;
  onShareFile: (file: FileItem) => void;
  onDeleteFile: (fileId: string) => void;
}

const ListHeader: React.FC = () => (
    <div className="hidden md:flex sticky top-0 bg-base-light/80 dark:bg-base-dark/80 backdrop-blur-sm z-10 items-center px-4 py-2 text-xs font-semibold text-text-light-secondary dark:text-text-dark-secondary border-b-2 border-border-light dark:border-border-dark mb-2">
        <div className="w-12"></div>
        <div className="flex-grow pl-4">Name</div>
        <div className="w-1/4">Notes</div>
        <div className="w-24 text-right">Size</div>
        <div className="w-32 text-right">Date</div>
    </div>
);

export const FileList: React.FC<FileListProps> = ({ 
  groupedFiles, 
  onSelectFile, 
  selectedFileIds, 
  onToggleSelect, 
  isBinView = false, 
  viewMode,
  onShareFile,
  onDeleteFile
}) => {
  const groupKeys = Object.keys(groupedFiles);
  const parentRef = useRef<HTMLDivElement>(null);

  if (groupKeys.length === 0) {
    return (
      <div className="text-center py-20">
        <p className="text-text-light-secondary dark:text-text-dark-secondary text-lg">
          {isBinView ? "The recycle bin is empty." : "No files found."}
        </p>
        <p className="text-gray-400 dark:text-gray-500 mt-2">
          {isBinView ? "Deleted files will appear here for 21 days." : "Try uploading a new file or adjusting your filters."}
        </p>
      </div>
    );
  }

  const isListView = viewMode === 'list' && !isBinView;

  // For virtualization
  const allFiles = groupKeys.flatMap(group => [{ isHeader: true, title: group, id: group }, ...groupedFiles[group]]);
  const { virtualItems, totalHeight } = useVirtualization({
    itemCount: allFiles.length,
    parentRef,
    // FIX: useCallback was not defined, it is now imported from react.
    estimateSize: useCallback((index: number) => {
        const item = allFiles[index];
        if ('isHeader' in item) return 76; // Header height
        return isListView ? 52 : 180; // Row vs Card height
    }, [allFiles, isListView]),
  });

  return (
    <div ref={parentRef} className="h-full w-full overflow-y-auto" role="list">
        <div style={{ height: `${totalHeight}px`, position: 'relative' }}>
             {virtualItems.map(virtualItem => {
                const item = allFiles[virtualItem.index];

                if ('isHeader' in item) {
                    return (
                        <div key={item.id} style={{ position: 'absolute', top: 0, left: 0, width: '100%', transform: `translateY(${virtualItem.start}px)` }}>
                             <h2 className="text-2xl font-semibold text-text-light-primary dark:text-text-dark-primary mb-5 pb-3 border-b-2 border-border-light dark:border-border-dark">
                                {item.title}
                             </h2>
                             {isListView && item.title !== "All Files" && <ListHeader />}
                        </div>
                    )
                }
                
                const file = item as FileItem;
                return (
                     <div key={file.id} style={{ position: 'absolute', top: 0, left: 0, width: '100%', transform: `translateY(${virtualItem.start}px)` }}>
                        <FileItemComponent
                            file={file}
                            onSelectFile={onSelectFile}
                            isSelected={selectedFileIds.has(file.id)}
                            onToggleSelect={onToggleSelect}
                            isBinView={isBinView}
                            viewMode={isBinView ? 'grid' : viewMode}
                            onShare={onShareFile}
                            onDelete={onDeleteFile}
                        />
                    </div>
                )
             })}
        </div>
    </div>
  );
};