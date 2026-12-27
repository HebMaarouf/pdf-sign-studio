import { useI18n } from '../hooks/useI18n';
import type { MessageKey } from '../i18n';
import { useAppDispatch, useAppSelector } from '../store';
import { fieldSelected } from '../store/editorSlice';
import { fieldRemoved, fieldUpdated, selectFields } from '../store/fieldsSlice';

const pct = (n: number) => `${(n * 100).toFixed(1)}%`;

const SHORTCUTS: { keys: string[]; label: MessageKey }[] = [
   { keys: ['Delete'], label: 'keyDelete' },
   { keys: ['← ↑ → ↓'], label: 'keyArrows' },
   { keys: ['Shift', '← ↑ → ↓'], label: 'keyArrowsFast' },
   { keys: ['Ctrl', 'Z'], label: 'keyUndo' },
   { keys: ['Ctrl', 'Y'], label: 'keyRedo' },
   { keys: ['Esc'], label: 'keyEsc' },
];

export function PropertiesPanel() {
   const dispatch = useAppDispatch();
   const { t, fieldLabel, signerName } = useI18n();
   const { mode, selectedId, signers } = useAppSelector((s) => s.editor);
   const fields = useAppSelector(selectFields);
   const field = fields.find((f) => f.id === selectedId);

   if (mode !== 'design') {
      return (
         <aside className="props">
            <section className="panel">
               <h3>{t('howSigningTitle')}</h3>
               <p className="hint">{t('howSigning1')}</p>
               <p className="hint">{t('howSigning2')}</p>
            </section>
         </aside>
      );
   }

   if (!field) {
      return (
         <aside className="props">
            <section className="panel">
               <h3>{t('documentTitle')}</h3>
               <p className="hint">{t('fieldsPlaced', { n: fields.length })}</p>
               <h3>{t('shortcuts')}</h3>
               <ul className="shortcuts">
                  {SHORTCUTS.map(({ keys, label }) => (
                     <li key={label}>
                        <span>{t(label)}</span>
                        {/* Key names read left to right in both languages. */}
                        <span className="shortcuts__keys" dir="ltr">
                           {keys.map((k, i) => (
                              <kbd key={i}>{k}</kbd>
                           ))}
                        </span>
                     </li>
                  ))}
               </ul>
            </section>
         </aside>
      );
   }

   return (
      <aside className="props">
         <section className="panel">
            <h3>{t('fieldTitle', { field: fieldLabel(field.type) })}</h3>
            <label className="form-row">
               <span>{t('signer')}</span>
               <select value={field.signerId} onChange={(e) => dispatch(fieldUpdated({ id: field.id, changes: { signerId: e.target.value } }))}>
                  {signers.map((s) => (
                     <option key={s.id} value={s.id}>
                        {signerName(s.id)}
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
               <span>{t('requiredLabel')}</span>
            </label>

            <h3>{t('position')}</h3>
            <p className="hint">{t('positionHint')}</p>
            <dl className="coords">
               <dt>x</dt>
               <dd dir="ltr">{pct(field.rect.x)}</dd>
               <dt>y</dt>
               <dd dir="ltr">{pct(field.rect.y)}</dd>
               <dt>{t('width')}</dt>
               <dd dir="ltr">{pct(field.rect.w)}</dd>
               <dt>{t('height')}</dt>
               <dd dir="ltr">{pct(field.rect.h)}</dd>
               <dt>{t('page')}</dt>
               <dd>{field.page + 1}</dd>
            </dl>

            <button
               className="btn btn--danger btn--block"
               onClick={() => {
                  dispatch(fieldRemoved(field.id));
                  dispatch(fieldSelected(null));
               }}
            >
               {t('deleteField')}
            </button>
         </section>
      </aside>
   );
}
