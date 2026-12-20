import { FolderOutput, Archive } from 'lucide-react';
import FormatSelector from './FormatSelector.jsx';
import QualitySelector from './QualitySelector.jsx';
import ResolutionSelector from './ResolutionSelector.jsx';
import { OUTPUT_MODES } from '../../utils/constants.js';

/**
 * @param {{
 *   settings: object,
 *   onUpdate: (patch: object) => void,
 *   disabled?: boolean,
 * }} props
 */
export default function ConversionSettings({ settings, onUpdate, disabled }) {
  return (
    <section className="w-full rounded-2xl border border-border bg-background-surface p-5">
      <h3 className="text-sm font-medium text-text-primary">
        Conversion Settings
      </h3>

      <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-3">
        <FormatSelector
          value={settings.format}
          disabled={disabled}
          onChange={(format) => onUpdate({ format })}
        />
        <QualitySelector
          format={settings.format}
          value={settings.quality}
          customValue={settings.customQuality}
          disabled={disabled}
          onChange={(quality) => onUpdate({ quality })}
          onCustomChange={(customQuality) => onUpdate({ customQuality })}
        />
        <ResolutionSelector
          value={settings.dpi}
          disabled={disabled}
          onChange={(dpi) => onUpdate({ dpi })}
        />
      </div>

      <div className="mt-5 border-t border-border pt-5">
        <p className="text-xs font-medium text-text-secondary">Output</p>
        <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            disabled={disabled}
            onClick={() => onUpdate({ outputMode: OUTPUT_MODES.SEPARATE })}
            className={`flex items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-left text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
              settings.outputMode === OUTPUT_MODES.SEPARATE
                ? 'border-accent bg-accent-soft text-text-primary'
                : 'border-border text-text-secondary hover:border-text-muted'
            }`}
          >
            <FolderOutput className="h-4 w-4 shrink-0" strokeWidth={2} />
            Save each image separately
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => onUpdate({ outputMode: OUTPUT_MODES.ZIP })}
            className={`flex items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-left text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
              settings.outputMode === OUTPUT_MODES.ZIP
                ? 'border-accent bg-accent-soft text-text-primary'
                : 'border-border text-text-secondary hover:border-text-muted'
            }`}
          >
            <Archive className="h-4 w-4 shrink-0" strokeWidth={2} />
            Export as ZIP
          </button>
        </div>
      </div>
    </section>
  );
}
