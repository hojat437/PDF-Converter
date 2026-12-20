import { TriangleAlert } from 'lucide-react';

/**
 * @param {{ title: string, message?: string }} props
 */
export default function ErrorMessage({ title, message }) {
  return (
    <div className="flex w-full items-start gap-3 rounded-xl border border-danger/30 bg-danger-soft px-4 py-3.5">
      <TriangleAlert
        className="mt-0.5 h-4 w-4 shrink-0 text-danger"
        strokeWidth={2}
      />
      <div>
        <p className="text-sm font-medium text-danger">{title}</p>
        {message && (
          <p className="mt-0.5 text-xs leading-relaxed text-danger/80">
            {message}
          </p>
        )}
      </div>
    </div>
  );
}
