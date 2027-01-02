import type { CvLang as Lang } from "@/i18n/config";
import type { CVData, Section } from "./types";
import { SECTION_TITLES } from "./types";

export const uid = () =>
  Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

export function defaultSections(lang: Lang = "en"): Section[] {
  return (["summary", "experience", "education", "certifications", "skills", "languages"] as const).map(
    (type) => ({ id: type, type, title: SECTION_TITLES[lang][type], visible: true }),
  );
}

/*
 * The two model CVs below are fully anonymous: no person, no real or invented company or school, and no
 * specific profession. Each job has duties first, then results that start with "Réalisation :" / "Achievement:".
 * Their length is set to fill one A4 page in Word and PDF: check it with scripts/check-cv-pages.ts after a change.
 */
interface Model {
  title: string;
  summary: string;
  jobs: { role: string; company: string; start: string; end: string; bullets: string[] }[];
  studies: { degree: string; school: string; start: string; end: string; details: string }[];
  skills: string[];
  technicalSkills: string[];
  certifications: { name: string; issuer: string; year: string }[];
  languages: { name: string; level: string }[];
}

const CONTACT = {
  en: { fullName: "FULL NAME", email: "name@email.com", phone: "+000 000 000 000", location: "City, Country", linkedin: "linkedin.com/in/yourname", website: "" },
  fr: { fullName: "NOM COMPLET", email: "nom@email.com", phone: "+000 000 000 000", location: "Ville, Pays", linkedin: "linkedin.com/in/votrenom", website: "" },
};

/** The text between brackets is what the person replaces. */
const TEMPLATE: Record<Lang, Model> = {
  en: {
    title: "Target Job Title",
    summary:
      "[Job title] with [number] years of experience in [field]. Skilled in [key skill 1], [key skill 2] and [key skill 3], with a record of [type of result, with a number]. Organized, reliable and comfortable working in a team, now looking to bring this experience to [type of company or position].",
    jobs: [
      {
        role: "Job Title",
        company: "Company Name",
        start: "Month YYYY",
        end: "",
        bullets: [
          "Managed [main task] every day, following [rules, quality standards or deadlines].",
          "Planned and followed up [projects, orders or files] from the first request to delivery.",
          "Coordinated the work of [number] people and shared information with [teams or partners].",
          "Prepared [reports, documents or tables] for [manager or client] every [week or month].",
          "Achievement: improved [result] by [X%] in [period] by [action you took].",
          "Achievement: reduced [time, cost or errors] by [X%] thanks to [method or tool].",
        ],
      },
      {
        role: "Job Title",
        company: "Company Name",
        start: "Month YYYY",
        end: "Month YYYY",
        bullets: [
          "Handled [number] [requests, clients or operations] per [day or week].",
          "Checked and updated [data, stock or documents] in [software or tool].",
          "Welcomed, informed and assisted [clients, users or colleagues].",
          "Took part in [meetings, projects or events] and passed on useful information to the team.",
          "Achievement: reached [X%] of the [target] set for [period].",
          "Achievement: set up [new method], now used by [team or service].",
        ],
      },
    ],
    studies: [
      { degree: "Degree Name, Field of Study", school: "University or School Name", start: "YYYY", end: "YYYY", details: "Optional: honours, relevant coursework or final project." },
      { degree: "Diploma or Training", school: "School or Training Centre", start: "YYYY", end: "YYYY", details: "Optional: subjects studied or skills acquired." },
    ],
    skills: ["Professional Skill 1", "Professional Skill 2", "Professional Skill 3", "Soft Skill"],
    technicalSkills: ["Software or Tool", "Technical Skill", "Method or Standard", "Industry Keyword"],
    certifications: [
      { name: "Certification Name", issuer: "Issuing Organization", year: "YYYY" },
      { name: "Certification Name", issuer: "Issuing Organization", year: "YYYY" },
    ],
    languages: [
      { name: "Language", level: "Native" },
      { name: "Language", level: "Professional (B2/C1)" },
      { name: "Language", level: "Intermediate (B1)" },
    ],
  },
  fr: {
    title: "Poste cible",
    summary:
      "[Intitulé du poste] avec [nombre] ans d'expérience dans [domaine]. Compétences solides en [compétence clé 1], [compétence clé 2] et [compétence clé 3], avec [type de résultat chiffré]. Organisé(e), fiable et à l'aise en équipe, à la recherche d'un poste dans [type d'entreprise].",
    jobs: [
      {
        role: "Intitulé du poste",
        company: "Nom de l'entreprise",
        start: "Mois AAAA",
        end: "",
        bullets: [
          "Géré [tâche principale] au quotidien, dans le respect de [règles, normes ou délais].",
          "Planifié et suivi [projets, commandes ou dossiers], de la demande jusqu'à la livraison.",
          "Coordonné le travail de [nombre] personnes et informé [équipes ou partenaires].",
          "Préparé [rapports ou documents] pour [responsable ou client] chaque [semaine ou mois].",
          "Réalisation : amélioré [résultat] de [X %] en [durée] grâce à [action menée].",
          "Réalisation : réduit [délai, coût ou erreurs] de [X %] avec [méthode ou outil].",
        ],
      },
      {
        role: "Intitulé du poste",
        company: "Nom de l'entreprise",
        start: "Mois AAAA",
        end: "Mois AAAA",
        bullets: [
          "Traité [nombre] [demandes, clients ou opérations] par [jour ou semaine].",
          "Contrôlé et mis à jour [données, stocks ou documents] dans [logiciel ou outil].",
          "Accueilli, informé et accompagné [clients, usagers ou collègues].",
          "Participé à [réunions, projets ou événements] et transmis les informations utiles à l'équipe.",
          "Réalisation : atteint [X %] de [l'objectif] fixé pour [période].",
          "Réalisation : mis en place [nouvelle méthode], utilisée depuis par [équipe ou service].",
        ],
      },
    ],
    studies: [
      { degree: "Intitulé du diplôme, spécialité", school: "Nom de l'université ou de l'école", start: "AAAA", end: "AAAA", details: "Facultatif : mention, cours pertinents ou projet de fin d'études." },
      { degree: "Diplôme ou formation", school: "École ou centre de formation", start: "AAAA", end: "AAAA", details: "Facultatif : matières étudiées ou compétences acquises." },
    ],
    skills: ["Organisation", "Communication", "Travail en équipe", "[Autre qualité]"],
    technicalSkills: ["Logiciel ou outil", "Compétence technique", "Méthode ou norme", "Mot-clé du secteur"],
    certifications: [
      { name: "Nom du certificat", issuer: "Organisme", year: "AAAA" },
      { name: "Nom du certificat", issuer: "Organisme", year: "AAAA" },
    ],
    languages: [
      { name: "Langue", level: "Langue maternelle" },
      { name: "Langue", level: "Professionnel (B2/C1)" },
      { name: "Langue", level: "Intermédiaire (B1)" },
    ],
  },
};

/** The same CV once filled in, with work that exists in almost every job. */
const EXAMPLE: Record<Lang, Model> = {
  en: {
    title: "Target Job Title",
    summary:
      "Professional with 6 years of experience in daily operations, client service and team coordination. Skilled in planning, problem solving and reporting, with a 20% improvement in processing times in the last position. Organized, reliable and comfortable with digital tools, in Arabic, French and English.",
    jobs: [
      {
        role: "Job Title",
        company: "Company A",
        start: "Mar 2021",
        end: "",
        bullets: [
          "Managed daily operations and set the priorities of a team of 6 people.",
          "Planned and followed up 25 files per month, from the first request to delivery.",
          "Coordinated the exchange of information between internal teams, suppliers and clients.",
          "Prepared weekly reports and presented the results to management.",
          "Achievement: improved processing times by 20% in one year by reorganizing the workflow.",
          "Achievement: reduced errors by 30% thanks to a shared checklist used by the whole team.",
        ],
      },
      {
        role: "Job Title",
        company: "Company B",
        start: "Jul 2018",
        end: "Feb 2021",
        bullets: [
          "Handled about 40 requests per day, by phone, by email and on site.",
          "Checked and updated the database, documents and stock records.",
          "Welcomed, informed and assisted clients through to the solution of their request.",
          "Took part in team meetings and shared useful information with colleagues.",
          "Achievement: reached 95% client satisfaction over two consecutive years.",
          "Achievement: trained 4 new colleagues, who became independent in under one month.",
        ],
      },
    ],
    studies: [
      { degree: "Bachelor's Degree, Field of Study", school: "University Name", start: "2015", end: "2018", details: "Final project completed with a partner company." },
      { degree: "Professional Training", school: "Training Centre", start: "2019", end: "2019", details: "Digital tools, organization and professional communication." },
    ],
    skills: ["Planning", "Client Service", "Teamwork", "Problem Solving"],
    technicalSkills: ["Word", "Excel", "Email and Calendar", "Database Management"],
    certifications: [
      { name: "Certification Name", issuer: "Issuing Organization", year: "2023" },
      { name: "Certification Name", issuer: "Issuing Organization", year: "2021" },
    ],
    languages: [
      { name: "Arabic", level: "Native" },
      { name: "French", level: "Fluent (C1)" },
      { name: "English", level: "Professional (B2)" },
    ],
  },
  fr: {
    title: "Poste cible",
    summary:
      "Professionnel(le) avec 6 ans d'expérience dans la gestion quotidienne, le service client et la coordination d'équipe. Compétences solides en planification, résolution de problèmes et reporting, avec des délais améliorés de 20 % au dernier poste. Organisé(e), fiable et à l'aise avec les outils numériques.",
    jobs: [
      {
        role: "Intitulé du poste",
        company: "Entreprise A",
        start: "Mars 2021",
        end: "",
        bullets: [
          "Géré les opérations quotidiennes et fixé les priorités d'une équipe de 6 personnes.",
          "Planifié et suivi 25 dossiers par mois, de la première demande jusqu'à la livraison.",
          "Coordonné les échanges entre les équipes internes, les fournisseurs et les clients.",
          "Préparé des rapports hebdomadaires et présenté les résultats à la direction.",
          "Réalisation : amélioré les délais de traitement de 20 % en un an en réorganisant le travail.",
          "Réalisation : réduit les erreurs de 30 % grâce à une liste de contrôle commune à l'équipe.",
        ],
      },
      {
        role: "Intitulé du poste",
        company: "Entreprise B",
        start: "Juil. 2018",
        end: "Févr. 2021",
        bullets: [
          "Traité environ 40 demandes par jour, par téléphone, par e-mail et sur place.",
          "Contrôlé et mis à jour la base de données, les documents et l'état des stocks.",
          "Accueilli, informé et accompagné les clients jusqu'à la solution de leur demande.",
          "Participé aux réunions d'équipe et transmis les informations utiles aux collègues.",
          "Réalisation : atteint 95 % de clients satisfaits pendant deux années consécutives.",
          "Réalisation : formé 4 nouveaux collègues, devenus autonomes en moins d'un mois.",
        ],
      },
    ],
    studies: [
      { degree: "Licence, spécialité", school: "Nom de l'université", start: "2015", end: "2018", details: "Projet de fin d'études réalisé avec une entreprise partenaire." },
      { degree: "Formation professionnelle", school: "Centre de formation", start: "2019", end: "2019", details: "Outils numériques, organisation et communication professionnelle." },
    ],
    skills: ["Organisation", "Communication", "Travail en équipe", "Résolution de problèmes"],
    technicalSkills: ["Word", "Excel", "Messagerie et agenda", "Gestion de base de données"],
    certifications: [
      { name: "Nom du certificat", issuer: "Organisme", year: "2023" },
      { name: "Nom du certificat", issuer: "Organisme", year: "2021" },
    ],
    languages: [
      { name: "Arabe", level: "Langue maternelle" },
      { name: "Français", level: "Courant (C1)" },
      { name: "Anglais", level: "Professionnel (B2)" },
    ],
  },
};

function fromModel(m: Model, lang: Lang, updatedAt: string): CVData {
  const place = CONTACT[lang].location;
  return {
    version: 1,
    lang,
    personal: { ...CONTACT[lang], title: m.title },
    summary: m.summary,
    experience: m.jobs.map((j, i) => ({ ...j, id: `exp${i + 1}`, location: place, current: !j.end, bullets: [...j.bullets] })),
    education: m.studies.map((e, i) => ({ ...e, id: `edu${i + 1}`, location: place })),
    skills: [...m.skills],
    technicalSkills: [...m.technicalSkills],
    certifications: m.certifications.map((c, i) => ({ ...c, id: `cert${i + 1}` })),
    languages: m.languages.map((l, i) => ({ ...l, id: `lang${i + 1}` })),
    custom: {},
    sections: defaultSections(lang),
    updatedAt,
  };
}

/** Filled-in example behind the builder's "Load example" button. */
export const sampleCV = (lang: Lang = "en"): CVData => fromModel(EXAMPLE[lang], lang, new Date().toISOString());

/** Text to complete: the free Word template, and the builder's first run. */
export const templateCV = (lang: Lang = "en"): CVData => fromModel(TEMPLATE[lang], lang, new Date(0).toISOString());

export function emptyCV(lang: Lang = "en"): CVData {
  return {
    version: 1,
    lang,
    personal: { fullName: "", title: "", email: "", phone: "", location: "", linkedin: "", website: "" },
    summary: "",
    experience: [],
    education: [],
    skills: [],
    technicalSkills: [],
    certifications: [],
    languages: [],
    custom: {},
    sections: defaultSections(lang),
    updatedAt: new Date().toISOString(),
  };
}
