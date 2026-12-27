import { useCallback, useRef, useState } from 'react';
import { openPdf, type PDFDocumentProxy } from '../pdf/pdfjs';
import { setDocumentBytes } from '../pdf/documentBytes';
import { useAppDispatch, useAppStore } from '../store';
import { documentFailed, documentLoaded, documentLoading } from '../store/documentSlice';
import { editorReset } from '../store/editorSlice';
import { fieldsReset } from '../store/fieldsSlice';
import type { Field } from '../types';

const MAX_FILE_SIZE = 25 * 1024 * 1024;

export function useDocumentLoader() {
   const dispatch = useAppDispatch();
   const store = useAppStore();
   const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
   const pdfRef = useRef<PDFDocumentProxy | null>(null);

   const load = useCallback(
      async (bytes: Uint8Array, name: string, fields: Field[] = []) => {
         dispatch(documentLoading());
         try {
            const { pdf: next, pages } = await openPdf(bytes);
            void pdfRef.current?.destroy();
            pdfRef.current = next;
            setDocumentBytes(bytes);
            setPdf(next);
            dispatch(documentLoaded({ name, pages }));
            dispatch(fieldsReset(fields));
            dispatch(editorReset());
         } catch {
            dispatch(documentFailed('This file could not be opened. Is it a valid, unlocked PDF?'));
         }
      },
      [dispatch],
   );

   const openFile = useCallback(
      async (file: File) => {
         if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
            dispatch(documentFailed('Please choose a PDF file.'));
            return;
         }
         if (file.size > MAX_FILE_SIZE) {
            dispatch(documentFailed('That file is larger than 25 MB.'));
            return;
         }
         await load(new Uint8Array(await file.arrayBuffer()), file.name);
      },
      [dispatch, load],
   );

   const openSample = useCallback(async () => {
      // pdf-lib is only loaded when it is needed (sample or export), keeping the first load small.
      const { createSampleDocument } = await import('../pdf/samplePdf');
      const { bytes, fields } = await createSampleDocument(store.getState().editor.signers);
      await load(bytes, 'sample-agreement.pdf', fields);
   }, [load, store]);

   return { pdf, openFile, openSample };
}
