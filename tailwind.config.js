/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        // زمینه‌ی اصلی به رنگ زغالی مایل به آبی خیلی تیره — نه مشکی خالص
        background: {
          DEFAULT: '#0D0E12',
          surface: '#15171C',
          elevated: '#1C1F26',
        },
        border: {
          DEFAULT: '#242832',
          subtle: '#1B1E25',
        },
        text: {
          primary: '#F2F3F5',
          secondary: '#9297A3',
          muted: '#6B7078',
        },
        // رنگ اصلی: امبر گرم، الهام‌گرفته از نور "safelight" اتاق تاریک عکاسی —
        // هم با موضوع "تبدیل صفحه به تصویر" هماهنگ است، هم از بنفش/ایندیگوی تکراری فاصله می‌گیرد
        accent: {
          DEFAULT: '#D98E2B',
          hover: '#C17D22',
          soft: 'rgba(217, 142, 43, 0.12)',
        },
        success: {
          DEFAULT: '#4ADE80',
          soft: 'rgba(74, 222, 128, 0.12)',
        },
        danger: {
          DEFAULT: '#F87171',
          soft: 'rgba(248, 113, 113, 0.12)',
        },
      },
      fontFamily: {
        // Sora فقط برای عنوان برند — کاراکتر هندسی و متمایز، مصرف محدود
        display: ['Sora', 'system-ui', 'sans-serif'],
        // Inter برای کل رابط کاربری — خوانایی بالا در فضای فشرده‌ی داده‌محور
        sans: ['InterVariable', 'system-ui', 'sans-serif'],
        // JetBrains Mono فقط برای مقادیر عددی: DPI، درصد پیشرفت، حجم فایل، شماره صفحه
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        xl: '1rem',
        '2xl': '1.25rem',
      },
      boxShadow: {
        soft: '0 1px 2px rgba(0, 0, 0, 0.4)',
        elevated: '0 8px 24px -8px rgba(0, 0, 0, 0.55)',
      },
    },
  },
  plugins: [],
};

