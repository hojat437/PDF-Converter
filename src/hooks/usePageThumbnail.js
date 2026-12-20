import { useEffect, useRef, useState } from 'react';
import { renderPageThumbnail } from '../services/pdfService.js';

/**
 * Thumbnail یک صفحه‌ی PDF را فقط زمانی رندر می‌کند که واقعاً در viewport دیده شود.
 * این کار همراه با صف همزمانی داخل pdfService، تضمین می‌کند که با فایل‌های
 * چند صد صفحه‌ای هم مرورگر رندر همه‌ی صفحات را هم‌زمان شروع نکند.
 *
 * @param {import('pdfjs-dist').PDFDocumentProxy|null} pdfDoc
 * @param {number} pageNumber
 * @returns {{ containerRef: React.RefObject, status: 'idle'|'loading'|'ready'|'error', src: string|null }}
 */
export function usePageThumbnail(pdfDoc, pageNumber) {
  const containerRef = useRef(null);
  const [state, setState] = useState({ status: 'idle', src: null });

  useEffect(() => {
    const node = containerRef.current;
    if (!pdfDoc || !node) return undefined;

    let cancelled = false;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return;
        observer.disconnect();
        setState({ status: 'loading', src: null });

        renderPageThumbnail(pdfDoc, pageNumber)
          .then((src) => {
            if (!cancelled) setState({ status: 'ready', src });
          })
          .catch(() => {
            if (!cancelled) setState({ status: 'error', src: null });
          });
      },
      { rootMargin: '200px' }, // کمی زودتر از رسیدن به دید شروع به رندر می‌کند تا اسکرول نرم بماند
    );

    observer.observe(node);

    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [pdfDoc, pageNumber]);

  return { containerRef, ...state };
}
