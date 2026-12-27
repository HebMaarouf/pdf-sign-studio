import { useI18n } from '../hooks/useI18n';

interface Props {
   loading: boolean;
   onPickFile: () => void;
   onOpenSample: () => void;
}

export function EmptyState({ loading, onPickFile, onOpenSample }: Props) {
   const { t } = useI18n();
   return (
      <div className="empty">
         <div className="empty__card">
            <div className="empty__icon" aria-hidden="true">✍</div>
            <h1>{t('emptyTitle')}</h1>
            <p>{t('emptyText')}</p>
            <div className="empty__actions">
               <button className="btn btn--primary" onClick={onOpenSample} disabled={loading}>
                  {loading ? t('opening') : t('trySample')}
               </button>
               <button className="btn btn--ghost" onClick={onPickFile} disabled={loading}>
                  {t('openOwn')}
               </button>
            </div>
            <p className="muted">{t('orDrop')}</p>
         </div>
      </div>
   );
}
