import { useCallback, useRef, useState } from 'react';
import { UploadCloud } from 'lucide-react';
import { ACCEPTED_EXTENSION } from '../utils/constants.js';

/**
 * @param {{ onFilesSelected: (files: FileList|File[]) => void, hasFiles: boolean }} props
 */
export default function DropZone({ onFilesSelected, hasFiles, mode = 'pdf' }) {
  const [isDragging, setIsDragging] = useState(false);
  const dragCounter = useRef(0);
  const inputRef = useRef(null);

  const handleDragEnter = useCallback((event) => {
    event.preventDefault();
    dragCounter.current += 1;
    setIsDragging(true);
  }, []);

  const handleDragOver = useCallback((event) => {
    // پیش‌فرض مرورگر برای drop کردن فایل، باز کردنش در پنجره است — باید جلوگیری شود
    event.preventDefault();
  }, []);

  const handleDragLeave = useCallback((event) => {
    event.preventDefault();
    dragCounter.current -= 1;
    if (dragCounter.current <= 0) {
      dragCounter.current = 0;
      setIsDragging(false);
    }
  }, []);

  const handleDrop = useCallback(
    (event) => {
      event.preventDefault();
      dragCounter.current = 0;
      setIsDragging(false);
      if (event.dataTransfer.files?.length) {
        onFilesSelected(event.dataTransfer.files);
      }
    },
    [onFilesSelected],
  );

  const handleBrowseClick = useCallback(() => {
    inputRef.current?.click();
  }, []);

  const handleInputChange = useCallback(
    (event) => {
      if (event.target.files?.length) {
        onFilesSelected(event.target.files);
      }
      // ریست می‌کنیم تا انتخاب دوباره‌ی همان فایل هم رویداد change را فعال کند
      event.target.value = '';
    },
    [onFilesSelected],
  );

  return (
    <div
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={handleBrowseClick}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') handleBrowseClick();
      }}
      className={`group flex w-full cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-10 text-center transition-colors duration-200 ${
        hasFiles ? 'py-8' : 'py-16'
      } ${
        isDragging
          ? 'border-accent bg-accent-soft'
          : 'border-border bg-background-surface hover:border-border-subtle hover:bg-background-elevated'
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={mode === 'images' ? 'image/png,image/jpeg,image/webp' : `${ACCEPTED_EXTENSION},application/pdf`}
        multiple
        className="hidden"
        onChange={handleInputChange}
      />

      <div
        className={`flex h-14 w-14 items-center justify-center rounded-full transition-colors duration-200 ${
          isDragging ? 'bg-accent text-background' : 'bg-accent-soft text-accent'
        }`}
      >
        <UploadCloud className="h-6 w-6" strokeWidth={2} />
      </div>

      <p className="mt-5 text-base font-medium text-text-primary">
        {isDragging ? 'Release to add your files' : mode === 'images' ? 'Drop your images here' : 'Drop your PDF here'}
      </p>
      <p className="mt-1.5 text-sm text-text-secondary">
        or{' '}
        <span className="font-medium text-accent group-hover:text-accent-hover">
          Browse Files
        </span>
      </p>
      <p className="mt-4 text-xs text-text-muted">
        {mode === 'images' ? 'Supports PNG, JPG, and WEBP images' : 'Supports multiple PDF files at once'}
      </p>
    </div>
  );
}
