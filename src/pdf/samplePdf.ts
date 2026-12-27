import { PDFDocument, StandardFonts, rgb, type PDFFont } from 'pdf-lib';
import type { Field, FieldType, Signer } from '../types';

const A4 = { width: 595.28, height: 841.89 };
const TEXT = rgb(0.15, 0.17, 0.22);
const MUTED = rgb(0.45, 0.48, 0.55);

const SECTIONS: [string, string][] = [
   [
      '1. Scope of work',
      'The Company will design and build a responsive website for the Client, including up to eight pages, a contact form and a content management area. The Client will provide all text and images before development starts.',
   ],
   [
      '2. Timeline',
      'Work starts on the date this agreement is signed and is expected to take six weeks. Each milestone is reviewed with the Client before the next one begins.',
   ],
   [
      '3. Payment',
      'The total fee is USD 3,000, paid in three equal parts: on signing, at design approval and at launch. Invoices are due within 14 days.',
   ],
   [
      '4. Revisions',
      'Each milestone includes two rounds of revisions. Additional changes are billed at the hourly rate agreed in writing.',
   ],
   [
      '5. Ownership',
      'Once full payment is received, the Client owns the final website design and content. The Company may show the project in its portfolio.',
   ],
   [
      '6. Termination',
      "Either party may end this agreement with 14 days' written notice. Work completed up to that date will be paid for.",
   ],
];

function wrap(text: string, font: PDFFont, size: number, maxWidth: number) {
   const lines: string[] = [];
   let line = '';
   for (const word of text.split(' ')) {
      const next = line ? `${line} ${word}` : word;
      if (font.widthOfTextAtSize(next, size) > maxWidth && line) {
         lines.push(line);
         line = word;
      } else line = next;
   }
   if (line) lines.push(line);
   return lines;
}

/**
 * Creates a two-page demo agreement in the browser, plus fields already placed for two signers.
 * Positions below are written top-down in points and converted to normalized coordinates.
 */
export async function createSampleDocument(signers: Signer[]): Promise<{ bytes: Uint8Array; fields: Field[] }> {
   const doc = await PDFDocument.create();
   doc.setTitle('Website Development Agreement (sample)');
   const font = await doc.embedFont(StandardFonts.Helvetica);
   const bold = await doc.embedFont(StandardFonts.HelveticaBold);
   const { width: W, height: H } = A4;
   const left = 60;
   const maxWidth = W - left * 2;
   const text = (page: ReturnType<typeof doc.addPage>, s: string, x: number, top: number, size: number, f = font, color = TEXT) =>
      page.drawText(s, { x, y: H - top, size, font: f, color });
   const line = (page: ReturnType<typeof doc.addPage>, x1: number, x2: number, top: number) =>
      page.drawLine({ start: { x: x1, y: H - top }, end: { x: x2, y: H - top }, thickness: 0.8, color: MUTED });

   // Page 1: the terms.
   const p1 = doc.addPage([W, H]);
   text(p1, 'Website Development Agreement', left, 90, 22, bold);
   text(p1, 'Between the Client and the Company named on page 2.', left, 115, 11, font, MUTED);
   let top = 160;
   for (const [heading, body] of SECTIONS) {
      text(p1, heading, left, top, 12.5, bold);
      top += 20;
      for (const l of wrap(body, font, 11, maxWidth)) {
         text(p1, l, left, top, 11);
         top += 16;
      }
      top += 16;
   }
   text(p1, 'Sample document generated in the browser for this demo.', left, H - 50, 9, font, MUTED);

   // Page 2: signatures.
   const p2 = doc.addPage([W, H]);
   text(p2, 'Signatures', left, 90, 20, bold);
   text(p2, 'By signing below, both parties agree to the terms of this agreement.', left, 120, 11);
   p2.drawRectangle({ x: left, y: H - 182, width: 14, height: 14, borderColor: MUTED, borderWidth: 0.8 });
   text(p2, 'I have read and agree to the terms above.', left + 24, 179, 11);

   text(p2, 'Client', left, 240, 13, bold);
   line(p2, left, left + 210, 310);
   text(p2, 'Signature', left, 324, 9, font, MUTED);
   line(p2, 320, 480, 310);
   text(p2, 'Date', 320, 324, 9, font, MUTED);
   line(p2, left, left + 210, 370);
   text(p2, 'Full name', left, 384, 9, font, MUTED);

   text(p2, 'Company', left, 450, 13, bold);
   line(p2, left, left + 210, 520);
   text(p2, 'Signature', left, 534, 9, font, MUTED);
   line(p2, 320, 480, 520);
   text(p2, 'Date', 320, 534, 9, font, MUTED);

   const bytes = await doc.save();

   const [client, company] = signers;
   let n = 0;
   const field = (type: FieldType, signer: Signer, x: number, topPt: number, w: number, h: number, required = true): Field => ({
      id: `sample-${++n}`,
      page: 1,
      type,
      signerId: signer.id,
      required,
      rect: { x: x / W, y: topPt / H, w: w / W, h: h / H },
   });

   const fields: Field[] = [
      field('checkbox', client, left, 168, 14, 14),
      field('signature', client, left, 262, 210, 46),
      field('date', client, 320, 288, 160, 20),
      field('text', client, left, 348, 210, 20),
      field('signature', company, left, 472, 210, 46),
      field('date', company, 320, 498, 160, 20),
   ];

   return { bytes, fields };
}
