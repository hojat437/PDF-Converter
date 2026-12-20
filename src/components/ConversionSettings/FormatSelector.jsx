import { OUTPUT_FORMATS } from '../../utils/constants.js';

/**
 * @param {{ value: string, onChange: (value: string) => void, disabled?: boolean }} props
 */
export default function FormatSelector({ value, onChange, disabled }) {
  return (
    <div>
      <p className="text-xs font-medium text-text-secondary">Output Format</p>
      <div className="mt-2 flex gap-1.5 rounded-lg border border-border bg-background-elevated p-1">
        {OUTPUT_FORMATS.map((format) => (
          <button
            key={format.value}
            type="button"
            disabled={disabled}
            onClick={() => onChange(format.value)}
            className={`flex-1 rounded-md py-1.5 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
              value === format.value
                ? 'bg-accent text-background'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            {format.label}
          </button>
        ))}
      </div>
    </div>
  );
}
