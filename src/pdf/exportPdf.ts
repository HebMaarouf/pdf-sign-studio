import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib';
import type { Field } from '../types';
import { toPdfRect } from '../utils/geometry';

const INK = rgb(0.08, 0.12, 0.23);

/** Largest font size (up to the field's height) at which the text still fits its width. */
function fitFontSize(text: string, font: PDFFont, width: number, height: number) {
   let size = Math.min(height * 0.7, 14);
   while (size > 4 && font.widthOfTextAtSize(text, size) > width - 4) size -= 0.5;
   return size;
}

/** Standard PDF fonts only cover Latin (WinAnsi) characters. */
function canEncode(font: PDFFont, text: string) {
   try {
      font.encodeText(text);
      return true;
   } catch {
      return false;
   }
}

const RTL = /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufeff]/;
const PX_PER_PT = 4;

/**
 * Draws text with the browser's own fonts into a PNG the size of the field. Used for text
 * the standard PDF fonts cannot encode, such as Arabic: the browser handles joined letters
 * and right-to-left order, which pdf-lib does not.
 */
function renderTextImage(text: string, width: number, height: number): string {
   const canvas = document.createElement('canvas');
   canvas.width = Math.ceil(width * PX_PER_PT);
   canvas.height = Math.ceil(height * PX_PER_PT);
   const ctx = canvas.getContext('2d')!;
   const pad = 2 * PX_PER_PT;
   const family = "'Segoe UI', Tahoma, Arial, sans-serif";
   let size = Math.min(height * 0.7, 14) * PX_PER_PT;
   ctx.font = `${size}px ${family}`;
   while (size > 4 * PX_PER_PT && ctx.measureText(text).width > canvas.width - pad * 2) {
      size -= 0.5 * PX_PER_PT;
      ctx.font = `${size}px ${family}`;
   }
   const rtl = RTL.test(text);
   ctx.direction = rtl ? 'rtl' : 'ltr';
   ctx.textAlign = rtl ? 'right' : 'left';
   ctx.textBaseline = 'middle';
   ctx.fillStyle = 'rgb(20, 31, 59)';
   ctx.fillText(text, rtl ? canvas.width - pad : pad, canvas.height / 2);
   return canvas.toDataURL('image/png');
}

function drawCheck(page: PDFPage, r: ReturnType<typeof toPdfRect>) {
   const t = Math.max(1, r.width * 0.1);
   page.drawLine({
      start: { x: r.x + r.width * 0.2, y: r.y + r.height * 0.5 },
      end: { x: r.x + r.width * 0.42, y: r.y + r.height * 0.22 },
      thickness: t,
      color: INK,
   });
   page.drawLine({
      start: { x: r.x + r.width * 0.42, y: r.y + r.height * 0.22 },
      end: { x: r.x + r.width * 0.82, y: r.y + r.height * 0.8 },
      thickness: t,
      color: INK,
   });
}

/**
 * Burns every filled field into the PDF. Normalized rectangles are converted with each
 * page's own size, so the result matches what was shown on screen at any zoom.
 */
export async function buildSignedPdf(bytes: Uint8Array, fields: Field[]): Promise<Uint8Array> {
   const doc = await PDFDocument.load(bytes);
   const font = await doc.embedFont(StandardFonts.Helvetica);
   const pages = doc.getPages();

   for (const field of fields) {
      if (!field.value) continue;
      const page = pages[field.page];
      if (!page) continue;
      const r = toPdfRect(field.rect, page.getSize());

      switch (field.type) {
         case 'signature':
         case 'initials': {
            const image = await doc.embedPng(field.value);
            const scale = Math.min(r.width / image.width, r.height / image.height);
            const w = image.width * scale;
            const h = image.height * scale;
            page.drawImage(image, { x: r.x + (r.width - w) / 2, y: r.y + (r.height - h) / 2, width: w, height: h });
            break;
         }
         case 'text':
         case 'date': {
            if (!canEncode(font, field.value)) {
               const image = await doc.embedPng(renderTextImage(field.value, r.width, r.height));
               page.drawImage(image, { x: r.x, y: r.y, width: r.width, height: r.height });
               break;
            }
            const size = fitFontSize(field.value, font, r.width, r.height);
            page.drawText(field.value, { x: r.x + 2, y: r.y + (r.height - size) / 2 + size * 0.22, size, font, color: INK });
            break;
         }
         case 'checkbox':
            if (field.value === 'true') drawCheck(page, r);
            break;
      }
   }

   return doc.save();
}

export function downloadPdf(bytes: Uint8Array, fileName: string) {
   const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: 'application/pdf' }));
   const a = document.createElement('a');
   a.href = url;
   a.download = fileName;
   a.click();
   setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function signedFileName(name: string) {
   return `${name.replace(/\.pdf$/i, '') || 'document'}-signed.pdf`;
}
