const FAQS_EN = [
  {
    q: "How do I apply for a Gulf job or a scholarship?",
    a: "Open the ad, read the requirements and get your CV ready. The apply button then takes you to the official site, where you send your application. You don't need a DZHire account.",
  },
  {
    q: "Is DZHire the employer or a recruitment agency?",
    a: "No. We share public ads and link to their official page. The employer or institution decides, and its page is always the reference for requirements and deadlines.",
  },
  {
    q: "How do I spot a fake job offer?",
    a: "Be wary of anyone who asks you to pay for a job, a contract or a visa, or who only writes from a personal address. Check the offer on the company's official site. If an ad on DZHire looks wrong, tell us from the contact page.",
  },
  {
    q: "How do I apply on video to a company registered on DZHire?",
    a: "Create a free account, record a 60-second video and add your CV as a PDF. Then open one of these companies' jobs and send your application. Your profile is reused, so the next applications take only a moment.",
  },
  {
    q: "Who can see my video, CV and phone number?",
    a: "Only the DZHire company you apply to. Gulf employers and scholarship providers receive nothing from us. Companies can't browse candidates, and you can withdraw an application at any time.",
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
    q: "Comment postuler à un emploi dans le Golfe ou à une bourse ?",
    a: "Ouvrez l'annonce, lisez les conditions et préparez votre CV. Le bouton vous mène ensuite au site officiel, où vous envoyez votre candidature. Aucun compte DZHire n'est nécessaire.",
  },
  {
    q: "DZHire est-il l'employeur ou une agence de recrutement ?",
    a: "Non. Nous relayons des annonces publiques avec le lien vers leur page officielle. La décision revient à l'employeur ou à l'établissement, et sa page fait toujours référence pour les conditions et les dates.",
  },
  {
    q: "Comment reconnaître une fausse offre d'emploi ?",
    a: "Méfiez-vous de toute personne qui vous demande de payer un emploi, un contrat ou un visa, ou qui n'écrit que depuis une adresse personnelle. Vérifiez l'offre sur le site officiel de l'entreprise. Si une annonce sur DZHire vous semble douteuse, signalez-la depuis la page de contact.",
  },
  {
    q: "Comment postuler en vidéo à une entreprise inscrite sur DZHire ?",
    a: "Créez un compte gratuit, enregistrez une vidéo de 60 secondes et ajoutez votre CV en PDF. Ouvrez ensuite une offre de ces entreprises et envoyez votre candidature. Votre profil est réutilisé : les candidatures suivantes ne prennent qu'un instant.",
  },
  {
    q: "Qui peut voir ma vidéo, mon CV et mon téléphone ?",
    a: "Uniquement l'entreprise inscrite sur DZHire à laquelle vous postulez. Les employeurs du Golfe et les organismes de bourses ne reçoivent rien de notre part. Les entreprises ne peuvent pas parcourir les candidats, et vous pouvez retirer une candidature à tout moment.",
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

const FAQS_AR = [
  {
    q: "كيف أقدّم لوظيفة في الخليج أو لمنحة دراسية؟",
    a: "افتح الإعلان، واقرأ الشروط، وجهّز سيرتك الذاتية. بعدها ينقلك زر التقديم إلى الموقع الرسمي حيث ترسل طلبك. لا تحتاج إلى حساب في DZHire.",
  },
  {
    q: "هل DZHire صاحب عمل أو وكالة توظيف؟",
    a: "لا. ننقل إعلانات منشورة للعموم مع رابط صفحتها الرسمية. القرار يعود إلى الشركة أو المؤسسة، وصفحتها هي المرجع دائمًا في الشروط والآجال.",
  },
  {
    q: "كيف أكتشف عرض عمل وهميًا؟",
    a: "احذر كل من يطلب منك مالًا مقابل وظيفة أو عقد أو تأشيرة، أو لا يراسلك إلا من بريد شخصي. تحقق من العرض في الموقع الرسمي للشركة. وإذا شككت في إعلان على DZHire، فأخبرنا من صفحة الاتصال.",
  },
  {
    q: "كيف أقدّم بالفيديو لشركة مسجلة في DZHire؟",
    a: "أنشئ حسابًا مجانيًا، وسجّل فيديو من 60 ثانية، وأضف سيرتك الذاتية بصيغة PDF. ثم افتح وظيفة من وظائف هذه الشركات وأرسل طلبك. يبقى ملفك محفوظًا، فلا يأخذ الطلب التالي إلا لحظات.",
  },
  {
    q: "من يستطيع رؤية الفيديو وسيرتي ورقم هاتفي؟",
    a: "الشركة المسجلة في DZHire التي تقدّم لها طلبك، ولا أحد غيرها. لا نرسل شيئًا إلى شركات الخليج ولا إلى الجهات المانحة، ولا تستطيع الشركات تصفح المترشحين. ويمكنك سحب طلبك في أي وقت.",
  },
  {
    q: "كيف تنشر شركة وظيفة؟",
    a: "تسجّل الشركة برقم السجل التجاري (RC) أو NIF. وبعد أن نتحقق منها، وذلك عادةً خلال يوم أو يومي عمل، يمكنها نشر الوظائف واستقبال طلبات مرفقة بفيديو وسيرة ذاتية.",
  },
  {
    q: "ما هو نظام ATS، ولماذا يهمني؟",
    a: "هو برنامج تستعمله الشركات لجمع السير الذاتية وقراءتها وترتيبها. إذا كانت سيرتك تضم عناوين غير مألوفة أو صورًا أو جداول، أو تنقصها كلمات إعلان الوظيفة، فقد يسيء البرنامج قراءتها أو يضعها في آخر القائمة قبل أن يراها أي شخص.",
  },
  {
    q: "كيف يُحسب تقييم السيرة في DZHire؟",
    a: "نفحص ستة محاور: معلومات الاتصال وترتيب الأقسام، والكلمات المفتاحية، والإنجازات بالأرقام، والتنسيق، والملخص، وجودة اللغة، ثم نجمعها في نتيجة من 100. أضف إعلان الوظيفة لتحصل على مقارنة دقيقة للكلمات المفتاحية.",
  },
  {
    q: "هل DZHire مجاني؟",
    a: "نعم، للمترشحين. تصفح الوظائف والمنح، وإنشاء السيرة الذاتية وتقييمها وتحميلها، والتقديم للشركات المسجلة: كل ذلك مجاني.",
  },
  {
    q: "هل تبقى بيانات سيرتي خاصة؟",
    a: "تُحفظ السيرة التي تكتبها في متصفحك فقط. أما الملفات التي ترفعها للتحليل، فنستخرج نصها ولا نحتفظ بها. وعندما يكون التحليل بالذكاء الاصطناعي مفعّلًا، يُرسل نص السيرة إلى مزوّد الخدمة لإعداد نتائجك فقط.",
  },
  {
    q: "ما صيغ الملفات المقبولة؟",
    a: "ملفات PDF وDOCX وTXT حتى 5 ميغابايت. ولا تستطيع معظم أنظمة الفرز قراءة ملفات PDF الممسوحة ضوئيًا أو المكونة من صور، لذلك احفظ سيرتك ملف PDF نصيًا أو ملف Word.",
  },
  {
    q: "بأي لغة أكتب سيرتي الذاتية؟",
    a: "تدعم أدواتنا الإنجليزية والفرنسية. تطلب شركات الخليج عادةً سيرة بالإنجليزية، بينما تطلب المدارس والمؤسسات الفرنسية سيرة بالفرنسية. اختر لغة الإعلان الذي تقدّم له.",
  },
  {
    q: "هل يختلق الذكاء الاصطناعي خبرة ليست لدي؟",
    a: "لا. يعيد صياغة ما هو موجود في سيرتك فقط. وإذا كان الإنجاز يحتاج إلى رقم لم تذكره، يترك خانة مثل [X%] لتكتب فيها الرقم الحقيقي.",
  },
];

export const FAQS = { en: FAQS_EN, fr: FAQS_FR, ar: FAQS_AR } as const;
