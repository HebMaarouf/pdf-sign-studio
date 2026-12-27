import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { useI18n } from '../hooks/useI18n';
import { useAppDispatch } from '../store';
import { fieldValueSet } from '../store/fieldsSlice';
import type { Field } from '../types';

interface Props {
   field: Field;
   signerName: string;
   onClose: () => void;
}

const INK = '#14213d';
// Latin script fonts first; Arabic letters fall through to the Arabic calligraphy fonts that ship with Windows.
const SCRIPT_FONT = '"Segoe Script", "Brush Script MT", "Lucida Handwriting", "Aldhabi", "Diwani Letter", "Arabic Typesetting", cursive';

/** Crops a canvas to the area that has ink, so the signature fills its field when placed. */
function trimToInk(source: HTMLCanvasElement): string | null {
   const ctx = source.getContext('2d')!;
   const { width, height } = source;
   const data = ctx.getImageData(0, 0, width, height).data;
   let minX = width, minY = height, maxX = -1, maxY = -1;
   for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
         if (data[(y * width + x) * 4 + 3] > 8) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
         }
      }
   }
   if (maxX < 0) return null;
   const pad = 6;
   const w = maxX - minX + 1 + pad * 2;
   const h = maxY - minY + 1 + pad * 2;
   const out = document.createElement('canvas');
   out.width = w;
   out.height = h;
   out.getContext('2d')!.drawImage(source, minX - pad, minY - pad, w, h, 0, 0, w, h);
   return out.toDataURL('image/png');
}

function renderTyped(text: string): string | null {
   if (!text.trim()) return null;
   const canvas = document.createElement('canvas');
   const ctx = canvas.getContext('2d')!;
   const font = `64px ${SCRIPT_FONT}`;
   ctx.font = font;
   canvas.width = Math.ceil(ctx.measureText(text).width) + 40;
   canvas.height = 110;
   ctx.font = font;
   ctx.fillStyle = INK;
   ctx.textBaseline = 'middle';
   ctx.fillText(text, 20, 58);
   return trimToInk(canvas);
}

export function SignatureDialog({ field, signerName, onClose }: Props) {
   const dispatch = useAppDispatch();
   const { t } = useI18n();
   const isInitials = field.type === 'initials';
   const defaultText = isInitials
      ? signerName.split(/\s+/).map((p) => p[0]?.toUpperCase() ?? '').join('')
      : signerName;
   const [tab, setTab] = useState<'draw' | 'type'>('draw');
   const [typed, setTyped] = useState(defaultText);
   const [hasInk, setHasInk] = useState(false);
   const canvasRef = useRef<HTMLCanvasElement>(null);
   const last = useRef<{ x: number; y: number } | null>(null);

   useEffect(() => {
      const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
   }, [onClose]);

   useEffect(() => {
      if (tab !== 'draw') return;
      const canvas = canvasRef.current!;
      const dpr = window.devicePixelRatio || 1;
      const { width, height } = canvas.getBoundingClientRect();
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      const ctx = canvas.getContext('2d')!;
      ctx.scale(dpr, dpr);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = INK;
      setHasInk(false);
   }, [tab]);

   const pos = (e: PointerEvent<HTMLCanvasElement>) => {
      const r = e.currentTarget.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
   };

   const onDown = (e: PointerEvent<HTMLCanvasElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      last.current = pos(e);
   };

   const onMove = (e: PointerEvent<HTMLCanvasElement>) => {
      if (!last.current) return;
      const ctx = e.currentTarget.getContext('2d')!;
      const p = pos(e);
      const mid = { x: (last.current.x + p.x) / 2, y: (last.current.y + p.y) / 2 };
      ctx.beginPath();
      ctx.moveTo(last.current.x, last.current.y);
      ctx.quadraticCurveTo(last.current.x, last.current.y, mid.x, mid.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      last.current = p;
      if (!hasInk) setHasInk(true);
   };

   const clear = () => {
      const canvas = canvasRef.current!;
      canvas.getContext('2d')!.clearRect(0, 0, canvas.width, canvas.height);
      setHasInk(false);
   };

   const apply = () => {
      const value = tab === 'draw' ? (hasInk ? trimToInk(canvasRef.current!) : null) : renderTyped(typed);
      if (!value) return;
      dispatch(fieldValueSet({ id: field.id, value }));
      onClose();
   };

   const canApply = tab === 'draw' ? hasInk : typed.trim().length > 0;

   return (
      <div className="dialog-backdrop" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
         <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="sig-title">
            <header className="dialog__head">
               <h2 id="sig-title">{isInitials ? t('addInitials') : t('addSignature')}</h2>
               <span className="muted">{t('signingAsName', { name: signerName })}</span>
            </header>
            <div className="tabs" role="tablist">
               <button role="tab" aria-selected={tab === 'draw'} className={tab === 'draw' ? 'is-active' : ''} onClick={() => setTab('draw')}>
                  {t('draw')}
               </button>
               <button role="tab" aria-selected={tab === 'type'} className={tab === 'type' ? 'is-active' : ''} onClick={() => setTab('type')}>
                  {t('type')}
               </button>
            </div>
            {tab === 'draw' ? (
               <div className="pad">
                  <canvas
                     ref={canvasRef}
                     className="pad__canvas"
                     onPointerDown={onDown}
                     onPointerMove={onMove}
                     onPointerUp={() => (last.current = null)}
                     onPointerCancel={() => (last.current = null)}
                     aria-label={t('drawAria')}
                  />
                  {!hasInk && <span className="pad__hint">{t('drawHint')}</span>}
               </div>
            ) : (
               <div className="typed">
                  <input value={typed} onChange={(e) => setTyped(e.target.value)} maxLength={40} aria-label={t('typeAria')} dir="auto" autoFocus />
                  <div className="typed__preview" style={{ fontFamily: SCRIPT_FONT }} dir="auto">
                     {typed || ' '}
                  </div>
               </div>
            )}
            <footer className="dialog__foot">
               {tab === 'draw' && (
                  <button className="btn btn--ghost" onClick={clear} disabled={!hasInk}>
                     {t('clear')}
                  </button>
               )}
               <span className="spacer" />
               <button className="btn btn--ghost" onClick={onClose}>
                  {t('cancel')}
               </button>
               <button className="btn btn--primary" onClick={apply} disabled={!canApply}>
                  {t('apply')}
               </button>
            </footer>
         </div>
      </div>
   );
}
