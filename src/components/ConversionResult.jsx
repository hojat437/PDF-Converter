import { CheckCircle2, FolderOpen, RotateCcw } from 'lucide-react';

/**
 * @param {{
 *   totalConverted: number,
 *   totalPages: number,
 *   hasErrors: boolean,
 *   outputMode: 'separate'|'zip',
 *   fileBreakdown: { name: string, converted: number }[],
 *   onReveal: () => void,
 *   onConvertAnother: () => void,
 * }} props
 */
export default function ConversionResult({
  totalConverted,
  totalPages,
  hasErrors,
  outputMode,
  fileBreakdown,
  onReveal,
  onConvertAnother,
}) {
  const revealLabel = outputMode === 'zip' ? 'Show ZIP in Folder' : 'Open Folder';
  const showBreakdown = fileBreakdown && fileBreakdown.length > 1;

  return (
    <div className="flex w-full flex-col items-center rounded-2xl border border-success/30 bg-success-soft px-10 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-success/15 text-success">
        <CheckCircle2 className="h-6 w-6" strokeWidth={2} />
      </div>

      <h2 className="mt-4 font-display text-lg font-semibold text-text-primary">
        Conversion Complete
      </h2>
      <p className="mt-1.5 font-mono text-sm text-text-secondary">
        {totalConverted} of {totalPages} {totalPages === 1 ? 'page' : 'pages'}{' '}
        converted successfully.
      </p>
      {hasErrors && (
        <p className="mt-1 text-xs text-danger">
          Some pages couldn&apos;t be converted — the rest were saved normally.
        </p>
      )}

      {showBreakdown && (
        <ul className="mt-5 flex w-full max-w-sm flex-col gap-1.5 rounded-lg border border-border/60 bg-background-surface/60 px-4 py-3 text-left">
          {fileBreakdown.map((file) => (
            <li
              key={file.name}
              className="flex items-center justify-between gap-3 text-xs"
            >
              <span className="truncate text-text-secondary">{file.name}</span>
              <span className="shrink-0 font-mono text-text-primary">
                {file.converted} {file.converted === 1 ? 'page' : 'pages'}
              </span>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={onReveal}
          className="flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-background transition-colors hover:bg-accent-hover"
        >
          <FolderOpen className="h-4 w-4" strokeWidth={2} />
          {revealLabel}
        </button>

        <button
          type="button"
          onClick={onConvertAnother}
          className="flex items-center gap-1.5 rounded-lg border border-border px-4 py-2 text-sm font-medium text-text-secondary transition-colors hover:border-text-muted hover:text-text-primary"
        >
          <RotateCcw className="h-4 w-4" strokeWidth={2} />
          Convert Another PDF
        </button>
      </div>
    </div>
  );
}
