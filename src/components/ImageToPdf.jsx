import { useState } from 'react';
import { ArrowDown, ArrowUp, Image, Loader2, RotateCcw, X } from 'lucide-react';
import DropZone from './DropZone.jsx';

const IMAGE_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);

function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error(`Could not read ${file.name}.`));
    reader.readAsDataURL(file);
  });
}

export default function ImageToPdf() {
  const [images, setImages] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [outputPath, setOutputPath] = useState('');

  const addImages = (incoming) => {
    const accepted = Array.from(incoming).filter((file) =>
      IMAGE_TYPES.has(file.type) || /\.(png|jpe?g|webp)$/i.test(file.name),
    );
    setImages((current) => {
      const seen = new Set(current.map((file) => `${file.name}:${file.size}`));
      const additions = accepted.filter((file) => {
        const key = `${file.name}:${file.size}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      return [...current, ...additions];
    });
    setOutputPath('');
    setError('');
  };

  const move = (index, direction) => {
    setImages((current) => {
      const nextIndex = index + direction;
      if (nextIndex < 0 || nextIndex >= current.length) return current;
      const next = [...current];
      [next[index], next[nextIndex]] = [next[nextIndex], next[index]];
      return next;
    });
  };

  const convert = async () => {
    if (!images.length || busy) return;
    setBusy(true);
    setError('');
    try {
      if (!window.electronAPI?.createPdfFromImages) {
        throw new Error('Electron bridge is unavailable. Restart the desktop app with npm run electron:dev.');
      }
      const dataUrls = await Promise.all(images.map(readAsDataUrl));
      const result = await window.electronAPI.createPdfFromImages(dataUrls);
      if (result?.filePath) setOutputPath(result.filePath);
    } catch (conversionError) {
      setError(conversionError.message || 'Could not create the PDF.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex w-full flex-col gap-5">
      <DropZone onFilesSelected={addImages} hasFiles={images.length > 0} mode="images" />
      {images.length > 0 && (
        <section className="rounded-2xl border border-border bg-background-surface p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-medium text-text-primary">PDF pages ({images.length})</h2>
            <p className="text-xs text-text-secondary">Use arrows to set page order</p>
          </div>
          <ol className="flex flex-col gap-2">
            {images.map((file, index) => (
              <li key={`${file.name}:${file.size}:${index}`} className="flex items-center gap-3 rounded-xl border border-border px-3 py-2.5">
                <Image className="h-4 w-4 shrink-0 text-accent" />
                <span className="min-w-0 flex-1 truncate text-sm text-text-primary">{index + 1}. {file.name}</span>
                <button type="button" disabled={index === 0 || busy} onClick={() => move(index, -1)} aria-label={`Move ${file.name} up`} className="rounded p-1.5 text-text-secondary hover:bg-background-elevated disabled:opacity-40"><ArrowUp className="h-4 w-4" /></button>
                <button type="button" disabled={index === images.length - 1 || busy} onClick={() => move(index, 1)} aria-label={`Move ${file.name} down`} className="rounded p-1.5 text-text-secondary hover:bg-background-elevated disabled:opacity-40"><ArrowDown className="h-4 w-4" /></button>
                <button type="button" disabled={busy} onClick={() => setImages((current) => current.filter((_, itemIndex) => itemIndex !== index))} aria-label={`Remove ${file.name}`} className="rounded p-1.5 text-text-muted hover:text-danger disabled:opacity-40"><X className="h-4 w-4" /></button>
              </li>
            ))}
          </ol>
        </section>
      )}
      {error && <p role="alert" className="rounded-xl border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-danger">{error}</p>}
      {outputPath && (
        <div className="rounded-xl border border-success/30 bg-success-soft px-4 py-3 text-sm text-success">
          PDF saved successfully. <button type="button" className="font-semibold underline" onClick={() => window.electronAPI.showItemInFolder(outputPath)}>Show in folder</button>
        </div>
      )}
      {images.length > 0 && (
        <button type="button" disabled={busy} onClick={convert} className="flex w-full items-center justify-center gap-2 rounded-xl bg-accent py-3 text-sm font-semibold text-background transition-colors hover:bg-accent-hover disabled:cursor-wait disabled:opacity-60">
          {busy ? <><Loader2 className="h-4 w-4 animate-spin" /> Creating PDF…</> : outputPath ? <><RotateCcw className="h-4 w-4" /> Create another PDF</> : 'Create PDF'}
        </button>
      )}
    </div>
  );
}
