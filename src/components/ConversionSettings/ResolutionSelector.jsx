import { RESOLUTIONS } from '../../utils/constants.js';

/**
 * @param {{ value: number, onChange: (value: number) => void, disabled?: boolean }} props
 */
export default function ResolutionSelector({ value, onChange, disabled }) {
  return (
    <div>
      <p className="text-xs font-medium text-text-secondary">Resolution</p>
      <div className="mt-2 flex gap-1.5 rounded-lg border border-border bg-background-elevated p-1">
        {RESOLUTIONS.map((dpi) => (
          <button
            key={dpi}
            type="button"
            disabled={disabled}
            onClick={() => onChange(dpi)}
            className={`flex-1 rounded-md py-1.5 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
              value === dpi
                ? 'bg-accent text-background'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            {dpi} DPI
          </button>
        ))}
      </div>
      <p className="mt-1.5 text-[0.6875rem] text-text-muted">
        Higher DPI means larger, sharper images — 300 DPI is a good default for print.
      </p>
    </div>
  );
}
