import * as pdfjsLib from 'pdfjs-dist';

// Worker باید جدا از bundle اصلی لود شود تا پردازش PDF ترد UI را فریز نکند
// (این نکته مستقیماً به نیاز Performance پروژه مرتبط است — رندر باید در ترد جدا انجام شود).
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).href;

/**
 * یک فایل PDF (شیء File مرورگر) را باز می‌کند و سند pdf.js را برمی‌گرداند.
 * این عملیات کاملاً سمت کلاینت انجام می‌شود؛ هیچ بایتی از فایل به بیرون ارسال نمی‌شود.
 * @param {File} file
 * @returns {Promise<import('pdfjs-dist').PDFDocumentProxy>}
 */
export async function loadPdfDocument(file) {
  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  return loadingTask.promise;
}

/**
 * تعداد رندرهای هم‌زمان صفحه برای Thumbnail را محدود می‌کند تا با فایل‌های
 * پرصفحه، مرورگر با صدها رندر هم‌زمان بلاک نشود (نیاز Performance پروژه).
 */
const THUMBNAIL_RENDER_CONCURRENCY = 3;
let activeRenders = 0;
const renderQueue = [];

function runNext() {
  if (activeRenders >= THUMBNAIL_RENDER_CONCURRENCY || renderQueue.length === 0) {
    return;
  }
  const job = renderQueue.shift();
  activeRenders += 1;
  job().finally(() => {
    activeRenders -= 1;
    runNext();
  });
}

function enqueue(task) {
  return new Promise((resolve, reject) => {
    renderQueue.push(() => task().then(resolve, reject));
    runNext();
  });
}

/**
 * یک صفحه از سند PDF را روی یک Canvas موقت رندر می‌کند و آن را به‌صورت
 * data URL (JPEG فشرده، مناسب Preview) برمی‌گرداند. رندرهای هم‌زمان با
 * صف بالا کنترل می‌شوند.
 * @param {import('pdfjs-dist').PDFDocumentProxy} pdfDoc
 * @param {number} pageNumber شماره صفحه، از ۱ شروع می‌شود
 * @param {{ maxWidth?: number, quality?: number }} [options]
 * @returns {Promise<string>} data URL تصویر
 */
export async function renderPageThumbnail(pdfDoc, pageNumber, options = {}) {
  const { maxWidth = 240, quality = 0.75 } = options;

  return enqueue(async () => {
    const page = await pdfDoc.getPage(pageNumber);
    const baseViewport = page.getViewport({ scale: 1 });
    const scale = maxWidth / baseViewport.width;
    const viewport = page.getViewport({ scale });

    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);
    const context = canvas.getContext('2d');

    await page.render({ canvasContext: context, viewport }).promise;

    return canvas.toDataURL('image/jpeg', quality);
  });
}

/**
 * یک صفحه از سند PDF را با DPI مشخص، با کیفیت کامل، روی یک Canvas رندر می‌کند.
 * برخلاف renderPageThumbnail (که برای Preview سریع و کم‌حجم است)، این تابع
 * خودِ Canvas را برمی‌گرداند تا در مرحله‌ی بعد (Image Conversion) به فرمت
 * خروجی نهایی (PNG/JPG/WEBP) تبدیل شود.
 * @param {import('pdfjs-dist').PDFDocumentProxy} pdfDoc
 * @param {number} pageNumber شماره صفحه، از ۱ شروع می‌شود
 * @param {number} dpi رزولوشن خروجی؛ pdf.js واحد پایه‌ی صفحات را ۷۲ DPI در نظر می‌گیرد
 * @returns {Promise<HTMLCanvasElement>}
 */
export async function renderPageToCanvas(pdfDoc, pageNumber, dpi) {
  return enqueue(async () => {
    const page = await pdfDoc.getPage(pageNumber);
    const scale = dpi / 72; // تبدیل نسبت DPI به ضریب مقیاس pdf.js
    const viewport = page.getViewport({ scale });

    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);
    const context = canvas.getContext('2d');

    await page.render({ canvasContext: context, viewport }).promise;

    return canvas;
  });
}

/**
 * فایل PDF را بررسی می‌کند و خلاصه‌ای از متادیتای آن (تعداد صفحات + خود سند
 * برای استفاده در Preview/Render) برمی‌گرداند.
 * اگر فایل خراب یا غیرقابل‌خواندن باشد، خطای قابل‌فهم پرتاب می‌شود.
 * @param {File} file
 * @returns {Promise<{ numPages: number, pdfDoc: import('pdfjs-dist').PDFDocumentProxy }>}
 */
export async function readPdfMeta(file) {
  try {
    const pdfDoc = await loadPdfDocument(file);
    return { numPages: pdfDoc.numPages, pdfDoc };
  } catch (error) {
    throw new Error('Could not read this PDF file.');
  }
}

