import { configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector, useStore } from 'react-redux';
import documentReducer from './documentSlice';
import editorReducer from './editorSlice';
import fieldsReducer from './fieldsSlice';

export const store = configureStore({
   reducer: {
      document: documentReducer,
      editor: editorReducer,
      fields: fieldsReducer,
   },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
export const useAppStore = useStore.withTypes<typeof store>();
