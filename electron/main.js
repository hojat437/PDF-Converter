import { app, BrowserWindow, dialog, ipcMain, shell } from 'electron';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs/promises';
import os from 'node:os';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// در حالت dev به Vite dev server وصل می‌شویم، در حالت build فایل استاتیک را می‌خوانیم.
const isDev = process.env.NODE_ENV === 'development';
const VITE_DEV_SERVER_URL = 'http://localhost:5173';

let mainWindow = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 960,
    minHeight: 640,
    backgroundColor: '#0D0E12', // از فلش سفید هنگام باز شدن پنجره جلوگیری می‌کند (هماهنگ با Dark Mode)
    show: false, // تا آماده شدن کامل محتوا، پنجره نشان داده نمی‌شود (از پرش بصری جلوگیری می‌کند)
    autoHideMenuBar: true, // منوی پیش‌فرض Windows برای یک اپ مینیمال لازم نیست
    icon: path.join(__dirname, '../build/icon.ico'), // اگر فایل وجود نداشته باشد، Electron بی‌صدا آیکون پیش‌فرض را نگه می‌دارد
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false, // Renderer به هیچ API مستقیم Node دسترسی ندارد
      contextIsolation: true, // فضای JS پریلود از Renderer کاملاً جدا است
      sandbox: true,
    },
  });

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  if (isDev) {
    mainWindow.loadURL(VITE_DEV_SERVER_URL);
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    // در macOS معمول است که با کلیک روی آیکون Dock پنجره دوباره باز شود؛
    // این پروژه هدفش Windows است اما نگه داشتن این رفتار استاندارد ضرری ندارد.
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// ---------------------------------------------------------------------------
// IPC Handlers
// همه‌ی عملیات فایل‌سیستم اینجا در Main Process انجام می‌شود.
// Renderer هرگز مستقیماً به fs دسترسی ندارد؛ فقط از طریق preload این کانال‌ها را صدا می‌زند.
// ---------------------------------------------------------------------------

/**
 * دیالوگ انتخاب یک یا چند فایل PDF را باز می‌کند.
 * @returns {Promise<{canceled: boolean, filePaths: string[]}>}
 */
ipcMain.handle('dialog:selectPdfFiles', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Select PDF Files',
    properties: ['openFile', 'multiSelections'],
    filters: [{ name: 'PDF Files', extensions: ['pdf'] }],
  });
  return result;
});

/**
 * دیالوگ انتخاب پوشه‌ی خروجی برای ذخیره‌ی تصاویر را باز می‌کند.
 * @returns {Promise<{canceled: boolean, filePaths: string[]}>}
 */
ipcMain.handle('dialog:selectOutputFolder', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Select Output Folder',
    properties: ['openDirectory', 'createDirectory'],
  });
  return result;
});

/**
 * دیالوگ ذخیره یک فایل ZIP خروجی را باز می‌کند.
 * @returns {Promise<{canceled: boolean, filePath?: string}>}
 */
ipcMain.handle('dialog:selectSaveZipPath', async () => {
  const result = await dialog.showSaveDialog(mainWindow, {
    title: 'Export as ZIP',
    defaultPath: 'PDF-Export.zip',
    filters: [{ name: 'ZIP Archive', extensions: ['zip'] }],
  });
  return result;
});

/**
 * فایل مشخص‌شده را در File Explorer باز می‌کند و آن را انتخاب‌شده نشان می‌دهد
 * (برای دکمه‌ی "Show in Folder" وقتی خروجی یک فایل ZIP است).
 * @param {string} filePath
 */
ipcMain.handle('shell:showItemInFolder', async (_event, filePath) => {
  shell.showItemInFolder(filePath);
});

/**
 * پوشه‌ی مشخص‌شده را در File Explorer سیستم باز می‌کند.
 * (برای دکمه‌ی "Open Folder" در صفحه نتیجه)
 * @param {string} folderPath
 */
ipcMain.handle('shell:openFolder', async (_event, folderPath) => {
  await shell.openPath(folderPath);
});

/**
 * یک بافر تصویر (Uint8Array) را در مسیر مشخص‌شده روی دیسک ذخیره می‌کند.
 * فقط داخل پوشه‌ای که خود کاربر از طریق دیالوگ انتخاب کرده قابل نوشتن است.
 * @param {string} filePath
 * @param {Uint8Array} data
 */
ipcMain.handle('fs:writeFile', async (_event, filePath, data) => {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, Buffer.from(data));
  return { success: true, filePath };
});

ipcMain.handle('pdf:createFromImages', async (_event, dataUrls) => {
  if (!Array.isArray(dataUrls) || dataUrls.length === 0 || dataUrls.length > 500) {
    throw new Error('Select between 1 and 500 images.');
  }
  const validImage = /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;
  if (!dataUrls.every((value) => typeof value === 'string' && validImage.test(value))) {
    throw new Error('One or more images could not be read.');
  }

  const result = await dialog.showSaveDialog(mainWindow, {
    title: 'Save PDF',
    defaultPath: 'Images.pdf',
    filters: [{ name: 'PDF Document', extensions: ['pdf'] }],
  });
  if (result.canceled || !result.filePath) return { canceled: true };

  const pages = dataUrls.map((src) => `<section><img src="${src}" /></section>`).join('');
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
    @page { size: A4; margin: 0; }
    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; }
    section { width: 210mm; height: 297mm; display: flex; align-items: center; justify-content: center; page-break-after: always; overflow: hidden; }
    section:last-child { page-break-after: auto; }
    img { max-width: 190mm; max-height: 277mm; object-fit: contain; }
  </style></head><body>${pages}</body></html>`;
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'pdf-converter-'));
  const htmlPath = path.join(tempDir, 'print.html');
  const printWindow = new BrowserWindow({ show: false, webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false } });
  try {
    await fs.writeFile(htmlPath, html, 'utf8');
    await printWindow.loadFile(htmlPath);
    const pdf = await printWindow.webContents.printToPDF({ printBackground: true, pageSize: 'A4', margins: { marginType: 'none' } });
    await fs.writeFile(result.filePath, pdf);
    return { canceled: false, filePath: result.filePath };
  } finally {
    if (!printWindow.isDestroyed()) printWindow.destroy();
    await fs.rm(tempDir, { recursive: true, force: true });
  }
});
