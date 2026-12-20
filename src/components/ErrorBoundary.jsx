import { Component } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

/**
 * آخرین خط دفاعی در برابر خطاهای غیرمنتظره‌ی JavaScript حین رندر.
 * بدون این، یک خطای پیش‌بینی‌نشده در هر جای درخت کامپوننت باعث سفید شدن
 * کامل صفحه می‌شود — دقیقاً همان چیزی که spec پروژه صراحتاً منع کرده
 * ("از Errorهای خام JavaScript در UI استفاده نکن").
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    // در نبود سرویس گزارش خطای بیرونی (چون اپ آفلاین است)، فقط در کنسول محلی لاگ می‌شود
    console.error('Unexpected UI error:', error, info);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4 bg-background px-8 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-danger-soft text-danger">
          <AlertTriangle className="h-6 w-6" strokeWidth={2} />
        </div>
        <div>
          <h1 className="font-display text-lg font-semibold text-text-primary">
            Something went wrong
          </h1>
          <p className="mt-1.5 max-w-sm text-sm text-text-secondary">
            An unexpected error occurred. Reloading usually fixes it — your
            PDF files on disk are safe either way.
          </p>
        </div>
        <button
          type="button"
          onClick={this.handleReload}
          className="mt-1 flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-background transition-colors hover:bg-accent-hover"
        >
          <RotateCcw className="h-4 w-4" strokeWidth={2} />
          Reload App
        </button>
      </div>
    );
  }
}
