import { useCallback, useState } from 'react';
import { readPdfMeta } from '../services/pdfService.js';
import { ACCEPTED_MIME_TYPE, FILE_STATUS } from '../utils/constants.js';

/**
 * @typedef {Object} PdfFileEntry
 * @property {string} id
 * @property {File} file
 * @property {string} name
 * @property {number} size
 * @property {'reading'|'ready'|'error'} status
 * @property {number|null} numPages
 * @property {Set<number>|null} selectedPages
 * @property {string|null} errorMessage
 * @property {import('pdfjs-dist').PDFDocumentProxy|null} pdfDoc
 */

function createEntry(file) {
  return {
    id: crypto.randomUUID(),
    file,
    name: file.name,
    size: file.size,
    status: FILE_STATUS.READING,
    numPages: null,
    selectedPages: null,
    errorMessage: null,
    pdfDoc: null,
  };
}

export function usePdfFiles() {
  /** @type {[PdfFileEntry[], Function]} */
  const [files, setFiles] = useState([]);

  const updateEntry = useCallback((id, patch) => {
    setFiles((prev) =>
      prev.map((entry) => (entry.id === id ? { ...entry, ...patch } : entry)),
    );
  }, []);

  /**
   * متادیتای یک فایل را به‌صورت async می‌خواند و entry مربوطه را به‌روزرسانی می‌کند.
   * @param {PdfFileEntry} entry
   */
  const loadMeta = useCallback(
    async (entry) => {
      try {
        const { numPages, pdfDoc } = await readPdfMeta(entry.file);
        updateEntry(entry.id, {
          status: FILE_STATUS.READY,
          numPages,
          pdfDoc,
          selectedPages: new Set(
            Array.from({ length: numPages }, (_, i) => i + 1),
          ),
        });
      } catch (error) {
        updateEntry(entry.id, {
          status: FILE_STATUS.ERROR,
          errorMessage: error.message || 'Could not read this PDF file.',
        });
      }
    },
    [updateEntry],
  );

  /**
   * فایل‌های جدید (از Drag & Drop یا Browse) را به لیست اضافه می‌کند.
   * فایل‌های غیر-PDF نادیده گرفته می‌شوند؛ فایل‌های تکراری (نام+حجم یکسان) هم فیلتر می‌شوند.
   * @param {FileList|File[]} fileList
   */
  const addFiles = useCallback(
    (fileList) => {
      const incoming = Array.from(fileList).filter(
        (file) =>
          file.type === ACCEPTED_MIME_TYPE ||
          file.name.toLowerCase().endsWith('.pdf'),
      );

      if (incoming.length === 0) return;
      setFiles((prev) => {
        const existingKeys = new Set(
          prev.map((entry) => `${entry.name}:${entry.size}`),
        );
        const newEntries = incoming
          .filter((file) => !existingKeys.has(`${file.name}:${file.size}`))
          .map(createEntry);

        // خواندن متادیتا را برای هر entry جدید به‌صورت جداگانه شروع می‌کنیم
        // (نه Promise.all یک‌جا) تا با تعداد زیاد فایل، ترد UI بلاک نشود.
        newEntries.forEach((entry) => {
          loadMeta(entry);
        });

        return [...prev, ...newEntries];
      });
    },
    [loadMeta],
  );

  /**
   * یک فایل را از لیست حذف می‌کند و منابع pdf.js آن را آزاد می‌کند.
   * @param {string} id
   */
  const removeFile = useCallback((id) => {
    setFiles((prev) => {
      const target = prev.find((entry) => entry.id === id);
      target?.pdfDoc?.destroy();
      return prev.filter((entry) => entry.id !== id);
    });
  }, []);

  /** تمام فایل‌ها را پاک می‌کند و منابع pdf.js را آزاد می‌کند. */
  const clearFiles = useCallback(() => {
    setFiles((prev) => {
      prev.forEach((entry) => entry.pdfDoc?.destroy());
      return [];
    });
  }, []);

  /**
   * انتخاب/عدم‌انتخاب یک صفحه‌ی مشخص از یک فایل را toggle می‌کند.
   * @param {string} fileId
   * @param {number} pageNumber
   */
  const togglePage = useCallback((fileId, pageNumber) => {
    setFiles((prev) =>
      prev.map((entry) => {
        if (entry.id !== fileId || !entry.selectedPages) return entry;
        const nextSelected = new Set(entry.selectedPages);
        if (nextSelected.has(pageNumber)) {
          nextSelected.delete(pageNumber);
        } else {
          nextSelected.add(pageNumber);
        }
        return { ...entry, selectedPages: nextSelected };
      }),
    );
  }, []);

  /**
   * تمام صفحات یک فایل را انتخاب می‌کند.
   * @param {string} fileId
   */
  const selectAllPages = useCallback((fileId) => {
    setFiles((prev) =>
      prev.map((entry) => {
        if (entry.id !== fileId || !entry.numPages) return entry;
        return {
          ...entry,
          selectedPages: new Set(
            Array.from({ length: entry.numPages }, (_, i) => i + 1),
          ),
        };
      }),
    );
  }, []);

  /**
   * انتخاب تمام صفحات یک فایل را پاک می‌کند.
   * @param {string} fileId
   */
  const deselectAllPages = useCallback((fileId) => {
    setFiles((prev) =>
      prev.map((entry) =>
        entry.id === fileId ? { ...entry, selectedPages: new Set() } : entry,
      ),
    );
  }, []);

  return {
    files,
    addFiles,
    removeFile,
    clearFiles,
    togglePage,
    selectAllPages,
    deselectAllPages,
  };
}
