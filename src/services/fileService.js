/**
 * دیالوگ انتخاب پوشه‌ی خروجی را باز می‌کند (برای حالت "Save each image separately").
 * @returns {Promise<string|null>} مسیر پوشه، یا null اگر کاربر انصراف داد
 */
export async function pickOutputFolder() {
  const result = await window.electronAPI.selectOutputFolder();
  if (!result || result.canceled || result.filePaths.length === 0) {
    return null;
  }
  return result.filePaths[0];
}

/**
 * دیالوگ انتخاب مسیر ذخیره‌ی فایل ZIP را باز می‌کند (برای حالت "Export as ZIP").
 * @returns {Promise<string|null>} مسیر فایل zip، یا null اگر کاربر انصراف داد
 */
export async function pickSaveZipPath() {
  const result = await window.electronAPI.selectSaveZipPath();
  if (!result || result.canceled || !result.filePath) {
    return null;
  }
  return result.filePath;
}

/**
 * یک Blob (تصویر تکی یا فایل ZIP کامل) را در مسیر مشخص روی دیسک ذخیره می‌کند.
 * @param {string} filePath
 * @param {Blob} blob
 */
export async function writeBinaryFile(filePath, blob) {
  const arrayBuffer = await blob.arrayBuffer();
  await window.electronAPI.writeFile(filePath, new Uint8Array(arrayBuffer));
}

/**
 * مسیر خروجی را در File Explorer نشان می‌دهد.
 * برای پوشه (حالت Separate) آن را باز می‌کند؛ برای فایل تکی (حالت ZIP) آن را
 * به‌صورت انتخاب‌شده در Explorer نمایش می‌دهد.
 * @param {string} outputPath
 * @param {'separate'|'zip'} outputMode
 */
export async function revealOutput(outputPath, outputMode) {
  if (!outputPath) return;
  if (outputMode === 'zip') {
    await window.electronAPI.showItemInFolder(outputPath);
  } else {
    await window.electronAPI.openFolder(outputPath);
  }
}

/**
 * نام فایل PDF را به یک نام پوشه‌ی امن (بدون کاراکترهای غیرمجاز در ویندوز) تبدیل می‌کند.
 * @param {string} fileName
 * @returns {string}
 */
export function sanitizeFolderName(fileName) {
  const withoutExtension = fileName.replace(/\.pdf$/i, '');
  const cleaned = withoutExtension.replace(/[\\/:*?"<>|]/g, '_').trim();
  return cleaned || 'document';
}

/**
 * از لیست فایل‌های آماده، برای هر کدام یک نام پوشه‌ی یکتا می‌سازد — برای زمانی
 * که دو PDF مختلف به نام پوشه‌ی یکسانی sanitize می‌شوند (مثلاً "invoice (2)").
 * @param {{ id: string, name: string }[]} entries
 * @returns {Map<string, string>} نگاشت fileId -> نام پوشه‌ی یکتا
 */
export function resolveUniqueFolderNames(entries) {
  const usedCount = new Map(); // baseName -> count
  const result = new Map(); // fileId -> نام نهایی

  entries.forEach((entry) => {
    const base = sanitizeFolderName(entry.name);
    const count = usedCount.get(base) ?? 0;
    usedCount.set(base, count + 1);
    result.set(entry.id, count === 0 ? base : `${base} (${count + 1})`);
  });

  return result;
}

/**
 * مسیر کامل فایل خروجی یک صفحه را می‌سازد: outputDir/pdfName/page-01.ext
 * @param {string} outputDir
 * @param {string} folderName
 * @param {number} pageNumber
 * @param {string} extension
 * @returns {string}
 */
export function buildPagePath(outputDir, folderName, pageNumber, extension) {
  const paddedPage = String(pageNumber).padStart(2, '0');
  return `${outputDir}/${folderName}/page-${paddedPage}.${extension}`;
}
