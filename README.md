# PDF Converter

A lightweight, offline desktop app for converting PDFs to images and images to PDF. Files are processed locally on your computer.

## Features

- Convert PDF pages to **PNG**, **JPG**, or **WEBP**.
- Choose which PDF pages to convert, across multiple PDF files.
- Set output resolution to **72, 150, 300, or 600 DPI**.
- Adjust JPG and WEBP quality with presets or a custom value. PNG output is lossless.
- Save converted pages in separate folders or export them in a ZIP archive.
- Combine multiple **PNG**, **JPG/JPEG**, and **WEBP** images into one PDF.
- Reorder image pages before creating a PDF. Each image is fitted to its own A4 page.
- Work offline; conversion does not upload files to a server.

## Run locally

### Requirements

- Node.js and npm
- Windows for the packaged installer and portable builds

### Install dependencies

```bash
npm install
```

### Run the desktop app in development

```bash
npm run electron:dev
```

This starts the Vite development server and launches the Electron desktop app. Use this command to test the complete app, including file dialogs and saving output. `npm run dev` starts only the web UI and does not provide the Electron file system bridge.

## Build

Build the web assets:

```bash
npm run build
```

Create Windows installer and portable packages:

```bash
npm run dist
```

Create only the Windows portable package:

```bash
npm run dist:portable
```

Electron Builder writes packaged files to `release/`.

## Usage

### PDF to images

1. Select **PDF to images**.
2. Add one or more PDF files by browsing or dragging them into the app.
3. Select the pages you want to convert.
4. Choose the output format, resolution, quality (for JPG/WEBP), and output style.
5. Select **Convert PDF**, then choose the output folder or ZIP file when prompted.

### Images to PDF

1. Select **Images to PDF**.
2. Add PNG, JPG/JPEG, or WEBP images.
3. Use the up and down buttons to arrange the page order; remove any image you do not need.
4. Select **Create PDF** and choose where to save the PDF.

The image-to-PDF workflow creates one A4 page per image and scales the image to fit while preserving its aspect ratio.

## Project structure

```text
electron/       Electron main process and CommonJS preload bridge
src/
  components/   React interface components
  hooks/        UI state and conversion workflows
  services/     PDF rendering, image encoding, and file operations
  styles/       Tailwind CSS entry and global styles
  utils/        Shared constants and helpers
public/         Static assets
build/          Electron Builder resources (such as the app icon)
```

## Technology

- React 18 and Vite
- Electron
- PDF.js for PDF loading and rendering
- JSZip for ZIP exports
- Tailwind CSS

## Privacy

PDF and image conversion runs locally in the desktop app. The app does not send source files to a remote service.

## License

MIT. See the `license` field in `package.json`.
