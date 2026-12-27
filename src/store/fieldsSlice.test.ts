import { describe, expect, it } from 'vitest';
import type { Field } from '../types';
import reducer, { fieldAdded, fieldRemoved, fieldUpdated, fieldValueSet, fieldsReset, redo, undo, type FieldsState } from './fieldsSlice';

const field = (id: string, x = 0.1): Field => ({
   id,
   page: 0,
   type: 'signature',
   signerId: 's1',
   required: true,
   rect: { x, y: 0.1, w: 0.2, h: 0.05 },
});

const run = (...actions: Parameters<typeof reducer>[1][]) =>
   actions.reduce<FieldsState>((state, action) => reducer(state, action), reducer(undefined, { type: 'init' }));

describe('fields history', () => {
   it('undoes and redoes design changes', () => {
      let s = run(fieldAdded(field('a')), fieldUpdated({ id: 'a', changes: { rect: { x: 0.5, y: 0.5, w: 0.2, h: 0.05 } } }));
      expect(s.present[0].rect.x).toBe(0.5);

      s = reducer(s, undo());
      expect(s.present[0].rect.x).toBe(0.1);

      s = reducer(s, undo());
      expect(s.present).toHaveLength(0);

      s = reducer(reducer(s, redo()), redo());
      expect(s.present[0].rect.x).toBe(0.5);
   });

   it('clears the redo stack after a new change', () => {
      const s = run(fieldAdded(field('a')), undo(), fieldAdded(field('b')));
      expect(s.future).toHaveLength(0);
      expect(s.present.map((f) => f.id)).toEqual(['b']);
   });

   it('does not record signing values in history', () => {
      const s = run(fieldAdded(field('a')), fieldValueSet({ id: 'a', value: 'data:image/png;base64,xx' }));
      expect(s.past).toHaveLength(1);
   });

   it('keeps filled-in values when undoing a layout change', () => {
      let s = run(
         fieldAdded(field('a')),
         fieldUpdated({ id: 'a', changes: { required: false } }),
         fieldValueSet({ id: 'a', value: 'Heba' }),
      );
      s = reducer(s, undo());
      expect(s.present[0].required).toBe(true);
      expect(s.present[0].value).toBe('Heba');
   });

   it('ignores updates and removals of unknown fields', () => {
      const s = run(fieldsReset([field('a')]), fieldUpdated({ id: 'zzz', changes: { required: false } }), fieldRemoved('zzz'));
      expect(s.past).toHaveLength(0);
   });
});
