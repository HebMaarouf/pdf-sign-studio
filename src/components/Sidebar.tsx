import { useAppDispatch, useAppSelector } from '../store';
import { activeSignerChanged, fieldSelected, signerAdded, signerRenamed, toolSelected, SIGNER_COLORS } from '../store/editorSlice';
import { selectFields, valuesCleared } from '../store/fieldsSlice';
import { FIELD_LABELS, type Field, type FieldType } from '../types';

const TOOLS: { type: FieldType; icon: string }[] = [
   { type: 'signature', icon: '✍' },
   { type: 'initials', icon: 'AB' },
   { type: 'date', icon: '📅' },
   { type: 'text', icon: 'T' },
   { type: 'checkbox', icon: '☑' },
];

interface Props {
   onRequestSignature: (field: Field) => void;
}

const scrollToField = (id: string) =>
   document.getElementById(`field-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });

export function Sidebar({ onRequestSignature }: Props) {
   const dispatch = useAppDispatch();
   const { mode, signers, activeSignerId, activeTool } = useAppSelector((s) => s.editor);
   const fields = useAppSelector(selectFields);

   const signerSection = (
      <section className="panel">
         <h3>{mode === 'design' ? 'Signers' : 'Signing as'}</h3>
         <ul className="signers">
            {signers.map((s) => (
               <li key={s.id}>
                  <label className={`signer${s.id === activeSignerId ? ' is-active' : ''}`} style={{ ['--signer' as string]: s.color }}>
                     <input type="radio" name="signer" checked={s.id === activeSignerId} onChange={() => dispatch(activeSignerChanged(s.id))} />
                     <span className="signer__dot" />
                     {mode === 'design' ? (
                        <input
                           className="signer__name"
                           value={s.name}
                           onChange={(e) => dispatch(signerRenamed({ id: s.id, name: e.target.value }))}
                           aria-label="Signer name"
                        />
                     ) : (
                        <span className="signer__name">{s.name}</span>
                     )}
                     <span className="signer__count">{fields.filter((f) => f.signerId === s.id).length}</span>
                  </label>
               </li>
            ))}
         </ul>
         {mode === 'design' && signers.length < SIGNER_COLORS.length && (
            <button className="btn btn--ghost btn--small" onClick={() => dispatch(signerAdded())}>
               + Add signer
            </button>
         )}
      </section>
   );

   if (mode === 'design') {
      return (
         <aside className="sidebar">
            {signerSection}
            <section className="panel">
               <h3>Fields</h3>
               <div className="tools">
                  {TOOLS.map((t) => (
                     <button
                        key={t.type}
                        className={`tool${activeTool === t.type ? ' is-active' : ''}`}
                        onClick={() => dispatch(toolSelected(activeTool === t.type ? null : t.type))}
                        aria-pressed={activeTool === t.type}
                     >
                        <span className="tool__icon" aria-hidden="true">{t.icon}</span>
                        {FIELD_LABELS[t.type]}
                     </button>
                  ))}
               </div>
               <p className="hint">
                  {activeTool
                     ? `Click on a page to place the ${FIELD_LABELS[activeTool].toLowerCase()} field.`
                     : 'Pick a field, then click on the page. Drag to move, use the corner to resize.'}
               </p>
            </section>
         </aside>
      );
   }

   const mine = fields.filter((f) => f.signerId === activeSignerId);
   const required = mine.filter((f) => f.required);
   const done = required.filter((f) => f.value).length;
   const next = required.find((f) => !f.value) ?? mine.find((f) => !f.value);

   const goNext = () => {
      if (!next) return;
      dispatch(fieldSelected(next.id));
      scrollToField(next.id);
      if (next.type === 'signature' || next.type === 'initials') onRequestSignature(next);
   };

   return (
      <aside className="sidebar">
         {signerSection}
         <section className="panel">
            <h3>Progress</h3>
            <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={required.length} aria-valuenow={done}>
               <span style={{ width: `${required.length ? (done / required.length) * 100 : 100}%` }} />
            </div>
            <p className="hint">
               {required.length === 0
                  ? 'No required fields for this signer.'
                  : done === required.length
                    ? 'All required fields are complete. You can download the signed PDF.'
                    : `${done} of ${required.length} required fields complete.`}
            </p>
            <button className="btn btn--primary btn--block" onClick={goNext} disabled={!next}>
               {next ? 'Next field →' : 'Done'}
            </button>
         </section>
         <section className="panel">
            <h3>Fields to fill</h3>
            <ul className="todo">
               {mine.length === 0 && <li className="hint">No fields assigned to this signer.</li>}
               {mine.map((f) => (
                  <li key={f.id}>
                     <button
                        className={`todo__item${f.value ? ' is-done' : ''}`}
                        onClick={() => {
                           dispatch(fieldSelected(f.id));
                           scrollToField(f.id);
                        }}
                     >
                        <span>{f.value ? '✓' : '○'}</span>
                        {FIELD_LABELS[f.type]}
                        {f.required && !f.value && <em>required</em>}
                        <small>p. {f.page + 1}</small>
                     </button>
                  </li>
               ))}
            </ul>
            {fields.some((f) => f.value) && (
               <button className="btn btn--ghost btn--small" onClick={() => dispatch(valuesCleared())}>
                  Clear all entries
               </button>
            )}
         </section>
      </aside>
   );
}
