import { ACTION_VERBS, KNOWN_PHRASES, SECTION_RULES, STOPWORDS, WEAK_PHRASES, type SectionRule } from "./lexicon";
import type { AtsReport, CategoryResult, Finding, KeywordReport, Recommendation, Status } from "./types";
import { pick, type Lang } from "@/i18n/config";

/* ------------------------------------------------------------------ */
/* Report wording (English / French)                                   */
/* ------------------------------------------------------------------ */

const SECTION_LABELS_FR: Record<string, string> = {
  summary: "Profil",
  experience: "Expérience professionnelle",
  education: "Éducation",
  skills: "Compétences",
  certifications: "Certifications",
  languages: "Langues",
  projects: "Projets",
};

const SECTION_LABELS_AR: Record<string, string> = {
  summary: "الملخص المهني",
  experience: "الخبرة المهنية",
  education: "الدراسة",
  skills: "المهارات",
  certifications: "الشهادات المهنية",
  languages: "اللغات",
  projects: "المشاريع",
};

const MSG = {
  en: {
    cat: { structure: "CV Structure", summary: "Professional Summary", experience: "Experience Quality", keywords: "Skills and Keywords", formatting: "Formatting", content: "Content Quality" },
    grade: ["Excellent", "Good", "Fair", "Needs work"],
    email: (ok: boolean) => (ok ? "Email address is easy to find" : "No email address detected"),
    phone: (ok: boolean) => (ok ? "Phone number included" : "No phone number detected"),
    linkedin: (ok: boolean) => (ok ? "LinkedIn profile included" : "No LinkedIn profile URL"),
    location: (ok: boolean) => (ok ? "Location included" : "City and country not detected"),
    sectionFound: (l: string) => `Clear “${l}” section`,
    sectionMissing: (l: string) => `No clearly labelled “${l}” section`,
    recContact: ["Complete your contact details", "Put your email and phone number as plain text at the top of the CV — not inside a header, image or text box, which many ATS skip."],
    recHeadings: (l: string) => `Add standard section headings: ${l}`,
    recHeadingsDetail: "ATS map your CV using conventional headings. Put each heading on its own line, e.g. “Work Experience”, “Education”, “Skills”.",
    recLinkedin: ["Add your LinkedIn URL", "Use the short form linkedin.com/in/yourname next to your email and phone."],
    noSummary: "No professional summary found",
    recSummary: ["Add a professional summary", "Open with 3–4 lines: your target title, years of experience, 2–3 core skills from the job ad and one measurable achievement."],
    sumLen: (ok: boolean, n: number) => (ok ? `Good summary length (${n} words)` : n < 30 ? `Summary is short (${n} words) — aim for 40–80` : `Summary is long (${n} words) — keep it under 100`),
    years: (ok: boolean) => (ok ? "States years of experience" : "Mention your years of experience"),
    metric: (ok: boolean) => (ok ? "Includes a measurable achievement" : "Add one measurable achievement"),
    voice: (ok: boolean) => (ok ? "Concise, third-person-free voice" : "Remove first-person pronouns (I, my)"),
    recSummaryStrong: ["Strengthen your summary", "Target 40–80 words, name your target role, years of experience, top skills and one result with a number."],
    bullets: (n: number) => `${n} achievement bullet${n === 1 ? "" : "s"} detected`,
    quantified: (a: number, b: number) => `${a} of ${b} bullets show measurable results`,
    actioned: (a: number, b: number) => `${a} of ${b} bullets start with a strong action verb`,
    dates: (ok: boolean) => (ok ? "Roles include dates" : "Add start and end dates to every role"),
    recQuantify: ["Quantify your achievements", "Add numbers to at least half of your bullets: % growth, revenue, money or time saved, team size, clients served, projects delivered."],
    recVerbs: ["Start bullets with action verbs", "Replace “Responsible for…” with verbs like Led, Built, Increased, Reduced, Launched, Negotiated or Optimized."],
    recMore: ["Describe more achievements", "List 3–5 achievement bullets for each recent role, focused on results rather than duties."],
    skillsListed: (n: number) => (n ? `${n} skills listed in a dedicated section` : "No dedicated skills list detected"),
    knownSkills: (n: number) => `${n} recognised industry skills and tools`,
    jdFound: (a: number, b: number) => `${a} of ${b} job keywords found in your CV`,
    recGap: ["Close the keyword gap with the job description", (l: string) => `Add these terms where they truthfully describe your experience: ${l}.`] as const,
    addJd: "Add a job description to measure keyword match",
    recSkills: ["Build out your Skills section", "List 8–15 hard skills, tools and methods that appear in the jobs you target, separated by commas."],
    veryShort: (n: number) => `Very short CV (${n} words)`,
    long: (n: number) => `Long CV (${n} words) — aim for 1–2 pages`,
    goodLen: (n: number) => `Good length (${n} words)`,
    symbols: "Decorative symbols that older ATS may misread",
    clean: "Text is clean and machine-readable",
    dense: "Dense paragraphs — use short bullet points",
    scan: "Easy-to-scan paragraphs and bullets",
    longSent: (n: number) => `Long sentences (avg ${n} words)`,
    sentOk: "Readable sentence length",
    tables: "Possible tables or columns — ATS may scramble them",
    dateFmt: "Inconsistent date formats",
    recLayout: ["Simplify the layout", "Use a single column, avoid tables and text boxes, and split long paragraphs into 1–2 line bullets."],
    recSubstance: ["Add more substance", (n: number) => `Your CV has ${n} words — most strong CVs have 300–700. Add measurable achievements for each role and a complete skills section.`] as const,
    generic: (w: string) => `Generic phrase: “${w}”`,
    noWeak: "No weak or overused phrases",
    tone: (ok: boolean) => (ok ? "Professional, concise tone" : "Too many first-person pronouns"),
    repeated: (l: string) => `Repeated verbs: ${l}`,
    varied: "Varied action verbs",
    edu: (ok: boolean) => (ok ? "Education details included" : "Education details missing"),
    cert: (ok: boolean) => (ok ? "Certifications add credibility" : "Consider adding relevant certifications"),
    recGeneric: ["Replace generic phrases", (l: string) => `Swap “${l}” for concrete actions and results.`] as const,
    recVary: ["Vary your action verbs", (v: string) => `You start several bullets with “${v}”. Alternate with verbs such as Delivered, Streamlined, Coordinated or Improved.`] as const,
    quoteJoin: "”, “",
  },
  fr: {
    cat: { structure: "Structure du CV", summary: "Profil professionnel", experience: "Qualité de l'expérience", keywords: "Compétences et mots-clés", formatting: "Mise en forme", content: "Qualité du contenu" },
    grade: ["Excellent", "Bon", "Moyen", "À améliorer"],
    email: (ok: boolean) => (ok ? "Adresse e-mail facile à trouver" : "Aucune adresse e-mail détectée"),
    phone: (ok: boolean) => (ok ? "Numéro de téléphone présent" : "Aucun numéro de téléphone détecté"),
    linkedin: (ok: boolean) => (ok ? "Profil LinkedIn présent" : "Aucune URL de profil LinkedIn"),
    location: (ok: boolean) => (ok ? "Localisation indiquée" : "Ville et pays non détectés"),
    sectionFound: (l: string) => `Rubrique « ${l} » clairement identifiée`,
    sectionMissing: (l: string) => `Aucune rubrique « ${l} » clairement identifiée`,
    recContact: ["Complétez vos coordonnées", "Indiquez votre e-mail et votre téléphone en texte simple en haut du CV — pas dans un en-tête, une image ou une zone de texte, que beaucoup d'ATS ignorent."],
    recHeadings: (l: string) => `Ajoutez des titres de rubriques standard : ${l}`,
    recHeadingsDetail: "Les ATS lisent votre CV grâce aux titres de rubriques classiques. Placez chaque titre sur sa propre ligne, par ex. « Expérience professionnelle », « Formation », « Compétences ».",
    recLinkedin: ["Ajoutez votre URL LinkedIn", "Utilisez la forme courte linkedin.com/in/votrenom à côté de votre e-mail et de votre téléphone."],
    noSummary: "Aucun profil professionnel trouvé",
    recSummary: ["Ajoutez un profil professionnel", "Commencez par 3 à 4 lignes : le poste visé, vos années d'expérience, 2 à 3 compétences clés de l'offre et une réalisation chiffrée."],
    sumLen: (ok: boolean, n: number) => (ok ? `Bonne longueur de profil (${n} mots)` : n < 30 ? `Profil trop court (${n} mots) — visez 40 à 80 mots` : `Profil trop long (${n} mots) — restez sous 100 mots`),
    years: (ok: boolean) => (ok ? "Indique les années d'expérience" : "Mentionnez vos années d'expérience"),
    metric: (ok: boolean) => (ok ? "Contient une réalisation chiffrée" : "Ajoutez une réalisation chiffrée"),
    voice: (ok: boolean) => (ok ? "Style concis, sans « je »" : "Supprimez les pronoms à la première personne (je, mon, ma)"),
    recSummaryStrong: ["Renforcez votre profil", "Visez 40 à 80 mots : nommez le poste visé, vos années d'expérience, vos compétences clés et un résultat chiffré."],
    bullets: (n: number) => `${n} réalisation${n > 1 ? "s" : ""} détectée${n > 1 ? "s" : ""}`,
    quantified: (a: number, b: number) => `${a} réalisation${a > 1 ? "s" : ""} sur ${b} avec un résultat chiffré`,
    actioned: (a: number, b: number) => `${a} réalisation${a > 1 ? "s" : ""} sur ${b} commençant par un verbe d'action`,
    dates: (ok: boolean) => (ok ? "Les postes sont datés" : "Ajoutez des dates de début et de fin à chaque poste"),
    recQuantify: ["Chiffrez vos réalisations", "Ajoutez des chiffres à au moins la moitié de vos réalisations : % de croissance, chiffre d'affaires, argent ou temps économisé, taille d'équipe, clients servis, projets livrés."],
    recVerbs: ["Commencez par des verbes d'action", "Remplacez « Responsable de… » par des verbes comme Piloté, Développé, Augmenté, Réduit, Lancé, Négocié ou Optimisé."],
    recMore: ["Décrivez davantage de réalisations", "Indiquez 3 à 5 réalisations pour chaque poste récent, centrées sur les résultats plutôt que sur les missions."],
    skillsListed: (n: number) => (n ? `${n} compétences listées dans une rubrique dédiée` : "Aucune liste de compétences dédiée détectée"),
    knownSkills: (n: number) => `${n} compétences et outils reconnus du secteur`,
    jdFound: (a: number, b: number) => `${a} mots-clés de l'offre sur ${b} trouvés dans votre CV`,
    recGap: ["Comblez l'écart de mots-clés avec l'offre", (l: string) => `Ajoutez ces termes là où ils décrivent fidèlement votre expérience : ${l}.`] as const,
    addJd: "Ajoutez une offre d'emploi pour mesurer la correspondance des mots-clés",
    recSkills: ["Étoffez votre rubrique Compétences", "Listez 8 à 15 compétences techniques, outils et méthodes présents dans les offres visées, séparés par des virgules."],
    veryShort: (n: number) => `CV très court (${n} mots)`,
    long: (n: number) => `CV long (${n} mots) — visez 1 à 2 pages`,
    goodLen: (n: number) => `Bonne longueur (${n} mots)`,
    symbols: "Symboles décoratifs que les anciens ATS peuvent mal lire",
    clean: "Texte propre et lisible par une machine",
    dense: "Paragraphes denses — utilisez des puces courtes",
    scan: "Paragraphes et puces faciles à parcourir",
    longSent: (n: number) => `Phrases longues (${n} mots en moyenne)`,
    sentOk: "Longueur de phrase lisible",
    tables: "Tableaux ou colonnes possibles — les ATS peuvent les mélanger",
    dateFmt: "Formats de date incohérents",
    recLayout: ["Simplifiez la mise en page", "Utilisez une seule colonne, évitez les tableaux et zones de texte, et découpez les longs paragraphes en puces d'une ou deux lignes."],
    recSubstance: ["Étoffez le contenu", (n: number) => `Votre CV compte ${n} mots — la plupart des bons CV en comptent 300 à 700. Ajoutez des réalisations chiffrées pour chaque poste et une rubrique compétences complète.`] as const,
    generic: (w: string) => `Formule générique : « ${w} »`,
    noWeak: "Aucune formule faible ou trop utilisée",
    tone: (ok: boolean) => (ok ? "Ton professionnel et concis" : "Trop de pronoms à la première personne"),
    repeated: (l: string) => `Verbes répétés : ${l}`,
    varied: "Verbes d'action variés",
    edu: (ok: boolean) => (ok ? "Formation indiquée" : "Formation manquante"),
    cert: (ok: boolean) => (ok ? "Les certifications renforcent la crédibilité" : "Pensez à ajouter des certifications pertinentes"),
    recGeneric: ["Remplacez les formules génériques", (l: string) => `Remplacez « ${l} » par des actions et des résultats concrets.`] as const,
    recVary: ["Variez vos verbes d'action", (v: string) => `Plusieurs réalisations commencent par « ${v} ». Alternez avec des verbes comme Réalisé, Simplifié, Coordonné ou Amélioré.`] as const,
    quoteJoin: " », « ",
  },
  ar: {
    cat: { structure: "ترتيب السيرة", summary: "الملخص المهني", experience: "جودة عرض الخبرة", keywords: "المهارات والكلمات المفتاحية", formatting: "التنسيق", content: "جودة المحتوى" },
    grade: ["ممتاز", "جيد", "مقبول", "يحتاج إلى عمل"],
    email: (ok: boolean) => (ok ? "البريد الإلكتروني واضح" : "لم نجد بريدًا إلكترونيًا"),
    phone: (ok: boolean) => (ok ? "رقم الهاتف موجود" : "لم نجد رقم هاتف"),
    linkedin: (ok: boolean) => (ok ? "رابط LinkedIn موجود" : "لا يوجد رابط LinkedIn"),
    location: (ok: boolean) => (ok ? "مكان الإقامة مذكور" : "لم نجد المدينة والبلد"),
    sectionFound: (l: string) => `قسم «${l}» واضح`,
    sectionMissing: (l: string) => `لا يوجد قسم واضح بعنوان «${l}»`,
    recContact: ["أكمل معلومات الاتصال", "اكتب بريدك ورقم هاتفك نصًا عاديًا في أعلى السيرة، لا داخل ترويسة الصفحة أو صورة أو مربع نص، لأن كثيرًا من أنظمة الفرز تتجاهلها."],
    recHeadings: (l: string) => `أضف عناوين الأقسام المعروفة: ${l}`,
    recHeadingsDetail: "تتعرف أنظمة الفرز على سيرتك من عناوينها المعتادة. اكتب كل عنوان في سطر مستقل، مثل «Work Experience» و«Education» و«Skills».",
    recLinkedin: ["أضف رابط LinkedIn", "اكتب الرابط المختصر linkedin.com/in/yourname بجانب بريدك ورقم هاتفك."],
    noSummary: "لم نجد ملخصًا مهنيًا",
    recSummary: ["أضف ملخصًا مهنيًا", "ابدأ سيرتك بثلاثة أو أربعة أسطر: المهنة التي تستهدفها، وسنوات خبرتك، ومهارتان أو ثلاث من إعلان الوظيفة، وإنجاز واحد بالأرقام."],
    sumLen: (ok: boolean, n: number) => (ok ? `طول الملخص مناسب (${n} كلمة)` : n < 30 ? `الملخص قصير (عدد الكلمات: ${n})، والأفضل بين 40 و80 كلمة` : `الملخص طويل (عدد الكلمات: ${n})، فاجعله أقل من 100 كلمة`),
    years: (ok: boolean) => (ok ? "سنوات الخبرة مذكورة" : "اذكر عدد سنوات خبرتك"),
    metric: (ok: boolean) => (ok ? "يتضمن إنجازًا بالأرقام" : "أضف إنجازًا واحدًا بالأرقام"),
    voice: (ok: boolean) => (ok ? "أسلوب موجز ومهني" : "احذف ضمائر المتكلم (I, my, je, mon)"),
    recSummaryStrong: ["قوِّ ملخصك المهني", "اكتب من 40 إلى 80 كلمة تذكر فيها الوظيفة المستهدفة وسنوات خبرتك وأهم مهاراتك ونتيجة واحدة بالأرقام."],
    bullets: (n: number) => `عدد الإنجازات المكتشفة: ${n}`,
    quantified: (a: number, b: number) => `إنجازات تتضمن نتائج بالأرقام: ${a} من ${b}`,
    actioned: (a: number, b: number) => `إنجازات تبدأ بفعل قوي: ${a} من ${b}`,
    dates: (ok: boolean) => (ok ? "تواريخ الوظائف مذكورة" : "أضف تاريخ البداية والنهاية لكل وظيفة"),
    recQuantify: ["عبّر عن إنجازاتك بالأرقام", "أضف أرقامًا إلى نصف إنجازاتك على الأقل: نسبة نمو، أو مبلغ، أو وقت موفَّر، أو حجم الفريق، أو عدد الزبائن أو المشاريع."],
    recVerbs: ["ابدأ كل إنجاز بفعل قوي", "استبدل عبارة «Responsible for…» بأفعال مثل Led وBuilt وIncreased وReduced وLaunched وNegotiated وOptimized."],
    recMore: ["أضف إنجازات أخرى", "اذكر من 3 إلى 5 إنجازات لكل وظيفة حديثة، وركّز على النتائج أكثر من المهام."],
    skillsListed: (n: number) => (n ? `عدد المهارات في قسمها الخاص: ${n}` : "لم نجد قائمة مستقلة للمهارات"),
    knownSkills: (n: number) => `مهارات وأدوات معروفة في المجال: ${n}`,
    jdFound: (a: number, b: number) => `كلمات الإعلان الموجودة في سيرتك: ${a} من ${b}`,
    recGap: ["أضف الكلمات الناقصة من إعلان الوظيفة", (l: string) => `أضف هذه الكلمات حيث تصف خبرتك بصدق: ${l}.`] as const,
    addJd: "أضف إعلان الوظيفة لقياس توافق الكلمات المفتاحية",
    recSkills: ["وسّع قسم المهارات", "اذكر من 8 إلى 15 مهارة وأداة ترد في الوظائف التي تستهدفها، وافصل بينها بفواصل."],
    veryShort: (n: number) => `السيرة قصيرة جدًا (عدد الكلمات: ${n})`,
    long: (n: number) => `السيرة طويلة (عدد الكلمات: ${n})، والأفضل صفحة أو صفحتان`,
    goodLen: (n: number) => `طول السيرة مناسب (عدد الكلمات: ${n})`,
    symbols: "رموز زخرفية قد لا تقرؤها أنظمة الفرز القديمة",
    clean: "النص نظيف وسهل القراءة آليًا",
    dense: "فقرات طويلة ومتراصة، فاستعمل نقاطًا قصيرة",
    scan: "فقرات ونقاط سهلة القراءة",
    longSent: (n: number) => `جمل طويلة (المعدل: ${n} كلمة)`,
    sentOk: "طول الجمل مناسب",
    tables: "قد توجد جداول أو أعمدة، ويمكن أن تخلط أنظمة الفرز ترتيبها",
    dateFmt: "التواريخ مكتوبة بصيغ مختلفة",
    recLayout: ["بسّط التنسيق", "استعمل عمودًا واحدًا، وتجنّب الجداول ومربعات النص، وقسّم الفقرات الطويلة إلى نقاط من سطر أو سطرين."],
    recSubstance: ["أضف محتوى أكثر", (n: number) => `عدد كلمات سيرتك ${n}، بينما تضم معظم السير القوية بين 300 و700 كلمة. أضف إنجازات بالأرقام لكل وظيفة وقسمًا كاملًا للمهارات.`] as const,
    generic: (w: string) => `عبارة عامة: «${w}»`,
    noWeak: "لا توجد عبارات ضعيفة أو مستهلكة",
    tone: (ok: boolean) => (ok ? "أسلوب مهني وموجز" : "ضمائر المتكلم كثيرة"),
    repeated: (l: string) => `أفعال مكررة: ${l}`,
    varied: "الأفعال متنوعة",
    edu: (ok: boolean) => (ok ? "تفاصيل الدراسة مذكورة" : "تفاصيل الدراسة ناقصة"),
    cert: (ok: boolean) => (ok ? "الشهادات المهنية تدعم سيرتك" : "فكّر في إضافة شهادات مهنية مناسبة"),
    recGeneric: ["استبدل العبارات العامة", (l: string) => `اكتب أفعالًا ونتائج ملموسة بدل «${l}».`] as const,
    recVary: ["نوّع الأفعال", (v: string) => `تبدأ عدة إنجازات بالفعل «${v}». نوّعها بأفعال مثل Delivered وStreamlined وCoordinated وImproved.`] as const,
    quoteJoin: "»، «",
  },
};

/* ------------------------------------------------------------------ */
/* Text helpers                                                        */
/* ------------------------------------------------------------------ */

const norm = (s: string) => s.toLowerCase().normalize("NFKC").replace(/[’']/g, "'").replace(/\s+/g, " ");
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));
const status = (score: number): Status => (score >= 75 ? "good" : score >= 50 ? "fair" : "poor");
const wordsOf = (s: string) => s.split(/\s+/).filter(Boolean);

function stem(w: string) {
  if (w.length > 4 && w.endsWith("ies")) return w.slice(0, -3) + "y";
  if (w.length > 4 && /(ches|shes|xes|ses)$/.test(w)) return w.slice(0, -2);
  if (w.length > 3 && w.endsWith("s") && !w.endsWith("ss")) return w.slice(0, -1);
  return w;
}

function tokenize(s: string): string[] {
  return norm(s)
    .split(/[^\p{L}\p{N}+#./-]+/u)
    .map((t) => t.replace(/^[./-]+|[./-]+$/g, ""))
    .filter((t) => t.length > 1 && !STOPWORDS.has(t) && !/^\d+$/.test(t));
}

export function containsTerm(haystack: string, term: string): boolean {
  const t = norm(term);
  const variants = new Set([t, stem(t), t.endsWith("y") ? t.slice(0, -1) + "ies" : t + "s"]);
  for (const v of variants) {
    const re = new RegExp(`(^|[^\\p{L}\\p{N}])${escapeRe(v)}($|[^\\p{L}\\p{N}])`, "u");
    if (re.test(haystack)) return true;
  }
  return false;
}

/* ------------------------------------------------------------------ */
/* Keyword extraction & job matching                                   */
/* ------------------------------------------------------------------ */

export function extractKeywords(jd: string, max = 25): string[] {
  const text = norm(jd);
  const scores = new Map<string, number>();
  const bump = (k: string, n: number) => scores.set(k, (scores.get(k) || 0) + n);

  for (const p of KNOWN_PHRASES) if (containsTerm(text, p)) bump(p, 6 + (text.split(p).length - 1));

  const rawWords = text.split(/[^\p{L}\p{N}+#.]+/u).filter(Boolean);
  for (let i = 0; i < rawWords.length - 1; i++) {
    const a = rawWords[i], b = rawWords[i + 1];
    if (STOPWORDS.has(a) || STOPWORDS.has(b) || a.length < 3 || b.length < 3) continue;
    const bg = `${a} ${b}`;
    const c = text.split(bg).length - 1;
    if (c >= 2) bump(bg, 3 + c);
  }

  const counts = new Map<string, { n: number; surface: string }>();
  tokenize(jd).forEach((t) => {
    const k = stem(t);
    const cur = counts.get(k);
    counts.set(k, { n: (cur?.n || 0) + 1, surface: cur?.surface ?? t });
  });
  for (const [, { n, surface }] of counts) {
    if (surface.length < 3 || STOPWORDS.has(stem(surface))) continue;
    const technical = /[+#.]|\d/.test(surface) || surface.length >= 8;
    if (n < 2 && !technical) continue;
    bump(surface, n * 1.5 + (technical ? 1.5 : 0));
  }

  const ranked = [...scores.entries()].sort((a, b) => b[1] - a[1]).map(([k]) => k);
  const picked: string[] = [];
  for (const k of ranked) {
    if (picked.length >= max) break;
    if (!k.includes(" ") && picked.some((p) => p.includes(" ") && p.split(" ").includes(k))) continue;
    if (picked.some((p) => stem(p) === stem(k))) continue;
    picked.push(k);
  }
  return picked;
}

export function keywordMatch(cv: string, jd: string): KeywordReport {
  const keys = extractKeywords(jd);
  const hay = norm(cv);
  const matched: string[] = [];
  const missing: string[] = [];
  keys.forEach((k) => (containsTerm(hay, k) ? matched : missing).push(k));
  return { matched, missing, matchRate: keys.length ? Math.round((matched.length / keys.length) * 100) : 0 };
}

/* ------------------------------------------------------------------ */
/* Section segmentation                                                */
/* ------------------------------------------------------------------ */

type SecKey = SectionRule["key"];

function headingKey(line: string): SecKey | null {
  const l = line.trim();
  if (!l || l.length > 48 || wordsOf(l).length > 5) return null;
  for (const r of SECTION_RULES) {
    const re = new RegExp(r.patterns.source, "i");
    if (re.test(l)) return r.key;
  }
  return null;
}

export function segment(text: string): { header: string; sections: Partial<Record<SecKey, string>> } {
  const lines = text.split(/\r?\n/);
  const sections: Partial<Record<SecKey, string>> = {};
  const header: string[] = [];
  let current: SecKey | null = null;
  for (const line of lines) {
    const k = headingKey(line);
    if (k) {
      current = k;
      sections[k] = sections[k] ?? "";
      continue;
    }
    if (current) sections[current] += line + "\n";
    else header.push(line);
  }
  return { header: header.join("\n"), sections };
}

function bulletLines(text: string): string[] {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const marker = /^([•\-–*▪◦●■►]|\d+[.)])\s+/;
  const bullets = lines.filter((l) => marker.test(l)).map((l) => l.replace(marker, ""));
  if (bullets.length >= 3) return bullets;
  // PDF extraction often drops bullet glyphs: fall back to sentence-like lines
  return lines.filter((l) => wordsOf(l).length >= 6 && wordsOf(l).length <= 45 && !/^\S+@\S+$/.test(l));
}

const firstWord = (s: string) => norm(s).split(/[\s,:;]/)[0]?.replace(/[^\p{L}]/gu, "") ?? "";
const isQuantified = (s: string) => /(\d+\s?[%+]?|\$|€|£|\bDZD\b|\bDA\b|million|milliard|\bk\b)/i.test(s);

/* ------------------------------------------------------------------ */
/* Scoring                                                             */
/* ------------------------------------------------------------------ */

/**
 * DZHire ATS compatibility assessment.
 * Six weighted categories, each scored 0–100 from deterministic checks on the CV text.
 * Weights: Experience 25 · Skills & Keywords 20 · Structure 20 · Formatting 15 · Summary 10 · Content 10.
 */
export const WEIGHTS = { experience: 25, keywords: 20, structure: 20, formatting: 15, summary: 10, content: 10 } as const;

export function analyzeCv(cvText: string, jobDescription?: string, lang: Lang = "en"): AtsReport {
  const M = MSG[lang];
  const label = (r: SectionRule) => pick(lang, r.label, SECTION_LABELS_FR[r.key] ?? r.label, SECTION_LABELS_AR[r.key] ?? r.label);
  const text = cvText.replace(/ /g, " ").replace(/\r/g, "").trim();
  const lower = norm(text);
  const words = wordsOf(text).length;
  const hasJD = !!jobDescription && wordsOf(jobDescription).length >= 15;
  const { header, sections } = segment(text);
  const recs: Recommendation[] = [];
  const cats: CategoryResult[] = [];

  /* ---------- CV Structure: sections + contact details ---------- */
  const email = /[\w.+-]+@[\w-]+\.[\w.-]+/.test(text);
  const phone = /(\+?\d[\d\s().-]{7,}\d)/.test(text);
  const linkedin = /linkedin\.com\/(in|pub)\//i.test(text);
  const location =
    /\b(algiers|alger|oran|constantine|annaba|blida|s[ée]tif|tlemcen|b[ée]ja[ïi]a|batna|tizi[- ]ouzou|algeria|alg[ée]rie|tunisia|tunisie|morocco|maroc|france|paris|london|dubai|canada|montreal|montr[ée]al|qatar|doha|riyadh)\b/i.test(text) ||
    /\b[A-Z][a-zé]+,\s*[A-Z][a-zé]+\b/.test(header);
  const found = SECTION_RULES.filter((r) => sections[r.key] !== undefined);
  const missingReq = SECTION_RULES.filter((r) => r.required && sections[r.key] === undefined);
  const reqTotal = SECTION_RULES.filter((r) => r.required).length;
  const contactPts = (email ? 12 : 0) + (phone ? 10 : 0) + (linkedin ? 4 : 0) + (location ? 4 : 0); // /30
  const sectionPts = ((reqTotal - missingReq.length) / reqTotal) * 60; // /60
  const optionalPts = Math.min(found.filter((r) => !r.required).length, 2) * 5; // /10
  const structure: Finding[] = [
    { ok: email, text: M.email(email) },
    { ok: phone, text: M.phone(phone) },
    { ok: linkedin, text: M.linkedin(linkedin) },
    { ok: location, text: M.location(location) },
    ...found.map((r) => ({ ok: true, text: M.sectionFound(label(r)) })),
    ...missingReq.map((r) => ({ ok: false, text: M.sectionMissing(label(r)) })),
  ];
  cats.push(mk("structure", M.cat.structure, contactPts + sectionPts + optionalPts, WEIGHTS.structure, structure));
  if (!email || !phone)
    recs.push({ priority: "high", title: M.recContact[0], detail: M.recContact[1] });
  if (missingReq.length)
    recs.push({
      priority: "high",
      title: M.recHeadings(missingReq.map(label).join(", ")),
      detail: M.recHeadingsDetail,
    });
  if (!linkedin)
    recs.push({ priority: "low", title: M.recLinkedin[0], detail: M.recLinkedin[1] });

  /* ---------- Professional Summary ---------- */
  const summary = (sections.summary ?? "").trim();
  const sw = wordsOf(summary).length;
  const sumFind: Finding[] = [];
  let sumScore = 0;
  if (!summary) {
    sumFind.push({ ok: false, text: M.noSummary });
    recs.push({ priority: "high", title: M.recSummary[0], detail: M.recSummary[1] });
  } else {
    sumScore += 35;
    const goodLen = sw >= 30 && sw <= 110;
    sumScore += goodLen ? 25 : sw >= 15 ? 12 : 0;
    sumFind.push({ ok: goodLen, text: M.sumLen(goodLen, sw) });
    const years = /\b\d+\+?\s*(years?|ans|yrs)\b/i.test(summary);
    sumScore += years ? 15 : 0;
    sumFind.push({ ok: years, text: M.years(years) });
    const metric = isQuantified(summary);
    sumScore += metric ? 15 : 0;
    sumFind.push({ ok: metric, text: M.metric(metric) });
    const fp = (norm(summary).match(/\b(i|my|me|je|mon|ma|mes)\b/g) || []).length;
    sumScore += fp <= 1 ? 10 : 0;
    sumFind.push({ ok: fp <= 1, text: M.voice(fp <= 1) });
    if (!goodLen || !metric)
      recs.push({ priority: "medium", title: M.recSummaryStrong[0], detail: M.recSummaryStrong[1] });
  }
  cats.push(mk("summary", M.cat.summary, sumScore, WEIGHTS.summary, sumFind));

  /* ---------- Experience Quality ---------- */
  const expText = sections.experience ?? (sections.summary !== undefined ? "" : text);
  const bullets = bulletLines(expText || text);
  const quantified = bullets.filter(isQuantified);
  const actioned = bullets.filter((b) => ACTION_VERBS.has(firstWord(b)));
  const qRate = bullets.length ? quantified.length / bullets.length : 0;
  const aRate = bullets.length ? actioned.length / bullets.length : 0;
  const roleDates = (expText.match(/\b(19|20)\d{2}\b/g) || []).length + (/(present|current|aujourd'hui|actuel)/i.test(expText) ? 1 : 0);
  let expScore = 0;
  if (!sections.experience && bullets.length < 3) {
    expScore = 15;
  } else {
    expScore = Math.min(bullets.length, 8) * 3.75 + qRate * 30 + aRate * 25 + (roleDates >= 2 ? 15 : roleDates === 1 ? 7 : 0);
  }
  cats.push(
    mk("experience", M.cat.experience, expScore, WEIGHTS.experience, [
      { ok: bullets.length >= 6, text: M.bullets(bullets.length) },
      { ok: qRate >= 0.4, text: M.quantified(quantified.length, bullets.length) },
      { ok: aRate >= 0.5, text: M.actioned(actioned.length, bullets.length) },
      { ok: roleDates >= 2, text: M.dates(roleDates >= 2) },
    ]),
  );
  if (qRate < 0.4)
    recs.push({ priority: "high", title: M.recQuantify[0], detail: M.recQuantify[1] });
  if (aRate < 0.5)
    recs.push({ priority: "medium", title: M.recVerbs[0], detail: M.recVerbs[1] });
  if (bullets.length < 6)
    recs.push({ priority: "medium", title: M.recMore[0], detail: M.recMore[1] });

  /* ---------- Skills & Keywords ---------- */
  let keywords: KeywordReport | null = null;
  const skillsText = sections.skills ?? "";
  const skillItems = skillsText.split(/[,•|\n;·]/).map((s) => s.trim()).filter((s) => s && s.length < 45);
  const known = KNOWN_PHRASES.filter((p) => containsTerm(lower, p));
  const kwFind: Finding[] = [
    { ok: skillItems.length >= 6, text: M.skillsListed(skillItems.length) },
    { ok: known.length >= 5, text: M.knownSkills(known.length) },
  ];
  let kwScore: number;
  if (hasJD) {
    keywords = keywordMatch(text, jobDescription!);
    kwScore = keywords.matchRate * 0.75 + Math.min(skillItems.length, 10) * 1.5 + Math.min(known.length, 10);
    kwFind.unshift({ ok: keywords.matchRate >= 60, text: M.jdFound(keywords.matched.length, keywords.matched.length + keywords.missing.length) });
    if (keywords.missing.length)
      recs.push({
        priority: keywords.matchRate < 50 ? "high" : "medium",
        title: M.recGap[0],
        detail: M.recGap[1](keywords.missing.slice(0, 8).join(", ")),
      });
  } else {
    kwScore = Math.min(skillItems.length, 12) * 4.5 + Math.min(known.length, 10) * 4.6;
    kwFind.push({ ok: false, text: M.addJd });
  }
  if (skillItems.length < 6)
    recs.push({ priority: "medium", title: M.recSkills[0], detail: M.recSkills[1] });
  cats.push(mk("keywords", M.cat.keywords, kwScore, WEIGHTS.keywords, kwFind));

  /* ---------- Formatting & readability / ATS compatibility ---------- */
  const fmtFind: Finding[] = [];
  let fmt = 100;
  if (words < 250) { fmt -= 30; fmtFind.push({ ok: false, text: M.veryShort(words) }); }
  else if (words > 1100) { fmt -= 20; fmtFind.push({ ok: false, text: M.long(words) }); }
  else fmtFind.push({ ok: true, text: M.goodLen(words) });
  const oddChars = (text.match(/[★☆✓✔✗✘♦❖➢➤◆□▶→⇒]/g) || []).length;
  if (oddChars > 3) { fmt -= 15; fmtFind.push({ ok: false, text: M.symbols }); }
  else fmtFind.push({ ok: true, text: M.clean });
  const longLines = text.split("\n").filter((l) => wordsOf(l).length > 55).length;
  if (longLines > 1) { fmt -= 15; fmtFind.push({ ok: false, text: M.dense }); }
  else fmtFind.push({ ok: true, text: M.scan });
  const sentences = text.split(/[.!?]\s|\n/).map((s) => wordsOf(s).length).filter((n) => n > 3);
  const avgSentence = sentences.length ? sentences.reduce((a, b) => a + b, 0) / sentences.length : 0;
  if (avgSentence > 28) { fmt -= 10; fmtFind.push({ ok: false, text: M.longSent(Math.round(avgSentence)) }); }
  else fmtFind.push({ ok: true, text: M.sentOk });
  const tableish = text.split("\n").filter((l) => (l.match(/\s{4,}|\t/g) || []).length >= 3).length;
  if (tableish > 3) { fmt -= 15; fmtFind.push({ ok: false, text: M.tables }); }
  const dateFormats = new Set((text.match(/\b(\d{1,2}\/\d{4}|\d{4}-\d{2}|[A-Za-zéû]{3,9}\.?\s\d{4}|\b\d{4}\b)/g) || []).map((d) => (/^\d{4}$/.test(d) ? "y" : /\//.test(d) ? "m/y" : /-/.test(d) ? "y-m" : "mon y")));
  if (dateFormats.size > 2) { fmt -= 10; fmtFind.push({ ok: false, text: M.dateFmt }); }
  cats.push(mk("formatting", M.cat.formatting, fmt, WEIGHTS.formatting, fmtFind));
  if (longLines > 1 || tableish > 3)
    recs.push({ priority: "medium", title: M.recLayout[0], detail: M.recLayout[1] });
  if (words < 250)
    recs.push({ priority: "medium", title: M.recSubstance[0], detail: M.recSubstance[1](words) });

  /* ---------- Content Quality ---------- */
  const weak = WEAK_PHRASES.filter((p) => lower.includes(p));
  const fpAll = (lower.match(/\b(i|my|me|je|mon|ma|mes)\b/g) || []).length;
  const capsLines = text.split("\n").filter((l) => l.length > 40 && l === l.toUpperCase() && /[A-Z]/.test(l)).length;
  const verbCounts = new Map<string, number>();
  bullets.forEach((b) => {
    const v = firstWord(b);
    if (v) verbCounts.set(v, (verbCounts.get(v) || 0) + 1);
  });
  const repeated = [...verbCounts.entries()].filter(([, c]) => c >= 3).map(([v]) => v);
  const hasEdu = sections.education !== undefined;
  const hasCert = sections.certifications !== undefined;
  let content = 100 - weak.length * 12 - (fpAll > 4 ? 15 : 0) - capsLines * 5 - repeated.length * 8 - (hasEdu ? 0 : 10);
  content += hasCert ? 5 : 0;
  const contentFind: Finding[] = [
    ...(weak.length ? weak.slice(0, 4).map((w) => ({ ok: false, text: M.generic(w) })) : [{ ok: true, text: M.noWeak }]),
    { ok: fpAll <= 4, text: M.tone(fpAll <= 4) },
    ...(repeated.length ? [{ ok: false, text: M.repeated(repeated.slice(0, 3).join(", ")) }] : [{ ok: true, text: M.varied }]),
    { ok: hasEdu, text: M.edu(hasEdu) },
    { ok: hasCert, text: M.cert(hasCert) },
  ];
  cats.push(mk("content", M.cat.content, content, WEIGHTS.content, contentFind));
  if (weak.length)
    recs.push({ priority: "low", title: M.recGeneric[0], detail: M.recGeneric[1](weak.slice(0, 3).join(M.quoteJoin)) });
  if (repeated.length)
    recs.push({ priority: "low", title: M.recVary[0], detail: M.recVary[1](repeated[0]) });

  /* ---------- Totals ---------- */
  const total = clamp(cats.reduce((s, c) => s + (c.score * c.weight) / 100, 0));
  const grade = M.grade[total >= 85 ? 0 : total >= 70 ? 1 : total >= 55 ? 2 : 3];
  const order = { high: 0, medium: 1, low: 2 } as const;
  recs.sort((a, b) => order[a.priority] - order[b.priority]);

  const orderCats: CategoryResult["key"][] = ["content", "structure", "formatting", "keywords", "summary", "experience"];
  cats.sort((a, b) => orderCats.indexOf(a.key) - orderCats.indexOf(b.key));

  const strengths = cats.flatMap((c) => c.findings.filter((f) => f.ok).map((f) => f.text));
  const improvements = cats
    .slice()
    .sort((a, b) => a.score - b.score)
    .flatMap((c) => c.findings.filter((f) => !f.ok).map((f) => f.text));

  return {
    score: total,
    grade,
    categories: cats,
    strengths: strengths.slice(0, 8),
    improvements: improvements.slice(0, 8),
    keywords,
    stats: {
      words,
      bullets: bullets.length,
      quantifiedBullets: quantified.length,
      actionVerbBullets: actioned.length,
      sectionsFound: found.map(label),
      sectionsMissing: missingReq.map(label),
    },
    recommendations: dedupe(recs),
    engine: "rules",
  };
}

function mk(key: CategoryResult["key"], label: string, score: number, weight: number, findings: Finding[]): CategoryResult {
  const s = clamp(score);
  return { key, label, score: s, weight, status: status(s), findings };
}

function dedupe(r: Recommendation[]) {
  const seen = new Set<string>();
  return r.filter((x) => (seen.has(x.title) ? false : (seen.add(x.title), true)));
}
