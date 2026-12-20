import { useCallback, useState } from 'react';
import { OUTPUT_MODES } from '../utils/constants.js';

const DEFAULT_SETTINGS = {
  format: 'png',
  quality: 'medium',
  customQuality: 80, // درصد ۱ تا ۱۰۰، فقط وقتی quality === 'custom' استفاده می‌شود
  dpi: 150,
  outputMode: OUTPUT_MODES.SEPARATE,
};

export function useConversionSettings() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  const updateSettings = useCallback((patch) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  return { settings, updateSettings };
}
