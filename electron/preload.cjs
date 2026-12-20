// نکته‌ی مهم: چون در main.js گزینه‌ی sandbox: true فعال است، این preload script
// طبق مستندات رسمی Electron باید حتماً با سینتکس CommonJS (require) نوشته شود،
// نه ESM (import). preload های sandboxed اصلاً ESM را اجرا نمی‌کنند — اگر از
// import استفاده شود، این فایل بی‌صدا لود نمی‌شود و window.electronAPI هرگز در
// Renderer تعریف نمی‌شود (باعث شکست خاموش تمام دیالوگ‌ها و ذخیره‌سازی فایل).
const { contextBridge, ipcRenderer } = require('electron');

/**
 * تنها این چند تابع محدود به window.electronAPI در Renderer اضافه می‌شوند.
 * Renderer هیچ دسترسی مستقیمی به ipcRenderer، fs، یا هر ماژول Node دیگری ندارد؛
 * فقط می‌تواند همین توابع از پیش تعریف‌شده را صدا بزند.
 */
contextBridge.exposeInMainWorld('electronAPI', {
  /**
   * دیالوگ سیستم را برای انتخاب یک یا چند فایل PDF باز می‌کند.
   * @returns {Promise<{canceled: boolean, filePaths: string[]}>}
   */
  selectPdfFiles: () => ipcRenderer.invoke('dialog:selectPdfFiles'),

  /**
   * دیالوگ سیستم را برای انتخاب پوشه‌ی خروجی باز می‌کند.
   * @returns {Promise<{canceled: boolean, filePaths: string[]}>}
   */
  selectOutputFolder: () => ipcRenderer.invoke('dialog:selectOutputFolder'),

  /**
   * دیالوگ سیستم را برای انتخاب مسیر ذخیره‌ی فایل ZIP خروجی باز می‌کند.
   * @returns {Promise<{canceled: boolean, filePath?: string}>}
   */
  selectSaveZipPath: () => ipcRenderer.invoke('dialog:selectSaveZipPath'),

  /**
   * فایل داده‌شده را در File Explorer، به‌صورت انتخاب‌شده، نشان می‌دهد.
   * @param {string} filePath
   */
  showItemInFolder: (filePath) => ipcRenderer.invoke('shell:showItemInFolder', filePath),

  /**
   * پوشه‌ی داده‌شده را در File Explorer باز می‌کند.
   * @param {string} folderPath
   */
  openFolder: (folderPath) => ipcRenderer.invoke('shell:openFolder', folderPath),

  /**
   * یک فایل باینری (مثلاً تصویر رندرشده) را روی دیسک ذخیره می‌کند.
   * @param {string} filePath
   * @param {Uint8Array} data
   */
  writeFile: (filePath, data) => ipcRenderer.invoke('fs:writeFile', filePath, data),
  createPdfFromImages: (dataUrls) => ipcRenderer.invoke('pdf:createFromImages', dataUrls),
});
