import type { FieldType } from './types';

export type Lang = 'en' | 'ar';

export const LANG_STORAGE_KEY = 'sign-studio-lang';

const en = {
   openPdf: 'Open PDF',
   sample: 'Sample',
   zoom: 'Zoom',
   zoomIn: 'Zoom in',
   zoomOut: 'Zoom out',
   undo: 'Undo (Ctrl+Z)',
   redo: 'Redo (Ctrl+Y)',
   mode: 'Mode',
   design: 'Design',
   sign: 'Sign',
   download: 'Download signed PDF',
   preparing: 'Preparing…',
   otherLanguage: 'عربي',
   otherLanguageAria: 'التبديل إلى العربية',
   dismiss: 'Dismiss',

   emptyTitle: 'Sign any PDF in your browser',
   emptyText:
      'Place signature, date, text and checkbox fields for several signers, sign them, and download the signed file. Your PDF never leaves your computer.',
   trySample: 'Try the sample agreement',
   opening: 'Opening…',
   openOwn: 'Open your own PDF',
   orDrop: 'or drop a PDF anywhere on this page',
   dropHere: 'Drop the PDF to open it',

   signers: 'Signers',
   signingAs: 'Signing as',
   addSigner: '+ Add signer',
   signerNameAria: 'Signer name',
   client: 'Client',
   company: 'Company',
   signerN: 'Signer {n}',
   fields: 'Fields',
   placeHint: 'Click on a page to place the {field} field.',
   toolsHint: 'Pick a field, then click on the page. Drag to move, use the corner to resize.',

   progress: 'Progress',
   noRequired: 'No required fields for this signer.',
   allDone: 'All required fields are complete. You can download the signed PDF.',
   doneCount: '{done} of {total} required fields complete.',
   nextField: 'Next field →',
   done: 'Done',
   fieldsToFill: 'Fields to fill',
   noFieldsForSigner: 'No fields assigned to this signer.',
   required: 'required',
   pageShort: 'p. {n}',
   clearEntries: 'Clear all entries',

   howSigningTitle: 'How signing works',
   howSigning1: 'Choose who is signing on the side panel. Their fields are highlighted; the others are locked.',
   howSigning2: 'Click a signature to draw or type it, click a date to fill in today, and type straight into text fields.',
   documentTitle: 'Document',
   fieldsPlaced: 'Fields placed: {n}. Select a field to edit it.',
   shortcuts: 'Shortcuts',
   keyDelete: 'Remove field',
   keyArrows: 'Move field',
   keyArrowsFast: 'Move faster',
   keyUndo: 'Undo',
   keyRedo: 'Redo',
   keyEsc: 'Deselect',
   fieldTitle: '{field} field',
   signer: 'Signer',
   requiredLabel: 'Required',
   position: 'Position',
   positionHint: 'Stored as fractions of the page, so it never moves with zoom or page size.',
   width: 'width',
   height: 'height',
   page: 'page',
   deleteField: 'Delete field',
   pageN: 'Page {n}',

   signature: 'Signature',
   initials: 'Initials',
   date: 'Date',
   text: 'Text',
   checkbox: 'Checkbox',
   typeHere: 'Type here',
   fieldFor: '{field} for {name}',
   filled: 'filled',

   addSignature: 'Add your signature',
   addInitials: 'Add your initials',
   signingAsName: 'Signing as {name}',
   draw: 'Draw',
   type: 'Type',
   drawHint: 'Draw here with your mouse, pen or finger',
   drawAria: 'Signature drawing area',
   typeAria: 'Type your name',
   clear: 'Clear',
   cancel: 'Cancel',
   apply: 'Apply',

   errNotPdf: 'Please choose a PDF file.',
   errTooBig: 'That file is larger than 25 MB.',
   errOpen: 'This file could not be opened. Is it a valid, unlocked PDF?',
   errExport: 'The signed PDF could not be created.',
};

export type MessageKey = keyof typeof en;

const ar: Record<MessageKey, string> = {
   openPdf: 'فتح ملف PDF',
   sample: 'نموذج',
   zoom: 'التكبير',
   zoomIn: 'تكبير',
   zoomOut: 'تصغير',
   undo: 'تراجع (Ctrl+Z)',
   redo: 'إعادة (Ctrl+Y)',
   mode: 'الوضع',
   design: 'تصميم',
   sign: 'توقيع',
   download: 'تنزيل الملف الموقّع',
   preparing: 'جارٍ التحضير…',
   otherLanguage: 'English',
   otherLanguageAria: 'Switch to English',
   dismiss: 'إغلاق',

   emptyTitle: 'وقّع أي ملف PDF من متصفحك',
   emptyText:
      'ضع حقول التوقيع والتاريخ والنص ومربعات الاختيار لأكثر من موقّع، ثم وقّعها ونزّل الملف الموقّع. ملفك لا يغادر جهازك أبداً.',
   trySample: 'جرّب نموذج العقد',
   opening: 'جارٍ الفتح…',
   openOwn: 'افتح ملفك',
   orDrop: 'أو اسحب ملف PDF وأفلته في أي مكان من الصفحة',
   dropHere: 'أفلت الملف لفتحه',

   signers: 'الموقّعون',
   signingAs: 'التوقيع باسم',
   addSigner: '+ إضافة موقّع',
   signerNameAria: 'اسم الموقّع',
   client: 'العميل',
   company: 'الشركة',
   signerN: 'موقّع {n}',
   fields: 'الحقول',
   placeHint: 'انقر على الصفحة لوضع حقل {field}.',
   toolsHint: 'اختر حقلاً ثم انقر على الصفحة. اسحبه لتحريكه، واستخدم الزاوية لتغيير حجمه.',

   progress: 'التقدّم',
   noRequired: 'لا توجد حقول مطلوبة لهذا الموقّع.',
   allDone: 'اكتملت كل الحقول المطلوبة. يمكنك تنزيل الملف الموقّع.',
   doneCount: 'اكتمل {done} من {total} حقول مطلوبة.',
   nextField: 'الحقل التالي ←',
   done: 'تم',
   fieldsToFill: 'الحقول المطلوب تعبئتها',
   noFieldsForSigner: 'لا توجد حقول لهذا الموقّع.',
   required: 'مطلوب',
   pageShort: 'ص {n}',
   clearEntries: 'مسح كل المدخلات',

   howSigningTitle: 'كيف يتم التوقيع',
   howSigning1: 'اختر من يوقّع من اللوحة الجانبية. تظهر حقوله بوضوح، وتبقى حقول الآخرين مقفلة.',
   howSigning2: 'انقر على حقل التوقيع لترسمه أو تكتبه، وعلى التاريخ لتعبئة تاريخ اليوم، واكتب مباشرة في حقول النص.',
   documentTitle: 'المستند',
   fieldsPlaced: 'عدد الحقول: {n}. اختر حقلاً لتعديله.',
   shortcuts: 'اختصارات لوحة المفاتيح',
   keyDelete: 'حذف الحقل',
   keyArrows: 'تحريك الحقل',
   keyArrowsFast: 'تحريك أسرع',
   keyUndo: 'تراجع',
   keyRedo: 'إعادة',
   keyEsc: 'إلغاء التحديد',
   fieldTitle: 'حقل {field}',
   signer: 'الموقّع',
   requiredLabel: 'مطلوب',
   position: 'الموقع',
   positionHint: 'يُحفظ كنسبة من الصفحة، لذلك لا يتحرك مع التكبير أو حجم الصفحة.',
   width: 'العرض',
   height: 'الارتفاع',
   page: 'الصفحة',
   deleteField: 'حذف الحقل',
   pageN: 'صفحة {n}',

   signature: 'توقيع',
   initials: 'توقيع مختصر',
   date: 'تاريخ',
   text: 'نص',
   checkbox: 'مربع اختيار',
   typeHere: 'اكتب هنا',
   fieldFor: '{field} لـ {name}',
   filled: 'مكتمل',

   addSignature: 'أضف توقيعك',
   addInitials: 'أضف توقيعك المختصر',
   signingAsName: 'التوقيع باسم {name}',
   draw: 'رسم',
   type: 'كتابة',
   drawHint: 'ارسم هنا بالماوس أو القلم أو إصبعك',
   drawAria: 'مساحة رسم التوقيع',
   typeAria: 'اكتب اسمك',
   clear: 'مسح',
   cancel: 'إلغاء',
   apply: 'تطبيق',

   errNotPdf: 'يرجى اختيار ملف PDF.',
   errTooBig: 'حجم الملف أكبر من 25 ميغابايت.',
   errOpen: 'تعذّر فتح هذا الملف. هل هو ملف PDF صالح وغير محمي بكلمة مرور؟',
   errExport: 'تعذّر إنشاء الملف الموقّع.',
};

const dictionaries: Record<Lang, Record<MessageKey, string>> = { en, ar };

export function translate(lang: Lang, key: MessageKey, vars?: Record<string, string | number>) {
   const text = dictionaries[lang][key];
   return vars ? text.replace(/\{(\w+)\}/g, (_, name: string) => String(vars[name] ?? `{${name}}`)) : text;
}

export const FIELD_KEYS: Record<FieldType, MessageKey> = {
   signature: 'signature',
   initials: 'initials',
   date: 'date',
   text: 'text',
   checkbox: 'checkbox',
};

/** The first two signers are the client and the company; later ones are numbered. */
export function defaultSignerName(lang: Lang, index: number) {
   if (index === 0) return translate(lang, 'client');
   if (index === 1) return translate(lang, 'company');
   return translate(lang, 'signerN', { n: index + 1 });
}

/** Today's date in the interface language, with Latin digits in both languages. */
export function formatToday(lang: Lang) {
   return lang === 'ar'
      ? new Date().toLocaleDateString('ar-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' })
      : new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function initialLanguage(): Lang {
   try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === 'en' || saved === 'ar') return saved;
      return navigator.language?.toLowerCase().startsWith('ar') ? 'ar' : 'en';
   } catch {
      return 'en';
   }
}
