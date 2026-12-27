import { useI18n } from '../hooks/useI18n';
import { useAppDispatch, useAppSelector } from '../store';
import { activeSignerChanged, fieldSelected, signerAdded, signerRenamed, toolSelected, SIGNER_COLORS } from '../store/editorSlice';
import { selectFields, valuesCleared } from '../store/fieldsSlice';
import type { Field, FieldType } from '../types';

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
   const { t, fieldLabel, defaultSignerName, signerName } = useI18n();
   const { mode, signers, activeSignerId, activeTool } = useAppSelector((s) => s.editor);
   const fields = useAppSelector(selectFields);

   const signerSection = (
      <section className="panel">
         <h3>{mode === 'design' ? t('signers') : t('signingAs')}</h3>
         <ul className="signers">
            {signers.map((s, i) => (
               <li key={s.id}>
                  <label className={`signer${s.id === activeSignerId ? ' is-active' : ''}`} style={{ ['--signer' as string]: s.color }}>
                     <input type="radio" name="signer" checked={s.id === activeSignerId} onChange={() => dispatch(activeSignerChanged(s.id))} />
                     <span className="signer__dot" />
                     {mode === 'design' ? (
                        <input
                           className="signer__name"
                           value={s.name}
                           placeholder={defaultSignerName(i)}
                           dir="auto"
                           onChange={(e) => dispatch(signerRenamed({ id: s.id, name: e.target.value }))}
                           aria-label={t('signerNameAria')}
                        />
                     ) : (
                        <span className="signer__name" dir="auto">
                           {signerName(s.id)}
                        </span>
                     )}
                     <span className="signer__count">{fields.filter((f) => f.signerId === s.id).length}</span>
                  </label>
               </li>
            ))}
         </ul>
         {mode === 'design' && signers.length < SIGNER_COLORS.length && (
            <button className="btn btn--ghost btn--small" onClick={() => dispatch(signerAdded())}>
               {t('addSigner')}
            </button>
         )}
      </section>
   );

   if (mode === 'design') {
      return (
         <aside className="sidebar">
            {signerSection}
            <section className="panel">
               <h3>{t('fields')}</h3>
               <div className="tools">
                  {TOOLS.map((tool) => (
                     <button
                        key={tool.type}
                        className={`tool${activeTool === tool.type ? ' is-active' : ''}`}
                        onClick={() => dispatch(toolSelected(activeTool === tool.type ? null : tool.type))}
                        aria-pressed={activeTool === tool.type}
                     >
                        <span className="tool__icon" aria-hidden="true">{tool.icon}</span>
                        {fieldLabel(tool.type)}
                     </button>
                  ))}
               </div>
               <p className="hint">
                  {activeTool ? t('placeHint', { field: fieldLabel(activeTool).toLocaleLowerCase() }) : t('toolsHint')}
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
            <h3>{t('progress')}</h3>
            <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={required.length} aria-valuenow={done}>
               <span style={{ width: `${required.length ? (done / required.length) * 100 : 100}%` }} />
            </div>
            <p className="hint">
               {required.length === 0
                  ? t('noRequired')
                  : done === required.length
                    ? t('allDone')
                    : t('doneCount', { done, total: required.length })}
            </p>
            <button className="btn btn--primary btn--block" onClick={goNext} disabled={!next}>
               {next ? t('nextField') : t('done')}
            </button>
         </section>
         <section className="panel">
            <h3>{t('fieldsToFill')}</h3>
            <ul className="todo">
               {mine.length === 0 && <li className="hint">{t('noFieldsForSigner')}</li>}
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
                        {fieldLabel(f.type)}
                        {f.required && !f.value && <em>{t('required')}</em>}
                        <small>{t('pageShort', { n: f.page + 1 })}</small>
                     </button>
                  </li>
               ))}
            </ul>
            {fields.some((f) => f.value) && (
               <button className="btn btn--ghost btn--small" onClick={() => dispatch(valuesCleared())}>
                  {t('clearEntries')}
               </button>
            )}
         </section>
      </aside>
   );
}
