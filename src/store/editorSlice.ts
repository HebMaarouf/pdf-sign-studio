import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { initialLanguage, type Lang } from '../i18n';
import type { FieldType, Mode, Signer } from '../types';
import { clamp } from '../utils/geometry';

export const SIGNER_COLORS = ['#2563eb', '#d97706', '#059669', '#db2777'];
export const MIN_ZOOM = 0.5;
export const MAX_ZOOM = 2;
export const ZOOM_STEP = 0.25;

interface EditorState {
   mode: Mode;
   zoom: number;
   activeTool: FieldType | null;
   selectedId: string | null;
   signers: Signer[];
   /** In design mode: who new fields belong to. In sign mode: who is signing now. */
   activeSignerId: string;
   language: Lang;
}

const initialState: EditorState = {
   mode: 'design',
   zoom: 1,
   activeTool: null,
   selectedId: null,
   signers: [
      // Empty names show a translated default (Client, Company) until the user types one.
      { id: 's1', name: '', color: SIGNER_COLORS[0] },
      { id: 's2', name: '', color: SIGNER_COLORS[1] },
   ],
   activeSignerId: 's1',
   language: initialLanguage(),
};

const editorSlice = createSlice({
   name: 'editor',
   initialState,
   reducers: {
      modeChanged(state, action: PayloadAction<Mode>) {
         state.mode = action.payload;
         state.activeTool = null;
         state.selectedId = null;
      },
      zoomChanged(state, action: PayloadAction<number>) {
         state.zoom = clamp(action.payload, MIN_ZOOM, MAX_ZOOM);
      },
      toolSelected(state, action: PayloadAction<FieldType | null>) {
         state.activeTool = action.payload;
      },
      fieldSelected(state, action: PayloadAction<string | null>) {
         state.selectedId = action.payload;
      },
      signerAdded(state) {
         if (state.signers.length >= SIGNER_COLORS.length) return;
         const n = state.signers.length + 1;
         const signer = { id: `s${Date.now()}`, name: '', color: SIGNER_COLORS[n - 1] };
         state.signers.push(signer);
         state.activeSignerId = signer.id;
      },
      signerRenamed(state, action: PayloadAction<{ id: string; name: string }>) {
         const signer = state.signers.find((s) => s.id === action.payload.id);
         if (signer) signer.name = action.payload.name;
      },
      activeSignerChanged(state, action: PayloadAction<string>) {
         state.activeSignerId = action.payload;
      },
      languageChanged(state, action: PayloadAction<Lang>) {
         state.language = action.payload;
      },
      editorReset(state) {
         state.mode = 'design';
         state.activeTool = null;
         state.selectedId = null;
      },
   },
});

export const {
   modeChanged,
   zoomChanged,
   toolSelected,
   fieldSelected,
   signerAdded,
   signerRenamed,
   activeSignerChanged,
   languageChanged,
   editorReset,
} = editorSlice.actions;

export default editorSlice.reducer;
