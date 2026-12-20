import { ShieldCheck } from 'lucide-react';

/**
 * لوگومارک سفارشی برنامه.
 * یک مربعِ گردِ کم‌رنگ (نماینده‌ی سند PDF) که پشت یک مربعِ گردِ کوچک‌تر با
 * رنگ Accent و نماد کوهستان/دایره (نماینده‌ی تصویر خروجی) قرار گرفته —
 * دقیقاً تبدیلی که این ابزار انجام می‌دهد را در یک نماد ساده روایت می‌کند.
 */
function LogoMark() {
  return (
    <svg
      width="34"
      height="34"
      viewBox="0 0 34 34"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* لایه‌ی عقب: سند PDF */}
      <rect
        x="2"
        y="2"
        width="22"
        height="26"
        rx="5"
        fill="#1C1F26"
        stroke="#2E323C"
        strokeWidth="1.25"
      />
      <line x1="7" y1="10" x2="19" y2="10" stroke="#4A4F5B" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="7" y1="14.5" x2="19" y2="14.5" stroke="#4A4F5B" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="7" y1="19" x2="14" y2="19" stroke="#4A4F5B" strokeWidth="1.5" strokeLinecap="round" />

      {/* لایه‌ی جلو: تصویر خروجی، با رنگ Accent */}
      <rect x="12" y="12" width="20" height="20" rx="5" fill="#D98E2B" />
      <circle cx="19.5" cy="19" r="2.1" fill="#0D0E12" fillOpacity="0.85" />
      <path
        d="M14.5 27.5L20 21.5L23.5 25L27.5 20.5L29.5 23V29C29.5 30.1046 28.6046 31 27.5 31H16.5C15.3954 31 14.5 30.1046 14.5 29V27.5Z"
        fill="#0D0E12"
        fillOpacity="0.85"
      />
    </svg>
  );
}

export default function Header() {
  return (
    <header className="flex shrink-0 items-center justify-between border-b border-border bg-background-surface px-8 py-5">
      <div className="flex items-center gap-3.5">
        <LogoMark />
        <div>
          <h1 className="font-display text-[1.2rem] font-semibold leading-none tracking-tight text-text-primary">
            PDF Converter
          </h1>
          <p className="mt-1.5 text-[0.8125rem] leading-none text-text-secondary">
            Convert between PDFs and images
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 rounded-full border border-border bg-background-elevated px-3 py-1.5">
        <ShieldCheck className="h-3.5 w-3.5 text-success" strokeWidth={2.25} />
        <span className="text-xs font-medium text-text-secondary">
          100% Offline — files never leave this device
        </span>
      </div>
    </header>
  );
}
