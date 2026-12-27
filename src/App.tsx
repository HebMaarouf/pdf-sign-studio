import { useCallback, useRef, useState, type DragEvent } from 'react';
import { DocumentView } from './components/DocumentView';
import { EmptyState } from './components/EmptyState';
import { PropertiesPanel } from './components/PropertiesPanel';
import { Sidebar } from './components/Sidebar';
import { SignatureDialog } from './components/SignatureDialog';
import { Toolbar } from './components/Toolbar';
import { useDocumentLoader } from './hooks/useDocumentLoader';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { useAppDispatch, useAppSelector } from './store';
import { errorDismissed } from './store/documentSlice';
import type { Field } from './types';

export default function App() {
   const dispatch = useAppDispatch();
   const { pdf, openFile, openSample } = useDocumentLoader();
   const { status, error } = useAppSelector((s) => s.document);
   const signers = useAppSelector((s) => s.editor.signers);
   const [signingField, setSigningField] = useState<Field | null>(null);
   const [dragging, setDragging] = useState(false);
   const fileInput = useRef<HTMLInputElement>(null);
   useKeyboardShortcuts();

   const ready = status === 'ready' && pdf;
   const closeDialog = useCallback(() => setSigningField(null), []);

   const onDrop = (e: DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) void openFile(file);
   };

   return (
      <div
         className={`app${ready ? '' : ' app--empty'}`}
         onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
         }}
         onDragLeave={(e) => e.currentTarget === e.target && setDragging(false)}
         onDrop={onDrop}
      >
         <Toolbar onOpenFile={(f) => void openFile(f)} onOpenSample={() => void openSample()} />

         {error && (
            <div className="alert" role="alert">
               {error}
               <button className="btn btn--ghost btn--small" onClick={() => dispatch(errorDismissed())}>
                  Dismiss
               </button>
            </div>
         )}

         {ready ? (
            <div className="workspace">
               <Sidebar onRequestSignature={setSigningField} />
               <main className="viewer">
                  <DocumentView pdf={pdf} onRequestSignature={setSigningField} />
               </main>
               <PropertiesPanel />
            </div>
         ) : (
            <>
               <EmptyState loading={status === 'loading'} onPickFile={() => fileInput.current?.click()} onOpenSample={() => void openSample()} />
               <input
                  ref={fileInput}
                  type="file"
                  accept="application/pdf,.pdf"
                  hidden
                  onChange={(e) => {
                     const file = e.target.files?.[0];
                     if (file) void openFile(file);
                     e.target.value = '';
                  }}
               />
            </>
         )}

         {dragging && <div className="dropzone">Drop the PDF to open it</div>}

         {signingField && (
            <SignatureDialog
               field={signingField}
               signerName={signers.find((s) => s.id === signingField.signerId)?.name ?? ''}
               onClose={closeDialog}
            />
         )}
      </div>
   );
}
