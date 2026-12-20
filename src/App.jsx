import { useState } from 'react';
import Header from './components/Header.jsx';
import DropZone from './components/DropZone.jsx';
import FileList from './components/FileList.jsx';
import PdfPreview from './components/PdfPreview.jsx';
import ConversionSettings from './components/ConversionSettings/index.jsx';
import ProgressBar from './components/ProgressBar.jsx';
import ConversionResult from './components/ConversionResult.jsx';
import ErrorMessage from './components/ErrorMessage.jsx';
import { usePdfFiles } from './hooks/usePdfFiles.js';
import { useConversionSettings } from './hooks/useConversionSettings.js';
import { useConversion } from './hooks/useConversion.js';
import { revealOutput } from './services/fileService.js';
import { CONVERSION_STATUS, FILE_STATUS } from './utils/constants.js';
import ImageToPdf from './components/ImageToPdf.jsx';

function App() {
  const [mode, setMode] = useState('pdf-to-images');
  const {
    files,
    addFiles,
    removeFile,
    clearFiles,
    togglePage,
    selectAllPages,
    deselectAllPages,
  } = usePdfFiles();
  const { settings, updateSettings } = useConversionSettings();
  const conversion = useConversion();

  const hasFiles = files.length > 0;
  const readyFiles = files.filter((entry) => entry.status === FILE_STATUS.READY);
  const totalSelectedPages = readyFiles.reduce(
    (sum, entry) => sum + (entry.selectedPages?.size ?? 0),
    0,
  );

  const isRunning = conversion.status === CONVERSION_STATUS.RUNNING;
  const isSuccess = conversion.status === CONVERSION_STATUS.SUCCESS;
  const convertDisabled = isRunning || readyFiles.length === 0 || totalSelectedPages === 0;

  const handleConvert = () => {
    conversion.startConversion(readyFiles, settings);
  };

  const handleConvertAnother = () => {
    conversion.resetConversion();
    clearFiles();
  };

  return (
    <div className="flex h-screen flex-col bg-background">
      <Header />

      <main className="flex flex-1 justify-center overflow-y-auto px-8 py-10">
        <div className="flex w-full max-w-4xl flex-col gap-5">
          <div className="grid grid-cols-2 rounded-xl border border-border bg-background-surface p-1">
            <button type="button" onClick={() => setMode('pdf-to-images')} className={`rounded-lg px-3 py-2.5 text-sm font-medium ${mode === 'pdf-to-images' ? 'bg-accent text-background' : 'text-text-secondary hover:text-text-primary'}`}>PDF to images</button>
            <button type="button" onClick={() => setMode('images-to-pdf')} className={`rounded-lg px-3 py-2.5 text-sm font-medium ${mode === 'images-to-pdf' ? 'bg-accent text-background' : 'text-text-secondary hover:text-text-primary'}`}>Images to PDF</button>
          </div>
          {mode === 'images-to-pdf' ? <ImageToPdf /> : <>
          {isSuccess && conversion.result && (
            <ConversionResult
              totalConverted={conversion.result.totalConverted}
              totalPages={conversion.result.totalPages}
              hasErrors={conversion.result.errors.length > 0}
              outputMode={conversion.outputMode}
              fileBreakdown={conversion.result.fileBreakdown}
              onReveal={() => revealOutput(conversion.outputPath, conversion.outputMode)}
              onConvertAnother={handleConvertAnother}
            />
          )}

          {!isSuccess && (
            <>
              <div
                className={`flex flex-col gap-5 transition-opacity ${
                  isRunning ? 'pointer-events-none opacity-50' : ''
                }`}
              >
                <DropZone onFilesSelected={addFiles} hasFiles={hasFiles} />
                <FileList files={files} onRemove={removeFile} />

                {readyFiles.map((entry) => (
                  <PdfPreview
                    key={entry.id}
                    entry={entry}
                    onTogglePage={(pageNumber) => togglePage(entry.id, pageNumber)}
                    onSelectAll={() => selectAllPages(entry.id)}
                    onDeselectAll={() => deselectAllPages(entry.id)}
                  />
                ))}

                {readyFiles.length > 0 && (
                  <ConversionSettings settings={settings} onUpdate={updateSettings} />
                )}
              </div>

              {isRunning && (
                <ProgressBar
                  completed={conversion.completedPages}
                  total={conversion.totalPages}
                  currentFileName={conversion.currentFileName}
                  currentPageNumber={conversion.currentPageNumber}
                />
              )}

              {conversion.status === CONVERSION_STATUS.ERROR && (
                <ErrorMessage
                  title="Conversion Failed"
                  message={conversion.errorMessage}
                />
              )}

              {readyFiles.length > 0 && !isRunning && (
                <button
                  type="button"
                  disabled={convertDisabled}
                  onClick={handleConvert}
                  className="w-full rounded-xl bg-accent py-3 text-sm font-semibold text-background transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:bg-border disabled:text-text-muted"
                >
                  Convert PDF
                </button>
              )}
            </>
          )}
          </>}
        </div>
      </main>
    </div>
  );
}

export default App;
