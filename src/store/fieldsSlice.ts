import { createSlice, current, type PayloadAction } from '@reduxjs/toolkit';
import type { Field } from '../types';

/**
 * Fields with undo/redo history. Design changes (add, move, resize, delete, settings) are
 * recorded; filling in values while signing is not, so undo never wipes a signature.
 */
export interface FieldsState {
   past: Field[][];
   present: Field[];
   future: Field[][];
}

const HISTORY_LIMIT = 100;

const initialState: FieldsState = { past: [], present: [], future: [] };

function commit(state: FieldsState) {
   state.past.push(current(state.present));
   if (state.past.length > HISTORY_LIMIT) state.past.shift();
   state.future = [];
}

/** Restores a snapshot's layout while keeping the values the user has already filled in. */
function withCurrentValues(snapshot: Field[], present: Field[]): Field[] {
   const values = new Map(present.map((f) => [f.id, f.value]));
   return snapshot.map((f) => ({ ...f, value: values.get(f.id) }));
}

const fieldsSlice = createSlice({
   name: 'fields',
   initialState,
   reducers: {
      fieldsReset: (_state, action: PayloadAction<Field[]>) => ({ past: [], present: action.payload, future: [] }),
      fieldAdded(state, action: PayloadAction<Field>) {
         commit(state);
         state.present.push(action.payload);
      },
      fieldUpdated(state, action: PayloadAction<{ id: string; changes: Partial<Omit<Field, 'id' | 'value'>> }>) {
         const field = state.present.find((f) => f.id === action.payload.id);
         if (!field) return;
         commit(state);
         const target = state.present.find((f) => f.id === action.payload.id)!;
         Object.assign(target, action.payload.changes);
      },
      fieldRemoved(state, action: PayloadAction<string>) {
         if (!state.present.some((f) => f.id === action.payload)) return;
         commit(state);
         state.present = state.present.filter((f) => f.id !== action.payload);
      },
      fieldValueSet(state, action: PayloadAction<{ id: string; value?: string }>) {
         const field = state.present.find((f) => f.id === action.payload.id);
         if (field) field.value = action.payload.value;
      },
      valuesCleared(state) {
         state.present.forEach((f) => {
            delete f.value;
         });
      },
      undo(state) {
         const previous = state.past.pop();
         if (!previous) return;
         const now = current(state.present);
         state.future.unshift(now);
         state.present = withCurrentValues(previous, now);
      },
      redo(state) {
         const next = state.future.shift();
         if (!next) return;
         const now = current(state.present);
         state.past.push(now);
         state.present = withCurrentValues(next, now);
      },
   },
});

export const { fieldsReset, fieldAdded, fieldUpdated, fieldRemoved, fieldValueSet, valuesCleared, undo, redo } =
   fieldsSlice.actions;

export const selectFields = (s: { fields: FieldsState }) => s.fields.present;
export const selectCanUndo = (s: { fields: FieldsState }) => s.fields.past.length > 0;
export const selectCanRedo = (s: { fields: FieldsState }) => s.fields.future.length > 0;

export default fieldsSlice.reducer;
