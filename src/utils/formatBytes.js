/**
 * حجم فایل به بایت را به رشته‌ی خوانا (KB, MB, ...) تبدیل می‌کند.
 * @param {number} bytes
 * @param {number} decimals تعداد رقم اعشار
 * @returns {string}
 */
export function formatBytes(bytes, decimals = 1) {
  if (!bytes || bytes === 0) return '0 KB';

  const units = ['B', 'KB', 'MB', 'GB'];
  const exponent = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1,
  );
  const value = bytes / 1024 ** exponent;

  return `${value.toFixed(exponent === 0 ? 0 : decimals)} ${units[exponent]}`;
}
