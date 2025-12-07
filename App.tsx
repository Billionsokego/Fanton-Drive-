
import React, { useState, useMemo, useRef, useCallback } from 'react';
import { Header } from './components/Header';
import { FileList } from './components/FileList';
import { FileModal } from './components/FileModal';
import { UploadProgress } from './components/UploadProgress';
import { SelectionHeader } from './components/SelectionHeader';
import { BinHeader } from './components/BinHeader';
import { useTheme } from './hooks/useTheme';
import type { FileItem, DateFilter, FileTypeFilter, SortKey, SortDirection, ViewMode } from './types';
import { filterAndGroupFiles, getDaysUntilDeletion } from './utils/fileUtils';
import { MOCK_FILES } from './mockdata';

const App: React.FC = () => {
  const [files, setFiles] = useState<FileItem[]>(MOCK_FILES);
  const [searchTerm, setSearchTerm] = useState('');
  const [fileTypeFilter, setFileTypeFilter] = useState<FileTypeFilter>('all');
  const [dateFilter, setDateFilter] = useState<DateFilter>('all');
  const [selectedFile, setSelectedFile] = useState<FileItem | null>(null);
  const [theme, toggleTheme] = useTheme();
  const [uploadProgress, setUploadProgress] = useState<{ progress: number; fileName: string } | null>(null);
  const [selectedFileIds, setSelectedFileIds] = useState<Set<string>>(new Set());
  const [isBinVisible, setIsBinVisible] = useState(false);
  const [sortKey, setSortKey] = useState<SortKey>('uploadDate');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeFiles = useMemo(() => files.filter(f => !f.deletedAt), [files]);
  const binFiles = useMemo(() => files.filter(f => f.deletedAt && getDaysUntilDeletion(f.deletedAt) > 0).sort((a,b) => new Date(b.deletedAt!).getTime() - new Date(a.deletedAt!).getTime()), [files]);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFiles = event.target.files;
    if (uploadedFiles && uploadedFiles.length > 0) {
      const file = uploadedFiles[0];
      const extension = file.name.split('.').pop()?.toLowerCase() || '';
      const canPreview = file.type.startsWith('image/') || file.type === 'application/pdf' || extension === 'docx';

      const newFileBase: Omit<FileItem, 'previewUrl'> = {
        id: Date.now().toString(),
        name: file.name,
        size: file.size,
        type: file.type,
        extension: extension,
        uploadDate: new Date(),
        notes: '',
        deletedAt: null,
        originalFile: file, // Store the original file object
      };

      if (canPreview) {
          const reader = new FileReader();
          reader.onprogress = (e) => {
              if (e.lengthComputable) {
                  const progress = Math.round((e.loaded / e.total) * 100);
                  setUploadProgress({ progress, fileName: file.name });
              }
          };
          reader.onload = (e) => {
              const newFile: FileItem = {
                  ...newFileBase,
                  previewUrl: e.target?.result as string,
              };
              setFiles(prevFiles => [newFile, ...prevFiles]);
          };
          reader.onloadend = () => {
              setTimeout(() => setUploadProgress(null), 500);
          };
          setUploadProgress({ progress: 0, fileName: file.name });
          reader.readAsDataURL(file);
      } else {
        const newFile: FileItem = {
          ...newFileBase,
          previewUrl: null,
        };
        setFiles(prevFiles => [newFile, ...prevFiles]);
      }
    }
    if(event.target) {
        event.target.value = '';
    }
  };

  const handleSelectFile = (file: FileItem) => {
    if (isBinVisible) return;
    setSelectedFile(file);
  };

  const handleCloseModal = () => {
    setSelectedFile(null);
  };

  const handleUpdateFile = useCallback((updatedFile: FileItem) => {
    setFiles(prevFiles =>
      prevFiles.map(file => (file.id === updatedFile.id ? updatedFile : file))
    );
  }, []);

  const uniqueFileTypes = useMemo(() => {
    const types = new Set(activeFiles.map(file => file.extension));
    return ['all', ...Array.from(types)];
  }, [activeFiles]);
  
  const groupedFiles = useMemo(() => {
    return filterAndGroupFiles(activeFiles, { searchTerm, fileTypeFilter, dateFilter }, sortKey, sortDirection);
  }, [activeFiles, searchTerm, fileTypeFilter, dateFilter, sortKey, sortDirection]);
  
  const groupedBinFiles = useMemo(() => ({ "Recycle Bin": binFiles }), [binFiles]);

  const selectedActiveFiles = useMemo(() => 
    activeFiles.filter(file => selectedFileIds.has(file.id)), 
    [activeFiles, selectedFileIds]
  );
  
  const selectedBinFiles = useMemo(() => 
    binFiles.filter(file => selectedFileIds.has(file.id)),
    [binFiles, selectedFileIds]
  );

  const visibleFileIds = useMemo(() => {
    const currentFiles = isBinVisible ? binFiles : Object.values(groupedFiles).flat();
    return currentFiles.map((file: FileItem) => file.id);
  },[groupedFiles, binFiles, isBinVisible]);

  const isAllVisibleSelected = useMemo(() => 
    visibleFileIds.length > 0 && visibleFileIds.every(id => selectedFileIds.has(id)),
  [visibleFileIds, selectedFileIds]);

  const handleToggleSelect = useCallback((fileId: string) => {
    setSelectedFileIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(fileId)) {
        newSet.delete(fileId);
      } else {
        newSet.add(fileId);
      }
      return newSet;
    });
  }, []);
  
  const handleSelectAll = useCallback(() => {
    if (isAllVisibleSelected) {
      setSelectedFileIds(new Set());
    } else {
      setSelectedFileIds(new Set(visibleFileIds));
    }
  }, [isAllVisibleSelected, visibleFileIds]);

  const handleCancelSelection = () => {
    setSelectedFileIds(new Set());
  };

  const handleSoftDelete = useCallback((fileId: string) => {
    const now = new Date();
    setFiles(currentFiles =>
      currentFiles.map(file =>
        file.id === fileId ? { ...file, deletedAt: now } : file
      )
    );
  }, []);

  const handleSoftDeleteSelected = () => {
    const now = new Date();
    setFiles(currentFiles =>
      currentFiles.map(file =>
        selectedFileIds.has(file.id) ? { ...file, deletedAt: now } : file
      )
    );
    setSelectedFileIds(new Set());
  };

  const handleRestoreSelected = () => {
    setFiles(currentFiles =>
        currentFiles.map(file =>
            selectedFileIds.has(file.id) ? { ...file, deletedAt: null } : file
        )
    );
    setSelectedFileIds(new Set());
  };
  
  const handleDeletePermanentlySelected = () => {
    const confirmationMessage = `You are about to permanently delete ${selectedFileIds.size} file(s).\n\nThis action is IRREVERSIBLE.\n\nAre you sure you want to proceed?`;
    if (window.confirm(confirmationMessage)) {
        setFiles(prevFiles => prevFiles.filter(file => !selectedFileIds.has(file.id)));
        setSelectedFileIds(new Set());
    }
  };
  
  const handleEmptyBin = () => {
    const confirmationMessage = `You are about to permanently delete all ${binFiles.length} files from the recycle bin.\n\nThis action is IRREVERSIBLE.\n\nAre you sure you want to proceed?`;
    if (window.confirm(confirmationMessage)) {
      const binFileIds = new Set(binFiles.map(f => f.id));
      setFiles(prevFiles => prevFiles.filter(file => !binFileIds.has(file.id)));
      setSelectedFileIds(new Set());
    }
  };

  const handleShareFile = useCallback(async (file: FileItem) => {
    if (!navigator.share) {
      alert("Your browser does not support the Web Share API.");
      return;
    }

    const shareData: ShareData = {
      title: 'Share File',
      text: `${file.name}\n${file.notes}`,
    };

    let canShareFile = false;
    if (file.originalFile) {
        if (navigator.canShare && navigator.canShare({ files: [file.originalFile] })) {
            shareData.files = [file.originalFile];
            canShareFile = true;
        }
    }
    
    // Fallback for files without an originalFile or if the file type isn't shareable
    if (!canShareFile && file.previewUrl) {
      try {
        const response = await fetch(file.previewUrl);
        const blob = await response.blob();
        const sharedFile = new File([blob], file.name, { type: file.type });
        if (navigator.canShare && navigator.canShare({ files: [sharedFile] })) {
            shareData.files = [sharedFile];
        }
      } catch (error) {
          console.error("Error creating file from preview URL for sharing:", error);
      }
    }

    try {
      await navigator.share(shareData);
    } catch (error) {
      console.error('Error sharing:', error);
    }
  }, []);

  const inSelectionMode = selectedFileIds.size > 0;
  
  const resetFilters = () => {
    setSearchTerm('');
    setFileTypeFilter('all');
    setDateFilter('all');
  };

  const toggleBinView = () => {
    setIsBinVisible(!isBinVisible);
    setSelectedFileIds(new Set());
    if(!isBinVisible) {
      resetFilters();
    }
  };
  
  const handleSortDirectionChange = useCallback(() => {
    setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
  }, []);

  const toggleViewMode = useCallback(() => {
    setViewMode(prev => prev === 'grid' ? 'list' : 'grid');
  }, []);

  return (
    <div className="h-screen flex flex-col font-sans" role="application">
      <header className="flex-shrink-0 bg-base-light dark:bg-base-dark border-b border-border-light dark:border-border-dark z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          {inSelectionMode ? (
            <SelectionHeader 
              selectedCount={selectedFileIds.size}
              selectedFiles={isBinVisible ? selectedBinFiles : selectedActiveFiles}
              onCancel={handleCancelSelection}
              onDelete={isBinVisible ? handleDeletePermanentlySelected : handleSoftDeleteSelected}
              onRestore={handleRestoreSelected}
              onSelectAll={handleSelectAll}
              isAllSelected={isAllVisibleSelected}
              mode={isBinVisible ? 'bin' : 'default'}
            />
          ) : isBinVisible ? (
             <BinHeader 
               onBackToFiles={toggleBinView}
               onEmptyBin={handleEmptyBin}
               binFileCount={binFiles.length}
             />
          ) : (
            <Header
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
              fileTypeFilter={fileTypeFilter}
              onFileTypeChange={setFileTypeFilter}
              dateFilter={dateFilter}
              onDateChange={setDateFilter}
              onUploadClick={handleUploadClick}
              availableFileTypes={uniqueFileTypes}
              theme={theme}
              toggleTheme={toggleTheme}
              onGoToBin={toggleBinView}
              sortKey={sortKey}
              sortDirection={sortDirection}
              onSortKeyChange={setSortKey}
              onSortDirectionChange={handleSortDirectionChange}
              viewMode={viewMode}
              toggleViewMode={toggleViewMode}
            />
          )}
        </div>
      </header>

      <main className="flex-grow overflow-y-auto" role="main">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 h-full">
          <FileList 
            groupedFiles={isBinVisible ? groupedBinFiles : groupedFiles} 
            onSelectFile={handleSelectFile}
            selectedFileIds={selectedFileIds}
            onToggleSelect={handleToggleSelect}
            isBinView={isBinVisible}
            viewMode={viewMode}
            onShareFile={handleShareFile}
            onDeleteFile={handleSoftDelete}
          />
        </div>
      </main>

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        aria-hidden="true"
      />
      
      {selectedFile && (
        <FileModal
          file={selectedFile}
          onClose={handleCloseModal}
          onUpdate={handleUpdateFile}
          onShare={handleShareFile}
        />
      )}
      {uploadProgress && (
        <UploadProgress 
          progress={uploadProgress.progress} 
          fileName={uploadProgress.fileName} 
        />
      )}
    </div>
  );
};

export default App;