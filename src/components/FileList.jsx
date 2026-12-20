import { FileText, Loader2, TriangleAlert, X } from 'lucide-react';
import { formatBytes } from '../utils/formatBytes.js';
import { FILE_STATUS } from '../utils/constants.js';

/**
 * @param {{ files: import('../hooks/usePdfFiles.js').PdfFileEntry[], onRemove: (id: string) => void }} props
 */
export default function FileList({ files, onRemove }) {
  if (files.length === 0) return null;

  return (
    <ul className="flex w-full flex-col gap-2.5">
      {files.map((entry) => (
        <FileListItem key={entry.id} entry={entry} onRemove={onRemove} />
      ))}
    </ul>
  );
}

function FileListItem({ entry, onRemove }) {
  const isError = entry.status === FILE_STATUS.ERROR;
  const isReading = entry.status === FILE_STATUS.READING;

  return (
    <li
      className={`flex items-center gap-3.5 rounded-xl border px-4 py-3.5 transition-colors ${
        isError
          ? 'border-danger/30 bg-danger-soft'
          : 'border-border bg-background-surface'
      }`}
    >
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
          isError ? 'bg-danger-soft text-danger' : 'bg-accent-soft text-accent'
        }`}
      >
        {isError ? (
          <TriangleAlert className="h-5 w-5" strokeWidth={2} />
        ) : (
          <FileText className="h-5 w-5" strokeWidth={2} />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-text-primary">
          {entry.name}
        </p>
        <p className="mt-0.5 flex items-center gap-1.5 font-mono text-xs text-text-secondary">
          <span>{formatBytes(entry.size)}</span>
          {!isError && (
            <>
              <span className="text-text-muted">·</span>
              <span>
                {isReading
                  ? 'Reading…'
                  : `${entry.numPages} ${entry.numPages === 1 ? 'page' : 'pages'}`}
              </span>
            </>
          )}
        </p>
        {isError && (
          <p className="mt-0.5 text-xs text-danger">{entry.errorMessage}</p>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {isReading && (
          <Loader2
            className="h-4 w-4 animate-spin text-text-muted"
            strokeWidth={2}
          />
        )}
        <button
          type="button"
          onClick={() => onRemove(entry.id)}
          aria-label={`Remove ${entry.name}`}
          className="rounded-md p-1.5 text-text-muted transition-colors hover:bg-background-elevated hover:text-text-primary"
        >
          <X className="h-4 w-4" strokeWidth={2} />
        </button>
      </div>
    </li>
  );
}
