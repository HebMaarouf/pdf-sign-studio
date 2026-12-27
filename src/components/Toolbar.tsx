import { useRef, useState } from 'react';
import { getDocumentBytes } from '../pdf/documentBytes';
import { useAppDispatch, useAppSelector } from '../store';
import { MAX_ZOOM, MIN_ZOOM, ZOOM_STEP, modeChanged, zoomChanged } from '../store/editorSlice';
import { documentFailed } from '../store/documentSlice';
import { redo, selectCanRedo, selectCanUndo, selectFields, undo } from '../store/fieldsSlice';

interface Props {
   onOpenFile: (file: File) => void;
   onOpenSample: () => void;
}

export function Toolbar({ onOpenFile, onOpenSample }: Props) {
   const dispatch = useAppDispatch();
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
      } catch {
         dispatch(documentFailed('The signed PDF could not be created.'));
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
         {ready && <span className="toolbar__file" title={doc.name}>{doc.name}</span>}

         <div className="toolbar__group">
            <button className="btn btn--ghost" onClick={() => fileInput.current?.click()}>
               Open PDF
            </button>
            <button className="btn btn--ghost" onClick={onOpenSample}>
               Sample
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
               <div className="toolbar__group" aria-label="Zoom">
                  <button className="btn btn--icon" onClick={() => dispatch(zoomChanged(zoom - ZOOM_STEP))} disabled={zoom <= MIN_ZOOM} aria-label="Zoom out">
                     −
                  </button>
                  <span className="zoom">{Math.round(zoom * 100)}%</span>
                  <button className="btn btn--icon" onClick={() => dispatch(zoomChanged(zoom + ZOOM_STEP))} disabled={zoom >= MAX_ZOOM} aria-label="Zoom in">
                     +
                  </button>
               </div>

               {mode === 'design' && (
                  <div className="toolbar__group">
                     <button className="btn btn--icon" onClick={() => dispatch(undo())} disabled={!canUndo} aria-label="Undo" title="Undo (Ctrl+Z)">
                        ↶
                     </button>
                     <button className="btn btn--icon" onClick={() => dispatch(redo())} disabled={!canRedo} aria-label="Redo" title="Redo (Ctrl+Y)">
                        ↷
                     </button>
                  </div>
               )}

               <span className="spacer" />

               <div className="segmented" role="radiogroup" aria-label="Mode">
                  <button role="radio" aria-checked={mode === 'design'} className={mode === 'design' ? 'is-active' : ''} onClick={() => dispatch(modeChanged('design'))}>
                     Design
                  </button>
                  <button role="radio" aria-checked={mode === 'sign'} className={mode === 'sign' ? 'is-active' : ''} onClick={() => dispatch(modeChanged('sign'))}>
                     Sign
                  </button>
               </div>

               <button className="btn btn--primary" onClick={download} disabled={exporting}>
                  {exporting ? 'Preparing…' : 'Download signed PDF'}
               </button>
            </>
         )}
      </header>
   );
}
