import { QUALITY_LEVELS } from '../../utils/constants.js';

/**
 * @param {{
 *   format: string,
 *   value: string,
 *   customValue: number,
 *   onChange: (value: string) => void,
 *   onCustomChange: (value: number) => void,
 *   disabled?: boolean,
 * }} props
 */
export default function QualitySelector({
  format,
  value,
  customValue,
  onChange,
  onCustomChange,
  disabled,
}) {
  const isApplicable = format !== 'png';

  return (
    <div className={!isApplicable ? 'opacity-40' : ''}>
      <p className="text-xs font-medium text-text-secondary">
        Image Quality
        {!isApplicable && (
          <span className="ml-1.5 font-normal text-text-muted">
            (not applicable to PNG — lossless)
          </span>
        )}
      </p>
      <div className="mt-2 flex gap-1.5 rounded-lg border border-border bg-background-elevated p-1">
        {QUALITY_LEVELS.map((level) => (
          <button
            key={level.value}
            type="button"
            disabled={disabled || !isApplicable}
            onClick={() => onChange(level.value)}
            className={`flex-1 rounded-md py-1.5 text-xs font-medium transition-colors disabled:cursor-not-allowed ${
              value === level.value && isApplicable
                ? 'bg-accent text-background'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            {level.label}
          </button>
        ))}
      </div>

      {isApplicable && value === 'custom' && (
        <div className="mt-3 flex items-center gap-3">
          <input
            type="range"
            min={1}
            max={100}
            value={customValue}
            disabled={disabled}
            onChange={(event) => onCustomChange(Number(event.target.value))}
            className="h-1.5 flex-1 accent-accent"
          />
          <span className="w-10 shrink-0 text-right font-mono text-xs text-text-secondary">
            {customValue}%
          </span>
        </div>
      )}
    </div>
  );
}
