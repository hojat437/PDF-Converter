/**
 * @param {{
 *   completed: number,
 *   total: number,
 *   currentFileName?: string|null,
 *   currentPageNumber?: number|null,
 * }} props
 */
export default function ProgressBar({ completed, total, currentFileName, currentPageNumber }) {
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
  const overallIndex = Math.min(completed + 1, total);

  return (
    <div className="w-full rounded-2xl border border-border bg-background-surface p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-text-primary">
            Converting page {overallIndex} of {total}
          </p>
          {currentFileName && (
            <p className="mt-0.5 truncate text-xs text-text-secondary">
              {currentFileName} — page {currentPageNumber}
            </p>
          )}
        </div>
        <span className="shrink-0 font-mono text-sm text-text-secondary">
          {percent}%
        </span>
      </div>

      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-background-elevated">
        <div
          className="h-full rounded-full bg-accent transition-[width] duration-200 ease-out"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
