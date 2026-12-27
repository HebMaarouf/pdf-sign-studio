import * as pdfjsLib from 'pdfjs-dist';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import type { PageSize } from '../types';

pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

export type { PDFDocumentProxy };

/** Opens a PDF with pdf.js and reads every page's size in PDF points. */
export async function openPdf(bytes: Uint8Array): Promise<{ pdf: PDFDocumentProxy; pages: PageSize[] }> {
   // pdf.js transfers the buffer to its worker, so give it a copy and keep the original for export.
   const pdf = await pdfjsLib.getDocument({ data: bytes.slice() }).promise;
   const pages: PageSize[] = [];
   for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale: 1 });
      pages.push({ width: viewport.width, height: viewport.height });
   }
   return { pdf, pages };
}
