const FAQS_EN = [
  {
    q: "How do I apply for a job on DZHire?",
    a: "Create a free account, record a 60-second video and add your CV as a PDF. Then open a job and send your application. Your profile is reused, so the next applications take only a moment.",
  },
  {
    q: "Who can see my video, CV and phone number?",
    a: "Only the company you apply to. Companies can't browse candidates, and you can withdraw an application at any time.",
  },
  {
    q: "How does a company post a job?",
    a: "Register the company with its commercial register (RC) or NIF number. Once DZHire has verified it, usually within 1–2 working days, it can post jobs and receive applications with a video and a CV.",
  },
  {
    q: "What is an ATS and why does it matter?",
    a: "An Applicant Tracking System (ATS) is software recruiters use to collect, parse and rank CVs. If your CV uses unusual headings, images, tables or misses the job's keywords, the ATS may read it poorly or rank it low before a human ever sees it.",
  },
  {
    q: "How does the DZHire ATS score work?",
    a: "DZHire checks six areas — contact details, section structure, keyword match, measurable impact, formatting and language quality — and combines them into a score out of 100. Paste a job description to get a precise keyword match for that role.",
  },
  {
    q: "Is DZHire free?",
    a: "Yes, for candidates: creating a profile, applying, the CV builder, the ATS checker, Word and PDF exports and the CV template are free to use.",
  },
  {
    q: "Is my CV data private?",
    a: "Your CV builder content is saved only in your own browser. Files you upload for analysis are processed to extract text and are not stored on our servers. When AI analysis is enabled, the CV text is sent to our AI provider only to generate your results.",
  },
  {
    q: "Which file formats can I upload?",
    a: "PDF, DOCX and TXT files up to 5 MB. Scanned or image-only PDFs can't be read by most ATS either, so export your CV as a text-based PDF or Word file.",
  },
  {
    q: "Does DZHire support French CVs?",
    a: "Yes. The analyzer recognises common English and French section headings, action verbs and keywords, and AI suggestions are written in the language of your CV.",
  },
  {
    q: "Will the AI invent experience for me?",
    a: "No. DZHire's AI rewrites only what is already in your CV. When a stronger bullet needs a number you didn't provide, it leaves a placeholder like [X%] so you fill in the real value.",
  },
];

const FAQS_FR = [
  {
    q: "Comment postuler à une offre sur DZHire ?",
    a: "Créez un compte gratuit, enregistrez une vidéo de 60 secondes et ajoutez votre CV en PDF. Ouvrez ensuite une offre et envoyez votre candidature. Votre profil est réutilisé : les candidatures suivantes ne prennent qu'un instant.",
  },
  {
    q: "Qui peut voir ma vidéo, mon CV et mon téléphone ?",
    a: "Uniquement l'entreprise à laquelle vous postulez. Les entreprises ne peuvent pas parcourir les candidats, et vous pouvez retirer une candidature à tout moment.",
  },
  {
    q: "Comment une entreprise publie-t-elle une offre ?",
    a: "Inscrivez l'entreprise avec son numéro de registre du commerce (RC) ou son NIF. Une fois vérifiée par DZHire, en général sous 1 à 2 jours ouvrables, elle peut publier ses offres et recevoir des candidatures avec vidéo et CV.",
  },
  {
    q: "Qu'est-ce qu'un ATS et pourquoi est-ce important ?",
    a: "Un ATS (Applicant Tracking System, ou logiciel de suivi des candidatures) est un logiciel que les recruteurs utilisent pour collecter, lire et classer les CV. Si votre CV utilise des titres inhabituels, des images, des tableaux ou ne contient pas les mots-clés de l'offre, l'ATS peut mal le lire ou le classer en bas de liste avant même qu'un recruteur ne le voie.",
  },
  {
    q: "Comment fonctionne le score ATS de DZHire ?",
    a: "DZHire vérifie six critères — coordonnées, structure des rubriques, correspondance des mots-clés, résultats chiffrés, mise en forme et qualité rédactionnelle — et les combine en un score sur 100. Collez une offre d'emploi pour obtenir une correspondance précise des mots-clés pour ce poste.",
  },
  {
    q: "DZHire est-il gratuit ?",
    a: "Oui, pour les candidats : créer un profil, postuler, le créateur de CV, le vérificateur ATS, les exports Word et PDF et le modèle de CV sont gratuits.",
  },
  {
    q: "Mes données de CV restent-elles privées ?",
    a: "Le contenu du créateur de CV est enregistré uniquement dans votre propre navigateur. Les fichiers que vous envoyez pour analyse sont traités pour en extraire le texte et ne sont pas stockés sur nos serveurs. Lorsque l'analyse par IA est activée, le texte du CV est envoyé à notre fournisseur d'IA uniquement pour générer vos résultats.",
  },
  {
    q: "Quels formats de fichier puis-je envoyer ?",
    a: "Des fichiers PDF, DOCX et TXT jusqu'à 5 Mo. La plupart des ATS ne savent pas lire les PDF scannés ou composés uniquement d'images : exportez votre CV en PDF texte ou en fichier Word.",
  },
  {
    q: "DZHire prend-il en charge les CV en français ?",
    a: "Oui. L'analyseur reconnaît les titres de rubriques, verbes d'action et mots-clés courants en français et en anglais, et les suggestions de l'IA sont rédigées dans la langue de votre CV.",
  },
  {
    q: "L'IA va-t-elle inventer de l'expérience à ma place ?",
    a: "Non. L'IA de DZHire reformule uniquement ce qui figure déjà dans votre CV. Lorsqu'une réalisation aurait besoin d'un chiffre que vous n'avez pas fourni, elle laisse un emplacement comme [X %] pour que vous indiquiez la vraie valeur.",
  },
];

export const FAQS = { en: FAQS_EN, fr: FAQS_FR } as const;
