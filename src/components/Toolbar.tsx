import { useRef, useState } from 'react';
import { getDocumentBytes } from '../pdf/documentBytes';
import { useI18n } from '../hooks/useI18n';
import { useAppDispatch, useAppSelector } from '../store';
import { MAX_ZOOM, MIN_ZOOM, ZOOM_STEP, languageChanged, modeChanged, zoomChanged } from '../store/editorSlice';
import { documentFailed } from '../store/documentSlice';
import { redo, selectCanRedo, selectCanUndo, selectFields, undo } from '../store/fieldsSlice';

interface Props {
   onOpenFile: (file: File) => void;
   onOpenSample: () => void;
}

export function Toolbar({ onOpenFile, onOpenSample }: Props) {
   const dispatch = useAppDispatch();
   const { t, lang } = useI18n();
   const doc = useAppSelector((s) => s.document);
   const { mode, zoom } = useAppSelector((s) => s.editor);
   const fields = useAppSelector(selectFields);
   const canUndo = useAppSelector(selectCanUndo);
   const canRedo = useAppSelector(selectCanRedo);
   const fileInput = useRef<HTMLInputElement>(null);
   const [exporting, setExporting] = useState(false);
   const ready = doc.status === 'ready';

   const download = async () => {
      const bytes = getDocumentBytes();
      if (!bytes) return;
      setExporting(true);
      try {
         const { buildSignedPdf, downloadPdf, signedFileName } = await import('../pdf/exportPdf');
         downloadPdf(await buildSignedPdf(bytes, fields), signedFileName(doc.name));
      } catch (err) {
         console.error(err);
         dispatch(documentFailed('errExport'));
      } finally {
         setExporting(false);
      }
   };

   return (
      <header className="toolbar">
         <div className="brand">
            <span className="brand__mark" aria-hidden="true">✍</span>
            <span>Sign Studio</span>
         </div>
         {ready && (
            <span className="toolbar__file" title={doc.name} dir="auto">
               {doc.name}
            </span>
         )}

         <div className="toolbar__group">
            <button className="btn btn--ghost" onClick={() => fileInput.current?.click()}>
               {t('openPdf')}
            </button>
            <button className="btn btn--ghost" onClick={onOpenSample}>
               {t('sample')}
            </button>
            <input
               ref={fileInput}
               type="file"
               accept="application/pdf,.pdf"
               hidden
               onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onOpenFile(file);
                  e.target.value = '';
               }}
            />
         </div>

         {ready && (
            <>
               <div className="toolbar__group" aria-label={t('zoom')}>
                  <button className="btn btn--icon" onClick={() => dispatch(zoomChanged(zoom - ZOOM_STEP))} disabled={zoom <= MIN_ZOOM} aria-label={t('zoomOut')}>
                     −
                  </button>
                  <span className="zoom">{Math.round(zoom * 100)}%</span>
                  <button className="btn btn--icon" onClick={() => dispatch(zoomChanged(zoom + ZOOM_STEP))} disabled={zoom >= MAX_ZOOM} aria-label={t('zoomIn')}>
                     +
                  </button>
               </div>

               {mode === 'design' && (
                  <div className="toolbar__group">
                     <button className="btn btn--icon" onClick={() => dispatch(undo())} disabled={!canUndo} aria-label={t('undo')} title={t('undo')}>
                        ↶
                     </button>
                     <button className="btn btn--icon" onClick={() => dispatch(redo())} disabled={!canRedo} aria-label={t('redo')} title={t('redo')}>
                        ↷
                     </button>
                  </div>
               )}
            </>
         )}

         <span className="spacer" />

         {ready && (
            <>
               <div className="segmented" role="radiogroup" aria-label={t('mode')}>
                  <button role="radio" aria-checked={mode === 'design'} className={mode === 'design' ? 'is-active' : ''} onClick={() => dispatch(modeChanged('design'))}>
                     {t('design')}
                  </button>
                  <button role="radio" aria-checked={mode === 'sign'} className={mode === 'sign' ? 'is-active' : ''} onClick={() => dispatch(modeChanged('sign'))}>
                     {t('sign')}
                  </button>
               </div>

               <button className="btn btn--primary" onClick={download} disabled={exporting}>
                  {exporting ? t('preparing') : t('download')}
               </button>
            </>
         )}

         <button
            className="btn btn--ghost lang-switch"
            onClick={() => dispatch(languageChanged(lang === 'ar' ? 'en' : 'ar'))}
            aria-label={t('otherLanguageAria')}
            lang={lang === 'ar' ? 'en' : 'ar'}
         >
            {t('otherLanguage')}
         </button>
      </header>
   );
}
