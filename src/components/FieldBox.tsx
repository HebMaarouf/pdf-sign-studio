import { memo, useRef, useState, type PointerEvent } from 'react';
import { useAppDispatch, useAppSelector } from '../store';
import { fieldSelected } from '../store/editorSlice';
import { fieldUpdated, fieldValueSet } from '../store/fieldsSlice';
import { useI18n } from '../hooks/useI18n';
import { formatToday } from '../i18n';
import type { Field, NormRect, PageSize } from '../types';
import { moveRect, resizeRect } from '../utils/geometry';

interface Props {
   field: Field;
   pageSize: PageSize;
   zoom: number;
   onRequestSignature: (field: Field) => void;
}

interface DragState {
   kind: 'move' | 'resize';
   startX: number;
   startY: number;
   start: NormRect;
   box: DOMRect;
   moved: boolean;
}

/**
 * One field on a page. Position and size are CSS percentages taken straight from the
 * normalized rectangle, so zooming never moves a field. While dragging, the preview lives
 * in local state and Redux is updated once on release: one history entry per move and no
 * store updates on every mouse move, which keeps large documents smooth.
 */
export const FieldBox = memo(function FieldBox({ field, pageSize, zoom, onRequestSignature }: Props) {
   const dispatch = useAppDispatch();
   const { t, lang, fieldLabel, signerName } = useI18n();
   const mode = useAppSelector((s) => s.editor.mode);
   const isSelected = useAppSelector((s) => s.editor.selectedId === field.id);
   const signer = useAppSelector((s) => s.editor.signers.find((x) => x.id === field.signerId));
   const activeSignerId = useAppSelector((s) => s.editor.activeSignerId);

   const [preview, setPreview] = useState<NormRect | null>(null);
   const drag = useRef<DragState | null>(null);
   const latest = useRef<NormRect | null>(null);

   const rect = preview ?? field.rect;
   const color = signer?.color ?? '#64748b';
   const locked = mode === 'sign' && field.signerId !== activeSignerId;
   const filled = Boolean(field.value);
   const fontSize = Math.max(8, rect.h * pageSize.height * zoom * 0.55);

   const beginDrag = (e: PointerEvent<HTMLElement>, kind: DragState['kind']) => {
      if (mode !== 'design' || e.button !== 0) return;
      e.stopPropagation();
      e.preventDefault();
      dispatch(fieldSelected(field.id));
      const overlay = e.currentTarget.closest('.page__overlay') as HTMLElement;
      drag.current = { kind, startX: e.clientX, startY: e.clientY, start: field.rect, box: overlay.getBoundingClientRect(), moved: false };
      e.currentTarget.setPointerCapture(e.pointerId);
   };

   const onPointerMove = (e: PointerEvent<HTMLElement>) => {
      const d = drag.current;
      if (!d) return;
      if (!d.moved && Math.abs(e.clientX - d.startX) + Math.abs(e.clientY - d.startY) < 3) return;
      d.moved = true;
      const dx = (e.clientX - d.startX) / d.box.width;
      const dy = (e.clientY - d.startY) / d.box.height;
      const next = d.kind === 'move' ? moveRect(d.start, dx, dy) : resizeRect(d.start, dx, dy);
      latest.current = next;
      setPreview(next);
   };

   const endDrag = () => {
      const d = drag.current;
      drag.current = null;
      if (d?.moved && latest.current) dispatch(fieldUpdated({ id: field.id, changes: { rect: latest.current } }));
      latest.current = null;
      setPreview(null);
   };

   const onClick = () => {
      if (mode !== 'sign' || locked) return;
      dispatch(fieldSelected(field.id));
      if (field.type === 'signature' || field.type === 'initials') onRequestSignature(field);
      else if (field.type === 'date') dispatch(fieldValueSet({ id: field.id, value: field.value ? undefined : formatToday(lang) }));
      else if (field.type === 'checkbox') dispatch(fieldValueSet({ id: field.id, value: field.value ? undefined : 'true' }));
   };

   const content = () => {
      if (mode === 'sign' && field.type === 'text' && !locked) {
         return (
            <input
               className="field__input"
               style={{ fontSize }}
               value={field.value ?? ''}
               placeholder={t('typeHere')}
               dir="auto"
               onChange={(e) => dispatch(fieldValueSet({ id: field.id, value: e.target.value || undefined }))}
               aria-label={fieldLabel(field.type)}
            />
         );
      }
      if (field.value) {
         if (field.type === 'signature' || field.type === 'initials') return <img src={field.value} alt={fieldLabel(field.type)} draggable={false} />;
         if (field.type === 'checkbox') return <span className="field__check" style={{ fontSize: fontSize * 1.4 }}>✓</span>;
         return <span className="field__text" style={{ fontSize }} dir="auto">{field.value}</span>;
      }
      if (field.type === 'checkbox') return null;
      return (
         <span className="field__label">
            {fieldLabel(field.type)}
            {field.required && <span aria-hidden="true"> *</span>}
         </span>
      );
   };

   const classes = [
      'field',
      `field--${field.type}`,
      `field--${mode}`,
      isSelected && 'is-selected',
      filled && 'is-filled',
      locked && 'is-locked',
      preview && 'is-dragging',
   ]
      .filter(Boolean)
      .join(' ');

   return (
      <div
         id={`field-${field.id}`}
         className={classes}
         style={{
            left: `${rect.x * 100}%`,
            top: `${rect.y * 100}%`,
            width: `${rect.w * 100}%`,
            height: `${rect.h * 100}%`,
            ['--signer' as string]: color,
         }}
         role="button"
         tabIndex={locked ? -1 : 0}
         aria-label={t('fieldFor', { field: fieldLabel(field.type), name: signerName(field.signerId) }) + (filled ? ` (${t('filled')})` : '')}
         onPointerDown={(e) => beginDrag(e, 'move')}
         onPointerMove={onPointerMove}
         onPointerUp={endDrag}
         onPointerCancel={endDrag}
         onClick={onClick}
         onKeyDown={(e) => {
            if (mode === 'sign' && (e.key === 'Enter' || e.key === ' ') && field.type !== 'text') {
               e.preventDefault();
               onClick();
            }
         }}
      >
         {content()}
         {mode === 'design' && isSelected && (
            <span className="field__handle" onPointerDown={(e) => beginDrag(e, 'resize')} aria-hidden="true" />
         )}
      </div>
   );
});
