export const ACCEPTED_MIME_TYPE = 'application/pdf';
export const ACCEPTED_EXTENSION = '.pdf';

// وضعیت‌های ممکن برای هر فایل در لیست
export const FILE_STATUS = {
  READING: 'reading', // در حال خواندن متادیتا (تعداد صفحات)
  READY: 'ready', // آماده برای پیش‌نمایش/تبدیل
  ERROR: 'error', // فایل خراب یا غیرقابل‌خواندن بود
};

export const OUTPUT_FORMATS = [
  { value: 'png', label: 'PNG' },
  { value: 'jpg', label: 'JPG' },
  { value: 'webp', label: 'WEBP' },
];

// فقط برای jpg/webp کاربرد دارد؛ PNG بدون افت کیفیت (lossless) است
export const QUALITY_LEVELS = [
  { value: 'low', label: 'Low', ratio: 0.5 },
  { value: 'medium', label: 'Medium', ratio: 0.75 },
  { value: 'high', label: 'High', ratio: 0.92 },
  { value: 'custom', label: 'Custom' },
];

export const RESOLUTIONS = [72, 150, 300, 600];

export const OUTPUT_MODES = {
  SEPARATE: 'separate',
  ZIP: 'zip',
};

export const CONVERSION_STATUS = {
  IDLE: 'idle',
  RUNNING: 'running',
  SUCCESS: 'success',
  ERROR: 'error',
};

