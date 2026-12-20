import { Check } from 'lucide-react';
import { usePageThumbnail } from '../hooks/usePageThumbnail.js';

/**
 * @param {{
 *   pdfDoc: import('pdfjs-dist').PDFDocumentProxy,
 *   pageNumber: number,
 *   selected: boolean,
 *   onToggle: () => void,
 * }} props
 */
export default function PageThumbnail({ pdfDoc, pageNumber, selected, onToggle }) {
  const { containerRef, status, src } = usePageThumbnail(pdfDoc, pageNumber);

  return (
    <button
      ref={containerRef}
      type="button"
      onClick={onToggle}
      aria-pressed={selected}
      aria-label={`Page ${pageNumber}, ${selected ? 'selected' : 'not selected'}`}
      className={`group flex flex-col overflow-hidden rounded-lg border bg-background-elevated text-left transition-colors duration-150 ${
        selected
          ? 'border-accent'
          : 'border-border hover:border-text-muted'
      }`}
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-background-surface">
        {status === 'ready' && src && (
          <img
            src={src}
            alt={`Page ${pageNumber} preview`}
            className="h-full w-full object-contain"
            draggable={false}
          />
        )}

        {status !== 'ready' && (
          <div className="absolute inset-0 flex items-center justify-center">
            {status === 'error' ? (
              <span className="px-2 text-center text-[0.6875rem] text-danger">
                Preview failed
              </span>
            ) : (
              <div className="h-3 w-3 animate-pulse rounded-full bg-border" />
            )}
          </div>
        )}

        {/* لایه‌ی تیره‌ی ظریف روی صفحات انتخاب‌نشده تا تمرکز بصری روی انتخاب‌شده‌ها بیشتر باشد */}
        {!selected && status === 'ready' && (
          <div className="absolute inset-0 bg-background/35 transition-opacity duration-150 group-hover:bg-background/10" />
        )}

        <span
          className={`absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-md border transition-colors duration-150 ${
            selected
              ? 'border-accent bg-accent text-background'
              : 'border-border/80 bg-background-surface/90 text-transparent'
          }`}
        >
          <Check className="h-3.5 w-3.5" strokeWidth={3} />
        </span>
      </div>

      <span className="border-t border-border py-1.5 text-center font-mono text-[0.6875rem] text-text-secondary">
        Page {String(pageNumber).padStart(2, '0')}
      </span>
    </button>
  );
}
