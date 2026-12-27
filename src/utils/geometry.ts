import type { FieldType, NormRect, PageSize } from '../types';

/** Smallest field size, as a fraction of the page. */
export const MIN_SIZE = 0.015;

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Keeps a rectangle inside the page and no smaller than MIN_SIZE. */
export function clampRect(r: NormRect): NormRect {
   const w = clamp(r.w, MIN_SIZE, 1);
   const h = clamp(r.h, MIN_SIZE, 1);
   return { x: clamp(r.x, 0, 1 - w), y: clamp(r.y, 0, 1 - h), w, h };
}

export function moveRect(r: NormRect, dx: number, dy: number): NormRect {
   return clampRect({ ...r, x: r.x + dx, y: r.y + dy });
}

/** Resizes from the bottom-right corner; the top-left corner stays put. */
export function resizeRect(r: NormRect, dw: number, dh: number): NormRect {
   return {
      ...r,
      w: clamp(r.w + dw, MIN_SIZE, 1 - r.x),
      h: clamp(r.h + dh, MIN_SIZE, 1 - r.y),
   };
}

/** A rectangle of the given size centred on a point, kept inside the page. */
export function rectAround(cx: number, cy: number, w: number, h: number): NormRect {
   return clampRect({ x: cx - w / 2, y: cy - h / 2, w, h });
}

/** Converts a client (mouse) position into normalized coordinates of an element's box. */
export function pointToNormalized(
   clientX: number,
   clientY: number,
   box: { left: number; top: number; width: number; height: number },
) {
   return { x: (clientX - box.left) / box.width, y: (clientY - box.top) / box.height };
}

/**
 * Converts a normalized rectangle (top-left origin) into PDF points (bottom-left origin),
 * which is what pdf-lib expects when drawing.
 */
export function toPdfRect(r: NormRect, page: PageSize) {
   return {
      x: r.x * page.width,
      y: page.height - (r.y + r.h) * page.height,
      width: r.w * page.width,
      height: r.h * page.height,
   };
}

/** Real-world default sizes in PDF points, so a new field looks the same on A4, Letter or any page. */
const DEFAULT_SIZE_PT: Record<FieldType, { w: number; h: number }> = {
   signature: { w: 170, h: 46 },
   initials: { w: 64, h: 40 },
   date: { w: 110, h: 22 },
   text: { w: 170, h: 22 },
   checkbox: { w: 16, h: 16 },
};

export function fieldSizeFor(type: FieldType, page: PageSize) {
   const size = DEFAULT_SIZE_PT[type];
   return { w: size.w / page.width, h: size.h / page.height };
}
