export type FieldType = 'signature' | 'initials' | 'date' | 'text' | 'checkbox';

/**
 * A rectangle in normalized page coordinates: every value is a fraction (0–1) of the
 * page's width or height, measured from the top-left corner. Because nothing is stored
 * in pixels, a field stays in exactly the same spot at any zoom level, screen density
 * or page size, and converts cleanly to PDF points on export.
 */
export interface NormRect {
   x: number;
   y: number;
   w: number;
   h: number;
}

export interface Field {
   id: string;
   /** 0-based page index. */
   page: number;
   type: FieldType;
   signerId: string;
   required: boolean;
   rect: NormRect;
   /** Text, a date string, 'true' for a ticked checkbox, or a PNG data URL for signatures. */
   value?: string;
}

export interface Signer {
   id: string;
   name: string;
   color: string;
}

/** Page size in PDF points (1/72 inch). */
export interface PageSize {
   width: number;
   height: number;
}

export type Mode = 'design' | 'sign';

export const FIELD_LABELS: Record<FieldType, string> = {
   signature: 'Signature',
   initials: 'Initials',
   date: 'Date',
   text: 'Text',
   checkbox: 'Checkbox',
};
