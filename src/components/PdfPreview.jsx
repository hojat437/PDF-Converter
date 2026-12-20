import { useState } from 'react';
import PageThumbnail from './PageThumbnail.jsx';

// برای PDFهای خیلی پرصفحه، فقط این تعداد thumbnail در ابتدا mount می‌شوند.
// بدون این سقف، یک PDF چند هزار صفحه‌ای یعنی چند هزار IntersectionObserver
// هم‌زمان روی صفحه — که خودش (جدا از رندر واقعی تصاویر) کند و پرمصرف است.
const INITIAL_VISIBLE_PAGES = 60;
const LOAD_MORE_STEP = 60;

/**
 * @param {{
 *   entry: import('../hooks/usePdfFiles.js').PdfFileEntry,
 *   onTogglePage: (pageNumber: number) => void,
 *   onSelectAll: () => void,
 *   onDeselectAll: () => void,
 * }} props
 */
export default function PdfPreview({ entry, onTogglePage, onSelectAll, onDeselectAll }) {
  const totalPages = entry.numPages ?? 0;
  const selectedCount = entry.selectedPages?.size ?? 0;
  const [visibleCount, setVisibleCount] = useState(
    Math.min(INITIAL_VISIBLE_PAGES, totalPages),
  );

  const visiblePages = Array.from({ length: visibleCount }, (_, i) => i + 1);
  const hasMore = visibleCount < totalPages;

  return (
    <section className="w-full rounded-2xl border border-border bg-background-surface p-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-sm font-medium text-text-primary">
            {entry.name}
          </h3>
          <p className="mt-0.5 font-mono text-xs text-text-secondary">
            {selectedCount} of {totalPages}{' '}
            {totalPages === 1 ? 'page' : 'pages'} selected
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onSelectAll}
            className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-text-secondary transition-colors hover:border-text-muted hover:text-text-primary"
          >
            Select All
          </button>
          <button
            type="button"
            onClick={onDeselectAll}
            className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-text-secondary transition-colors hover:border-text-muted hover:text-text-primary"
          >
            Deselect All
          </button>
        </div>
      </header>

      <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
        {visiblePages.map((pageNumber) => (
          <PageThumbnail
            key={pageNumber}
            pdfDoc={entry.pdfDoc}
            pageNumber={pageNumber}
            selected={entry.selectedPages?.has(pageNumber) ?? false}
            onToggle={() => onTogglePage(pageNumber)}
          />
        ))}
      </div>

      {hasMore && (
        <div className="mt-4 flex justify-center">
          <button
            type="button"
            onClick={() =>
              setVisibleCount((prev) => Math.min(prev + LOAD_MORE_STEP, totalPages))
            }
            className="rounded-lg border border-border px-4 py-2 text-xs font-medium text-text-secondary transition-colors hover:border-text-muted hover:text-text-primary"
          >
            Show {Math.min(LOAD_MORE_STEP, totalPages - visibleCount)} more pages
            <span className="ml-1.5 text-text-muted">
              ({visibleCount} of {totalPages})
            </span>
          </button>
        </div>
      )}
    </section>
  );
}

