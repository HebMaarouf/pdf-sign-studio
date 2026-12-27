import { useEffect } from 'react';
import { useAppDispatch, useAppStore } from '../store';
import { fieldSelected, toolSelected } from '../store/editorSlice';
import { fieldRemoved, fieldUpdated, redo, undo } from '../store/fieldsSlice';
import { moveRect } from '../utils/geometry';

const ARROWS: Record<string, [number, number]> = {
   ArrowLeft: [-1, 0],
   ArrowRight: [1, 0],
   ArrowUp: [0, -1],
   ArrowDown: [0, 1],
};

/** Design-mode shortcuts: Delete, arrows to nudge (Shift = bigger step), Ctrl+Z / Ctrl+Y, Escape. */
export function useKeyboardShortcuts() {
   const dispatch = useAppDispatch();
   const store = useAppStore();

   useEffect(() => {
      const onKeyDown = (e: KeyboardEvent) => {
         const target = e.target instanceof Element ? e.target : null;
         if (target?.closest('input, textarea, select, [role="dialog"]')) return;
         const { editor, fields } = store.getState();
         if (editor.mode !== 'design') return;

         const ctrl = e.ctrlKey || e.metaKey;
         if (ctrl && e.key.toLowerCase() === 'z') {
            e.preventDefault();
            dispatch(e.shiftKey ? redo() : undo());
            return;
         }
         if (ctrl && e.key.toLowerCase() === 'y') {
            e.preventDefault();
            dispatch(redo());
            return;
         }
         if (e.key === 'Escape') {
            dispatch(toolSelected(null));
            dispatch(fieldSelected(null));
            return;
         }

         const selected = fields.present.find((f) => f.id === editor.selectedId);
         if (!selected) return;
         if (e.key === 'Delete' || e.key === 'Backspace') {
            e.preventDefault();
            dispatch(fieldRemoved(selected.id));
            dispatch(fieldSelected(null));
         } else if (ARROWS[e.key]) {
            e.preventDefault();
            const step = e.shiftKey ? 0.01 : 0.002;
            const [dx, dy] = ARROWS[e.key];
            dispatch(fieldUpdated({ id: selected.id, changes: { rect: moveRect(selected.rect, dx * step, dy * step) } }));
         }
      };
      window.addEventListener('keydown', onKeyDown);
      return () => window.removeEventListener('keydown', onKeyDown);
   }, [dispatch, store]);
}
