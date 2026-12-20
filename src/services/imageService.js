const MIME_TYPES = {
  png: 'image/png',
  jpg: 'image/jpeg',
  webp: 'image/webp',
};

/**
 * یک HTMLCanvasElement رندرشده را به Blob تصویر با فرمت مشخص تبدیل می‌کند.
 * @param {HTMLCanvasElement} canvas
 * @param {{ format: 'png'|'jpg'|'webp', quality: number }} options quality بین ۰ تا ۱ (فقط برای jpg/webp اعمال می‌شود)
 * @returns {Promise<Blob>}
 */
export function canvasToBlob(canvas, { format, quality }) {
  const mimeType = MIME_TYPES[format] ?? MIME_TYPES.png;

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Could not encode this page as an image.'));
        }
      },
      mimeType,
      format === 'png' ? undefined : quality,
    );
  });
}

/**
 * مقدار عددی کیفیت (۰ تا ۱) را از تنظیمات کاربر (low/medium/high/custom) استخراج می‌کند.
 * @param {{ quality: string, customQuality: number }} settings
 * @returns {number}
 */
export function resolveQuality(settings) {
  if (settings.quality === 'custom') {
    return Math.min(1, Math.max(0.01, settings.customQuality / 100));
  }
  const presets = { low: 0.5, medium: 0.75, high: 0.92 };
  return presets[settings.quality] ?? presets.medium;
}
