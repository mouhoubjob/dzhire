import { isLang, type Lang } from "@/i18n/config";

/** Language requested by the browser (sent by our own client code as x-dzhire-lang). */
export function reqLang(req: Request): Lang {
  const lang = req.headers.get("x-dzhire-lang");
  return isLang(lang) ? lang : "en";
}

const M = {
  tooMany: { en: "Too many requests. Please wait a minute.", fr: "Trop de demandes. Veuillez patienter une minute.", ar: "طلبات كثيرة في وقت قصير. انتظر دقيقة من فضلك." },
  tooManyRetry: {
    en: "Too many requests. Please wait a minute and try again.",
    fr: "Trop de demandes. Veuillez patienter une minute puis réessayer.",
    ar: "طلبات كثيرة في وقت قصير. انتظر دقيقة ثم حاول مرة أخرى.",
  },
  noCv: { en: "Paste or upload your CV first.", fr: "Collez ou importez d'abord votre CV.", ar: "الصق سيرتك الذاتية أو ارفعها أولًا." },
  cvShortPaste: { en: "Your CV text is too short to analyze. Paste the full CV.", fr: "Le texte de votre CV est trop court pour être analysé. Collez le CV complet.", ar: "نص سيرتك أقصر من أن يُحلَّل. الصق السيرة كاملة." },
  cvShortUpload: { en: "Your CV text is too short. Upload the full CV.", fr: "Le texte de votre CV est trop court. Importez le CV complet.", ar: "نص سيرتك قصير جدًا. ارفع السيرة كاملة." },
  needBoth: { en: "Add both your CV and the job description.", fr: "Ajoutez votre CV et l'offre d'emploi.", ar: "أضف سيرتك الذاتية وإعلان الوظيفة." },
  jdShort: {
    en: "The job description is too short. Paste the full posting, including requirements.",
    fr: "L'offre d'emploi est trop courte. Collez l'annonce complète, y compris les exigences du poste.",
    ar: "إعلان الوظيفة قصير جدًا. الصق الإعلان كاملًا مع شروطه.",
  },
  aiFailed: {
    en: "The AI could not complete this optimization. Please try again.",
    fr: "L'IA n'a pas pu terminer cette optimisation. Veuillez réessayer.",
    ar: "لم يتمكن الذكاء الاصطناعي من إكمال التحسين. حاول مرة أخرى.",
  },
  aiBusy: {
    en: "The AI service is busy right now. Your match report is below — please try the rewrite again in a minute.",
    fr: "Le service d'IA est très sollicité en ce moment. Votre rapport de correspondance est ci-dessous — réessayez la reformulation dans une minute.",
    ar: "خدمة الذكاء الاصطناعي مزدحمة حاليًا. تجد تقرير الملاءمة أدناه، وأعد محاولة التحسين بعد دقيقة.",
  },
  uploadForm: { en: "Upload a file using the form.", fr: "Importez un fichier à l'aide du formulaire.", ar: "ارفع الملف من خلال الاستمارة." },
  noFile: { en: "No file received.", fr: "Aucun fichier reçu.", ar: "لم يصلنا أي ملف." },
  tooBig: { en: "File is larger than 5 MB.", fr: "Le fichier dépasse 5 Mo.", ar: "حجم الملف أكبر من 5 ميغابايت." },
  badPdf: { en: "This file isn't a valid PDF. Please re-export your CV as PDF.", fr: "Ce fichier n'est pas un PDF valide. Exportez à nouveau votre CV en PDF.", ar: "هذا ليس ملف PDF صالحًا. احفظ سيرتك من جديد بصيغة PDF." },
  badDocx: { en: "This file isn't a valid Word (.docx) document.", fr: "Ce fichier n'est pas un document Word (.docx) valide.", ar: "هذا ليس ملف Word ‏(‎.docx) صالحًا." },
  binaryTxt: { en: "This text file contains binary data.", fr: "Ce fichier texte contient des données binaires.", ar: "هذا الملف النصي يحتوي على بيانات غير نصية." },
  unsupported: { en: "Unsupported file type. Upload a PDF, DOCX or TXT file.", fr: "Type de fichier non pris en charge. Importez un fichier PDF, DOCX ou TXT.", ar: "نوع الملف غير مدعوم. ارفع ملف PDF أو DOCX أو TXT." },
  littleText: {
    en: "We could read very little text from this file. If it is a scanned image or a design-heavy PDF, ATS systems will struggle too — export it as a text-based PDF or DOCX.",
    fr: "Nous n'avons pu lire que très peu de texte dans ce fichier. S'il s'agit d'une image scannée ou d'un PDF très graphique, les ATS auront aussi du mal — exportez-le en PDF texte ou en DOCX.",
    ar: "لم نتمكن إلا من قراءة نص قليل جدًا من هذا الملف. إذا كان صورة ممسوحة ضوئيًا أو ملف PDF كثير الزخارف، فستواجه أنظمة الفرز الصعوبة نفسها. احفظه ملف PDF نصيًا أو DOCX.",
  },
  unreadable: {
    en: "We couldn't read this file. Try saving it again as PDF or DOCX.",
    fr: "Nous n'avons pas pu lire ce fichier. Essayez de l'enregistrer à nouveau en PDF ou en DOCX.",
    ar: "تعذّرت قراءة هذا الملف. احفظه من جديد بصيغة PDF أو DOCX.",
  },
  tooManyMessages: { en: "Too many messages. Please try again later.", fr: "Trop de messages. Veuillez réessayer plus tard.", ar: "أرسلت رسائل كثيرة. حاول لاحقًا." },
  contactInvalid: {
    en: "Please fill in your name, a valid email and a message of at least 10 characters.",
    fr: "Veuillez indiquer votre nom, une adresse e-mail valide et un message d'au moins 10 caractères.",
    ar: "اكتب اسمك وبريدًا إلكترونيًا صحيحًا ورسالة من 10 أحرف على الأقل.",
  },
  contactOff: {
    en: "The contact form isn't configured yet. Please email us directly.",
    fr: "Le formulaire de contact n'est pas encore configuré. Écrivez-nous directement par e-mail.",
    ar: "استمارة الاتصال غير مفعّلة حاليًا. راسلنا مباشرة بالبريد الإلكتروني.",
  },
  contactFailed: { en: "We couldn't send your message. Please try again.", fr: "Nous n'avons pas pu envoyer votre message. Veuillez réessayer.", ar: "تعذّر إرسال رسالتك. حاول مرة أخرى." },
  accountsOff: { en: "Accounts are not configured.", fr: "Les comptes ne sont pas configurés.", ar: "خدمة الحسابات غير مفعّلة." },
  notSignedIn: { en: "Not signed in.", fr: "Vous n'êtes pas connecté.", ar: "يجب أن تدخل إلى حسابك أولًا." },
  deleteOff: {
    en: "Account deletion is not configured on the server (SUPABASE_SERVICE_ROLE_KEY).",
    fr: "La suppression de compte n'est pas configurée sur le serveur (SUPABASE_SERVICE_ROLE_KEY).",
    ar: "حذف الحساب غير مفعّل على الخادم (SUPABASE_SERVICE_ROLE_KEY).",
  },
  deleteFailed: { en: "Could not delete the account. Please contact us.", fr: "Impossible de supprimer le compte. Veuillez nous contacter.", ar: "تعذّر حذف الحساب. اتصل بنا من فضلك." },
} as const;

export type MsgKey = keyof typeof M;

export const msg = (req: Request, key: MsgKey) => M[key][reqLang(req)];
