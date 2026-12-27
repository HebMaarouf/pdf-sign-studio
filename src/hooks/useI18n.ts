import { useMemo } from 'react';
import { FIELD_KEYS, defaultSignerName, translate, type MessageKey } from '../i18n';
import { useAppSelector } from '../store';
import type { FieldType } from '../types';

/** Translation helpers bound to the current interface language. */
export function useI18n() {
   const lang = useAppSelector((s) => s.editor.language);
   const signers = useAppSelector((s) => s.editor.signers);

   return useMemo(() => {
      const t = (key: MessageKey, vars?: Record<string, string | number>) => translate(lang, key, vars);
      return {
         lang,
         t,
         fieldLabel: (type: FieldType) => t(FIELD_KEYS[type]),
         defaultSignerName: (index: number) => defaultSignerName(lang, index),
         /** A signer's own name, or the translated default while it has none. */
         signerName: (id: string) => {
            const index = signers.findIndex((s) => s.id === id);
            if (index < 0) return '';
            return signers[index].name.trim() || defaultSignerName(lang, index);
         },
      };
   }, [lang, signers]);
}
