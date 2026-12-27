import { useCallback, useEffect, useRef, useState, type DragEvent } from 'react';
import { DocumentView } from './components/DocumentView';
import { EmptyState } from './components/EmptyState';
import { PropertiesPanel } from './components/PropertiesPanel';
import { Sidebar } from './components/Sidebar';
import { SignatureDialog } from './components/SignatureDialog';
import { Toolbar } from './components/Toolbar';
import { useDocumentLoader } from './hooks/useDocumentLoader';
import { useI18n } from './hooks/useI18n';
import { LANG_STORAGE_KEY } from './i18n';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { useAppDispatch, useAppSelector } from './store';
import { errorDismissed } from './store/documentSlice';
import type { Field } from './types';

export default function App() {
   const dispatch = useAppDispatch();
   const { pdf, openFile, openSample } = useDocumentLoader();
   const { status, error } = useAppSelector((s) => s.document);
   const { t, lang, signerName } = useI18n();
   const [signingField, setSigningField] = useState<Field | null>(null);
   const [dragging, setDragging] = useState(false);
   const fileInput = useRef<HTMLInputElement>(null);
   useKeyboardShortcuts();

   // The whole interface follows the language: lang and dir on <html> flip the layout to RTL.
   useEffect(() => {
      document.documentElement.lang = lang;
      document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
      try {
         localStorage.setItem(LANG_STORAGE_KEY, lang);
      } catch {
         // Storage can be unavailable (private mode); the choice then lasts for this visit only.
      }
   }, [lang]);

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
               {t(error)}
               <button className="btn btn--ghost btn--small" onClick={() => dispatch(errorDismissed())}>
                  {t('dismiss')}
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

         {dragging && <div className="dropzone">{t('dropHere')}</div>}

         {signingField && (
            <SignatureDialog
               field={signingField}
               signerName={signerName(signingField.signerId)}
               onClose={closeDialog}
            />
         )}
      </div>
   );
}
