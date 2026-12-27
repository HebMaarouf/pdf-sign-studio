import { useMemo } from 'react';
import type { PDFDocumentProxy } from '../pdf/pdfjs';
import { useAppSelector } from '../store';
import { selectFields } from '../store/fieldsSlice';
import type { Field } from '../types';
import { PageView } from './PageView';

interface Props {
   pdf: PDFDocumentProxy;
   onRequestSignature: (field: Field) => void;
}

export function DocumentView({ pdf, onRequestSignature }: Props) {
   const pages = useAppSelector((s) => s.document.pages);
   const zoom = useAppSelector((s) => s.editor.zoom);
   const fields = useAppSelector(selectFields);

   const byPage = useMemo(() => {
      const map = new Map<number, Field[]>();
      for (const f of fields) map.set(f.page, [...(map.get(f.page) ?? []), f]);
      return map;
   }, [fields]);

   return (
      <div className="pages">
         {pages.map((size, i) => (
            <PageView
               key={i}
               pdf={pdf}
               index={i}
               size={size}
               zoom={zoom}
               fields={byPage.get(i) ?? EMPTY}
               onRequestSignature={onRequestSignature}
            />
         ))}
      </div>
   );
}

const EMPTY: Field[] = [];
