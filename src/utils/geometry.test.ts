import { describe, expect, it } from 'vitest';
import { MIN_SIZE, clampRect, fieldSizeFor, moveRect, pointToNormalized, rectAround, resizeRect, toPdfRect } from './geometry';

const A4 = { width: 595.28, height: 841.89 };

describe('normalized geometry', () => {
   it('keeps a rectangle inside the page', () => {
      expect(clampRect({ x: 0.9, y: -0.2, w: 0.3, h: 0.1 })).toEqual({ x: 0.7, y: 0, w: 0.3, h: 0.1 });
   });

   it('enforces a minimum size', () => {
      const r = clampRect({ x: 0.5, y: 0.5, w: 0, h: 0.001 });
      expect(r.w).toBe(MIN_SIZE);
      expect(r.h).toBe(MIN_SIZE);
   });

   it('moves without leaving the page', () => {
      expect(moveRect({ x: 0.1, y: 0.1, w: 0.2, h: 0.2 }, -0.5, 0.95)).toEqual({ x: 0, y: 0.8, w: 0.2, h: 0.2 });
   });

   it('resizes from the bottom-right corner and stops at the page edge', () => {
      expect(resizeRect({ x: 0.6, y: 0.6, w: 0.2, h: 0.2 }, 0.5, -0.5)).toEqual({ x: 0.6, y: 0.6, w: 0.4, h: MIN_SIZE });
   });

   it('centres a new field on the click point', () => {
      const r = rectAround(0.5, 0.5, 0.2, 0.1);
      expect(r.x).toBeCloseTo(0.4);
      expect(r.y).toBeCloseTo(0.45);
   });

   it('converts a mouse position to page fractions, independent of zoom', () => {
      const atZoom1 = pointToNormalized(160, 220, { left: 10, top: 20, width: 300, height: 400 });
      const atZoom2 = pointToNormalized(310, 420, { left: 10, top: 20, width: 600, height: 800 });
      expect(atZoom1).toEqual({ x: 0.5, y: 0.5 });
      expect(atZoom2).toEqual(atZoom1);
   });

   it('flips to the PDF bottom-left origin on export', () => {
      const r = toPdfRect({ x: 0.1, y: 0.1, w: 0.5, h: 0.2 }, { width: 600, height: 800 });
      expect(r).toEqual({ x: 60, y: 560, width: 300, height: 160 });
   });

   it('sizes new fields in real points, so they look the same on any page size', () => {
      const a4 = fieldSizeFor('signature', A4);
      const letter = fieldSizeFor('signature', { width: 612, height: 792 });
      expect(a4.w * A4.width).toBeCloseTo(letter.w * 612);
      expect(a4.h * A4.height).toBeCloseTo(letter.h * 792);
   });
});
