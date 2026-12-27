import { memo, useEffect, useRef, useState, type PointerEvent } from 'react';
import type { PDFDocumentProxy } from '../pdf/pdfjs';
import { useAppDispatch, useAppSelector } from '../store';
import { fieldSelected, toolSelected } from '../store/editorSlice';
import { fieldAdded } from '../store/fieldsSlice';
import type { Field, PageSize } from '../types';
import { fieldSizeFor, pointToNormalized, rectAround } from '../utils/geometry';
import { useI18n } from '../hooks/useI18n';
import { FieldBox } from './FieldBox';

interface Props {
   pdf: PDFDocumentProxy;
   index: number;
   size: PageSize;
   zoom: number;
   fields: Field[];
   onRequestSignature: (field: Field) => void;
}

/**
 * Renders one PDF page to a canvas (only once it is near the viewport) and lays the
 * field overlay on top. Clicking the overlay with a field tool selected places a field.
 */
export const PageView = memo(function PageView({ pdf, index, size, zoom, fields, onRequestSignature }: Props) {
   const dispatch = useAppDispatch();
   const { t } = useI18n();
   const mode = useAppSelector((s) => s.editor.mode);
   const activeTool = useAppSelector((s) => s.editor.activeTool);
   const activeSignerId = useAppSelector((s) => s.editor.activeSignerId);
   const wrapRef = useRef<HTMLDivElement>(null);
   const canvasRef = useRef<HTMLCanvasElement>(null);
   const [visible, setVisible] = useState(index < 2);
   const [rendered, setRendered] = useState(false);

   // Lazy rendering: long documents only draw the pages the user scrolls near.
   useEffect(() => {
      if (visible || !wrapRef.current) return;
      const observer = new IntersectionObserver(
         (entries) => {
            if (entries.some((e) => e.isIntersecting)) {
               setVisible(true);
               observer.disconnect();
            }
         },
         { rootMargin: '600px 0px' },
      );
      observer.observe(wrapRef.current);
      return () => observer.disconnect();
   }, [visible]);

   useEffect(() => {
      if (!visible) return;
      let cancelled = false;
      let task: { cancel: () => void; promise: Promise<void> } | null = null;
      (async () => {
         const page = await pdf.getPage(index + 1);
         const canvas = canvasRef.current;
         if (cancelled || !canvas) return;
         const viewport = page.getViewport({ scale: zoom * (window.devicePixelRatio || 1) });
         canvas.width = Math.floor(viewport.width);
         canvas.height = Math.floor(viewport.height);
         const ctx = canvas.getContext('2d');
         if (!ctx) return;
         task = page.render({ canvasContext: ctx, viewport });
         try {
            await task.promise;
            if (!cancelled) setRendered(true);
         } catch (err) {
            if ((err as Error).name !== 'RenderingCancelledException') console.error(err);
         }
      })();
      return () => {
         cancelled = true;
         task?.cancel();
      };
   }, [pdf, index, zoom, visible]);

   const onOverlayPointerDown = (e: PointerEvent<HTMLDivElement>) => {
      if (e.target !== e.currentTarget || mode !== 'design') return;
      if (!activeTool) {
         dispatch(fieldSelected(null));
         return;
      }
      const point = pointToNormalized(e.clientX, e.clientY, e.currentTarget.getBoundingClientRect());
      const { w, h } = fieldSizeFor(activeTool, size);
      const field: Field = {
         id: crypto.randomUUID(),
         page: index,
         type: activeTool,
         signerId: activeSignerId,
         required: activeTool !== 'checkbox',
         rect: rectAround(point.x, point.y, w, h),
      };
      dispatch(fieldAdded(field));
      dispatch(fieldSelected(field.id));
      dispatch(toolSelected(null));
   };

   return (
      <div
         ref={wrapRef}
         className={`page${rendered ? '' : ' is-loading'}`}
         style={{ width: size.width * zoom, height: size.height * zoom }}
         data-page={index}
      >
         <canvas ref={canvasRef} className="page__canvas" aria-label={t('pageN', { n: index + 1 })} />
         <div
            className={`page__overlay${mode === 'design' && activeTool ? ' is-placing' : ''}`}
            onPointerDown={onOverlayPointerDown}
         >
            {fields.map((f) => (
               <FieldBox key={f.id} field={f} pageSize={size} zoom={zoom} onRequestSignature={onRequestSignature} />
            ))}
         </div>
         <span className="page__number" dir="auto">{t('pageN', { n: index + 1 })}</span>
      </div>
   );
});
