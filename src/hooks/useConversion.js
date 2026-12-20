import { useCallback, useRef, useState } from 'react';
import JSZip from 'jszip';
import { renderPageToCanvas } from '../services/pdfService.js';
import { canvasToBlob, resolveQuality } from '../services/imageService.js';
import {
  pickOutputFolder,
  pickSaveZipPath,
  writeBinaryFile,
  resolveUniqueFolderNames,
  buildPagePath,
} from '../services/fileService.js';
import { CONVERSION_STATUS, OUTPUT_MODES } from '../utils/constants.js';

const INITIAL_STATE = {
  status: CONVERSION_STATUS.IDLE,
  completedPages: 0,
  totalPages: 0,
  currentFileName: null,
  currentPageNumber: null,
  outputPath: null, // پوشه (حالت separate) یا مسیر فایل zip (حالت zip)
  outputMode: null,
  result: null, // { totalConverted, totalPages, errors, fileBreakdown }
  errorMessage: null,
};

export function useConversion() {
  const [state, setState] = useState(INITIAL_STATE);
  // useState به‌تنهایی برای جلوگیری از شروع هم‌زمان دو Conversion کافی نیست
  // (به‌خاطر ماهیت async بودن setState)؛ یک ref همگام این تضمین را می‌دهد.
  const runningRef = useRef(false);

  /**
   * فرآیند کامل تبدیل را برای صفحات انتخاب‌شده‌ی فایل‌های آماده اجرا می‌کند.
   * @param {import('./usePdfFiles.js').PdfFileEntry[]} readyFiles
   * @param {object} settings خروجی useConversionSettings
   */
  const startConversion = useCallback(async (readyFiles, settings) => {
    if (runningRef.current) return; // یک Conversion دیگر همین الان در حال اجراست

    const pageJobs = [];
    readyFiles.forEach((entry) => {
      const pages = Array.from(entry.selectedPages ?? []).sort((a, b) => a - b);
      pages.forEach((pageNumber) => pageJobs.push({ entry, pageNumber }));
    });

    if (pageJobs.length === 0) {
      setState({
        ...INITIAL_STATE,
        status: CONVERSION_STATUS.ERROR,
        errorMessage: 'Select at least one page to convert.',
      });
      return;
    }

    // نام پوشه‌ی یکتا برای هر PDF از قبل محاسبه می‌شود — اگر دو فایل مختلف
    // به یک نام sanitize شوند (مثلاً هر دو "invoice.pdf")، تداخل پیدا نمی‌کنند.
    const folderNames = resolveUniqueFolderNames(readyFiles);

    // مسیر ذخیره (پوشه یا فایل zip) پیش از شروع پردازش از کاربر پرسیده می‌شود —
    // دقیقاً مثل حالت separate، تجربه‌ی یکسانی برای هر دو حالت خروجی.
    let outputPath;
    try {
      outputPath =
        settings.outputMode === OUTPUT_MODES.ZIP
          ? await pickSaveZipPath()
          : await pickOutputFolder();
    } catch {
      setState({
        ...INITIAL_STATE,
        status: CONVERSION_STATUS.ERROR,
        errorMessage: 'Could not open the save dialog. Please try again.',
      });
      return;
    }
    if (!outputPath) return; // کاربر دیالوگ را لغو کرد؛ وضعیت دست‌نخورده می‌ماند

    runningRef.current = true;
    setState({
      ...INITIAL_STATE,
      status: CONVERSION_STATUS.RUNNING,
      totalPages: pageJobs.length,
      outputPath,
      outputMode: settings.outputMode,
    });

    const quality = resolveQuality(settings);
    const errors = [];
    const perFileCounts = new Map(); // fileId -> تعداد صفحات موفق
    const zip = settings.outputMode === OUTPUT_MODES.ZIP ? new JSZip() : null;
    let completed = 0;

    try {
      // صفحات یکی‌یکی (نه موازی) پردازش می‌شوند — دقیقاً طبق نیاز Performance پروژه:
      // نه رندر هم‌زمان همه صفحات، نه فریز شدن UI، حتی با چند PDF هم‌زمان.
      for (const { entry, pageNumber } of pageJobs) {
        setState((prev) => ({
          ...prev,
          currentFileName: entry.name,
          currentPageNumber: pageNumber,
        }));

        try {
          const canvas = await renderPageToCanvas(entry.pdfDoc, pageNumber, settings.dpi);
          const blob = await canvasToBlob(canvas, { format: settings.format, quality });
          const folderName = folderNames.get(entry.id);
          const paddedPage = String(pageNumber).padStart(2, '0');

          if (zip) {
            zip.folder(folderName).file(`page-${paddedPage}.${settings.format}`, blob);
          } else {
            const filePath = buildPagePath(outputPath, folderName, pageNumber, settings.format);
            await writeBinaryFile(filePath, blob);
          }

          // آزادسازی فوری حافظه‌ی Canvas — مهم برای DPI بالا (600) یا چند PDF پرصفحه هم‌زمان
          canvas.width = 0;
          canvas.height = 0;

          perFileCounts.set(entry.id, (perFileCounts.get(entry.id) ?? 0) + 1);
        } catch (pageError) {
          errors.push({
            fileName: entry.name,
            pageNumber,
            message: pageError.message || 'Something went wrong while converting this page.',
          });
        }

        completed += 1;
        setState((prev) => ({ ...prev, completedPages: completed }));
      }

      const totalConverted = pageJobs.length - errors.length;

      if (totalConverted === 0) {
        throw new Error('None of the selected pages could be converted.');
      }

      // اگر حالت ZIP بود، فقط الان که همه صفحات آماده‌اند فایل نهایی نوشته می‌شود
      if (zip) {
        const zipBlob = await zip.generateAsync({ type: 'blob' });
        await writeBinaryFile(outputPath, zipBlob);
      }

      const fileBreakdown = readyFiles
        .filter((entry) => (perFileCounts.get(entry.id) ?? 0) > 0)
        .map((entry) => ({
          name: entry.name,
          converted: perFileCounts.get(entry.id) ?? 0,
        }));

      runningRef.current = false;
      setState((prev) => ({
        ...prev,
        status: CONVERSION_STATUS.SUCCESS,
        result: { totalConverted, totalPages: pageJobs.length, errors, fileBreakdown },
      }));
    } catch (fatalError) {
      // هر خطای پیش‌بینی‌نشده (مثلاً نبود فضای دیسک، خرابی JSZip، قطع دسترسی به پوشه)
      // اینجا گرفته می‌شود تا کاربر هرگز با صفحه‌ی سفید یا خطای خام JS مواجه نشود.
      runningRef.current = false;
      setState((prev) => ({
        ...prev,
        status: CONVERSION_STATUS.ERROR,
        errorMessage: fatalError.message || 'Something went wrong during conversion.',
      }));
    }
  }, []);

  /** state را به حالت اولیه برمی‌گرداند (برای دکمه "Convert Another PDF"). */
  const resetConversion = useCallback(() => {
    runningRef.current = false;
    setState(INITIAL_STATE);
  }, []);

  return { ...state, startConversion, resetConversion };
}
