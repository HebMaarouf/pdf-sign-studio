import { useAppDispatch, useAppSelector } from '../store';
import { fieldSelected } from '../store/editorSlice';
import { fieldRemoved, fieldUpdated, selectFields } from '../store/fieldsSlice';
import { FIELD_LABELS } from '../types';

const pct = (n: number) => `${(n * 100).toFixed(1)}%`;

export function PropertiesPanel() {
   const dispatch = useAppDispatch();
   const { mode, selectedId, signers } = useAppSelector((s) => s.editor);
   const fields = useAppSelector(selectFields);
   const field = fields.find((f) => f.id === selectedId);

   if (mode !== 'design') {
      return (
         <aside className="props">
            <section className="panel">
               <h3>How signing works</h3>
               <p className="hint">Choose who is signing on the left. Their fields are highlighted; the others are locked.</p>
               <p className="hint">Click a signature to draw or type it, click a date to fill in today, and type straight into text fields.</p>
            </section>
         </aside>
      );
   }

   if (!field) {
      return (
         <aside className="props">
            <section className="panel">
               <h3>Document</h3>
               <p className="hint">
                  {fields.length} field{fields.length === 1 ? '' : 's'} placed. Select a field to edit it.
               </p>
               <h3>Shortcuts</h3>
               <dl className="keys">
                  <dt>Delete</dt>
                  <dd>Remove field</dd>
                  <dt>Arrows</dt>
                  <dd>Nudge (Shift: more)</dd>
                  <dt>Ctrl+Z / Ctrl+Y</dt>
                  <dd>Undo / redo</dd>
                  <dt>Esc</dt>
                  <dd>Cancel / deselect</dd>
               </dl>
            </section>
         </aside>
      );
   }

   return (
      <aside className="props">
         <section className="panel">
            <h3>{FIELD_LABELS[field.type]} field</h3>
            <label className="form-row">
               <span>Signer</span>
               <select value={field.signerId} onChange={(e) => dispatch(fieldUpdated({ id: field.id, changes: { signerId: e.target.value } }))}>
                  {signers.map((s) => (
                     <option key={s.id} value={s.id}>
                        {s.name}
                     </option>
                  ))}
               </select>
            </label>
            <label className="form-row form-row--inline">
               <input
                  type="checkbox"
                  checked={field.required}
                  onChange={(e) => dispatch(fieldUpdated({ id: field.id, changes: { required: e.target.checked } }))}
               />
               <span>Required</span>
            </label>

            <h3>Position</h3>
            <p className="hint">Stored as fractions of the page, so it never moves with zoom or page size.</p>
            <dl className="coords">
               <dt>x</dt>
               <dd>{pct(field.rect.x)}</dd>
               <dt>y</dt>
               <dd>{pct(field.rect.y)}</dd>
               <dt>width</dt>
               <dd>{pct(field.rect.w)}</dd>
               <dt>height</dt>
               <dd>{pct(field.rect.h)}</dd>
               <dt>page</dt>
               <dd>{field.page + 1}</dd>
            </dl>

            <button
               className="btn btn--danger btn--block"
               onClick={() => {
                  dispatch(fieldRemoved(field.id));
                  dispatch(fieldSelected(null));
               }}
            >
               Delete field
            </button>
         </section>
      </aside>
   );
}
