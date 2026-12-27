import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { PageSize } from '../types';

interface DocumentState {
   name: string;
   pages: PageSize[];
   status: 'empty' | 'loading' | 'ready' | 'error';
   error?: string;
}

const initialState: DocumentState = { name: '', pages: [], status: 'empty' };

const documentSlice = createSlice({
   name: 'document',
   initialState,
   reducers: {
      documentLoading(state) {
         state.status = 'loading';
         state.error = undefined;
      },
      documentLoaded(state, action: PayloadAction<{ name: string; pages: PageSize[] }>) {
         state.status = 'ready';
         state.name = action.payload.name;
         state.pages = action.payload.pages;
      },
      documentFailed(state, action: PayloadAction<string>) {
         state.status = state.pages.length ? 'ready' : 'error';
         state.error = action.payload;
      },
      errorDismissed(state) {
         state.error = undefined;
      },
   },
});

export const { documentLoading, documentLoaded, documentFailed, errorDismissed } = documentSlice.actions;
export default documentSlice.reducer;
