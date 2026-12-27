interface Props {
   loading: boolean;
   onPickFile: () => void;
   onOpenSample: () => void;
}

export function EmptyState({ loading, onPickFile, onOpenSample }: Props) {
   return (
      <div className="empty">
         <div className="empty__card">
            <div className="empty__icon" aria-hidden="true">✍</div>
            <h1>Sign any PDF in your browser</h1>
            <p>
               Place signature, date, text and checkbox fields for several signers, sign them, and download the
               signed file. Your PDF never leaves your computer.
            </p>
            <div className="empty__actions">
               <button className="btn btn--primary" onClick={onOpenSample} disabled={loading}>
                  {loading ? 'Opening…' : 'Try the sample agreement'}
               </button>
               <button className="btn btn--ghost" onClick={onPickFile} disabled={loading}>
                  Open your own PDF
               </button>
            </div>
            <p className="muted">or drop a PDF anywhere on this page</p>
         </div>
      </div>
   );
}
