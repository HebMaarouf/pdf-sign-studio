# Sign Studio: PDF signing in the browser

Open any PDF, place signature, initials, date, text and checkbox fields for several signers, sign them, and download the signed file. Everything runs in the browser: the PDF never leaves your computer.

**Live demo:** https://hebmaarouf.github.io/pdf-sign-studio/

Built with **React 19, TypeScript, Redux Toolkit, pdf.js and pdf-lib**.

## Features

- **Design mode:** pick a field type and click on a page to place it. Drag to move, use the corner handle to resize, assign it to a signer and mark it required.
- **Multiple signers:** each signer has a colour; rename them or add up to four.
- **Sign mode:** switch to a signer and fill only their fields. Draw or type a signature, click a date to fill in today, type into text fields, tick checkboxes. A progress bar and a "Next field" button guide the signer.
- **Download signed PDF:** values are burned into the original file with pdf-lib. Text in Arabic or any non-Latin script is drawn by the browser (joined letters, right-to-left) and embedded, since the standard PDF fonts only cover Latin.
- **Undo / redo** for every layout change, plus keyboard shortcuts (Delete, arrows to nudge, Ctrl+Z / Ctrl+Y, Esc).
- **Zoom** from 50% to 200%. Fields never drift.
- **Arabic and English interface** with full right-to-left layout, a language switch that is remembered, and Arabic dates. The PDF page itself is never mirrored.
- **Lazy page rendering:** pages are drawn with pdf.js only when they scroll near the screen.
- **Sample agreement** generated in the browser, with fields already placed, to try it in one click.

## How field positions work

Every field is stored in **normalized coordinates**: `x`, `y`, `width` and `height` are fractions (0–1) of the page's size, measured from the top-left corner.

```ts
interface NormRect { x: number; y: number; w: number; h: number } // 0–1
```

- **On screen**, these map straight to CSS percentages (`left: x * 100%`), so a field stays in the same place at any zoom, screen density or window size, with no recalculation.
- **On export**, they are multiplied by each page's real size in PDF points, and the y-axis is flipped, because PDF coordinates start at the bottom-left (`toPdfRect` in `src/utils/geometry.ts`).
- **New fields** get default sizes in real points (a signature is 170 × 46 pt), so they look the same on A4, Letter or any custom page.

## Architecture

```
src/
  store/        Redux Toolkit slices
    fieldsSlice   fields + undo/redo history (signing values are not recorded)
    editorSlice   mode, zoom, active tool, selection, signers
    documentSlice file name, page sizes, loading state
  pdf/          pdf.js loading, pdf-lib export, sample document
  components/   Toolbar, Sidebar, PageView, FieldBox, PropertiesPanel, SignatureDialog
  hooks/        document loading, keyboard shortcuts
  utils/        geometry (pure functions, unit tested)
```

Choices worth noting:

- **Drag performance:** while a field is dragged, its preview lives in local component state; Redux is updated once on release. That gives one undo step per move and no store updates on every mouse move.
- **Undo keeps signatures:** undoing a layout change restores positions but keeps values already filled in.
- **PDF bytes stay outside Redux:** the original file is large and not serializable, so it lives in a small module and is only read again on export.

## Run it locally

```bash
npm install
npm run dev     # start the dev server
npm test        # unit tests (Vitest)
npm run build   # type-check and production build
```

Pushing to `main` runs the tests, builds the site and publishes it to GitHub Pages (`.github/workflows/deploy.yml`).

## Limitations

- Rotated PDF pages are not handled on export yet.
- Encrypted or password-protected PDFs cannot be opened.
- This is a demo: the signatures are images, not cryptographic digital signatures.
