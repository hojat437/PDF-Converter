import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// در Phase 2 که Electron اضافه می‌شود، base به './' تغییر می‌کند
// تا مسیرهای build شده برای بارگذاری از پروتکل file:// در Electron درست کار کنند.
export default defineConfig({
  base: './', // ضروری برای Electron: فایل‌های build شده با file:// باز می‌شوند نه از ریشه‌ی دامنه
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    chunkSizeWarningLimit: 1600, // pdfjs-dist طبیعتاً حجیم است؛ worker آن جدا بسته‌بندی می‌شود
  },
});
