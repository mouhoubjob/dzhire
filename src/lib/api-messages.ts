import type { Lang } from "@/i18n/config";

/** Language requested by the browser (sent by our own client code as x-dzhire-lang). */
export function reqLang(req: Request): Lang {
  return req.headers.get("x-dzhire-lang") === "fr" ? "fr" : "en";
}

const M = {
  tooMany: { en: "Too many requests. Please wait a minute.", fr: "Trop de demandes. Veuillez patienter une minute." },
  tooManyRetry: {
    en: "Too many requests. Please wait a minute and try again.",
    fr: "Trop de demandes. Veuillez patienter une minute puis réessayer.",
  },
  noCv: { en: "Paste or upload your CV first.", fr: "Collez ou importez d'abord votre CV." },
  cvShortPaste: { en: "Your CV text is too short to analyze. Paste the full CV.", fr: "Le texte de votre CV est trop court pour être analysé. Collez le CV complet." },
  cvShortUpload: { en: "Your CV text is too short. Upload the full CV.", fr: "Le texte de votre CV est trop court. Importez le CV complet." },
  needBoth: { en: "Add both your CV and the job description.", fr: "Ajoutez votre CV et l'offre d'emploi." },
  jdShort: {
    en: "The job description is too short. Paste the full posting, including requirements.",
    fr: "L'offre d'emploi est trop courte. Collez l'annonce complète, y compris les exigences du poste.",
  },
  aiFailed: {
    en: "The AI could not complete this optimization. Please try again.",
    fr: "L'IA n'a pas pu terminer cette optimisation. Veuillez réessayer.",
  },
  aiBusy: {
    en: "The AI service is busy right now. Your match report is below — please try the rewrite again in a minute.",
    fr: "Le service d'IA est très sollicité en ce moment. Votre rapport de correspondance est ci-dessous — réessayez la reformulation dans une minute.",
  },
  uploadForm: { en: "Upload a file using the form.", fr: "Importez un fichier à l'aide du formulaire." },
  noFile: { en: "No file received.", fr: "Aucun fichier reçu." },
  tooBig: { en: "File is larger than 5 MB.", fr: "Le fichier dépasse 5 Mo." },
  badPdf: { en: "This file isn't a valid PDF. Please re-export your CV as PDF.", fr: "Ce fichier n'est pas un PDF valide. Exportez à nouveau votre CV en PDF." },
  badDocx: { en: "This file isn't a valid Word (.docx) document.", fr: "Ce fichier n'est pas un document Word (.docx) valide." },
  binaryTxt: { en: "This text file contains binary data.", fr: "Ce fichier texte contient des données binaires." },
  unsupported: { en: "Unsupported file type. Upload a PDF, DOCX or TXT file.", fr: "Type de fichier non pris en charge. Importez un fichier PDF, DOCX ou TXT." },
  littleText: {
    en: "We could read very little text from this file. If it is a scanned image or a design-heavy PDF, ATS systems will struggle too — export it as a text-based PDF or DOCX.",
    fr: "Nous n'avons pu lire que très peu de texte dans ce fichier. S'il s'agit d'une image scannée ou d'un PDF très graphique, les ATS auront aussi du mal — exportez-le en PDF texte ou en DOCX.",
  },
  unreadable: {
    en: "We couldn't read this file. Try saving it again as PDF or DOCX.",
    fr: "Nous n'avons pas pu lire ce fichier. Essayez de l'enregistrer à nouveau en PDF ou en DOCX.",
  },
  tooManyMessages: { en: "Too many messages. Please try again later.", fr: "Trop de messages. Veuillez réessayer plus tard." },
  contactInvalid: {
    en: "Please fill in your name, a valid email and a message of at least 10 characters.",
    fr: "Veuillez indiquer votre nom, une adresse e-mail valide et un message d'au moins 10 caractères.",
  },
  contactOff: {
    en: "The contact form isn't configured yet. Please email us directly.",
    fr: "Le formulaire de contact n'est pas encore configuré. Écrivez-nous directement par e-mail.",
  },
  contactFailed: { en: "We couldn't send your message. Please try again.", fr: "Nous n'avons pas pu envoyer votre message. Veuillez réessayer." },
  accountsOff: { en: "Accounts are not configured.", fr: "Les comptes ne sont pas configurés." },
  notSignedIn: { en: "Not signed in.", fr: "Vous n'êtes pas connecté." },
  deleteOff: {
    en: "Account deletion is not configured on the server (SUPABASE_SERVICE_ROLE_KEY).",
    fr: "La suppression de compte n'est pas configurée sur le serveur (SUPABASE_SERVICE_ROLE_KEY).",
  },
  deleteFailed: { en: "Could not delete the account. Please contact us.", fr: "Impossible de supprimer le compte. Veuillez nous contacter." },
} as const;

export type MsgKey = keyof typeof M;

export const msg = (req: Request, key: MsgKey) => M[key][reqLang(req)];
