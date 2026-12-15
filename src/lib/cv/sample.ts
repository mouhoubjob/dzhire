import type { Lang } from "@/i18n/config";
import type { CVData, Section } from "./types";
import { SECTION_TITLES } from "./types";

export const uid = () =>
  Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

export function defaultSections(lang: Lang = "en"): Section[] {
  return (["summary", "experience", "education", "certifications", "skills", "languages"] as const).map(
    (type) => ({ id: type, type, title: SECTION_TITLES[lang][type], visible: true }),
  );
}

/** Example CV behind the builder's "Load example" button. */
export function sampleCV(lang: Lang = "en"): CVData {
  if (lang === "fr") return sampleCvFr();
  return {
    version: 1,
    lang: "en",
    personal: {
      fullName: "FULL NAME",
      title: "Senior Marketing Analyst",
      email: "name@email.com",
      phone: "+000 000 000 000",
      location: "City, Country",
      linkedin: "linkedin.com/in/yourname",
      website: "",
    },
    summary:
      "Data-driven marketing analyst with 6+ years of experience turning customer and campaign data into growth strategies. Led analytics for multi-channel campaigns reaching 2M+ users, improved conversion rates by 27% and built self-serve dashboards adopted by 40+ stakeholders. Fluent in Arabic, French and English.",
    experience: [
      {
        id: uid(),
        role: "Senior Marketing Analyst",
        company: "Nexa Retail Group",
        location: "Algiers, Algeria",
        start: "Mar 2021",
        end: "",
        current: true,
        bullets: [
          "Led end-to-end analytics for 30+ campaigns per year, increasing marketing ROI by 22%.",
          "Built a customer segmentation model in SQL and Python that lifted email conversion by 27%.",
          "Designed Power BI dashboards used weekly by 40+ managers, cutting reporting time by 60%.",
        ],
      },
      {
        id: uid(),
        role: "Marketing Analyst",
        company: "Sahel Telecom",
        location: "Oran, Algeria",
        start: "Jul 2018",
        end: "Feb 2021",
        current: false,
        bullets: [
          "Analyzed churn drivers across 500K subscribers and proposed retention offers that reduced churn by 9%.",
          "Automated monthly KPI reporting with Excel VBA and SQL, saving 15 hours per month.",
        ],
      },
    ],
    education: [
      {
        id: uid(),
        degree: "Master's Degree in Marketing and Data Analytics",
        school: "University of Algiers 3",
        location: "Algiers, Algeria",
        start: "2016",
        end: "2018",
        details: "Thesis: Predicting customer lifetime value in telecom.",
      },
    ],
    skills: ["Marketing Analytics", "Customer Segmentation", "Stakeholder Communication", "Campaign Strategy"],
    technicalSkills: ["SQL", "Python (pandas)", "Power BI", "Google Analytics 4", "A/B Testing", "Excel (Advanced)"],
    certifications: [
      { id: uid(), name: "Google Data Analytics Professional Certificate", issuer: "Google", year: "2022" },
      { id: uid(), name: "Microsoft Certified: Power BI Data Analyst Associate", issuer: "Microsoft", year: "2023" },
    ],
    languages: [
      { id: uid(), name: "Arabic", level: "Native" },
      { id: uid(), name: "French", level: "Fluent (C1)" },
      { id: uid(), name: "English", level: "Professional (C1)" },
    ],
    custom: {},
    sections: defaultSections(lang),
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Placeholder-guided content for the free downloadable Word template and the builder's first run.
 * Fully anonymous: no person's name and no specific profession.
 */
export function templateCV(lang: Lang = "en"): CVData {
  if (lang === "fr") return templateCvFr();
  return {
    version: 1,
    lang: "en",
    personal: {
      fullName: "FULL NAME",
      title: "Target Job Title",
      email: "name@email.com",
      phone: "+000 000 000 000",
      location: "City, Country",
      linkedin: "linkedin.com/in/yourname",
      website: "",
    },
    summary:
      "Write 3–4 lines tailored to the job you want: your target job title, your years of experience, 2–3 key skills taken from the job description and one measurable achievement (for example a percentage, an amount, or a number of clients or projects).",
    experience: [
      {
        id: "exp1",
        role: "Job Title",
        company: "Company Name",
        location: "City, Country",
        start: "Month YYYY",
        end: "",
        current: true,
        bullets: [
          "Start each line with an action verb (Led, Built, Improved, Reduced, Managed).",
          "Add a number to show impact: improved a result by 15%, managed a team of 6, handled 120 requests per week.",
          "Reuse important keywords from the job description where they are true for you.",
        ],
      },
      {
        id: "exp2",
        role: "Job Title",
        company: "Company Name",
        location: "City, Country",
        start: "Month YYYY",
        end: "Month YYYY",
        current: false,
        bullets: [
          "Describe your most relevant responsibility and the result it produced.",
          "Keep each bullet to one or two lines.",
        ],
      },
    ],
    education: [
      {
        id: "edu1",
        degree: "Degree Name, Field of Study",
        school: "University or School Name",
        location: "City, Country",
        start: "YYYY",
        end: "YYYY",
        details: "Optional: honours, relevant coursework or final project.",
      },
    ],
    skills: ["Professional Skill 1", "Professional Skill 2", "Professional Skill 3", "Soft Skill"],
    technicalSkills: ["Software or Tool", "Technical Skill", "Method or Framework", "Industry Keyword"],
    certifications: [
      { id: "cert1", name: "Certification Name", issuer: "Issuing Organization", year: "YYYY" },
    ],
    languages: [
      { id: "lang1", name: "Language", level: "Native" },
      { id: "lang2", name: "Language", level: "Professional (B2/C1)" },
    ],
    custom: {},
    sections: defaultSections(),
    updatedAt: new Date(0).toISOString(),
  };
}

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

function templateCvFr(): CVData {
  return {
    version: 1,
    lang: "fr",
    personal: {
      fullName: "NOM COMPLET",
      title: "Intitulé du poste visé",
      email: "nom@email.com",
      phone: "+000 000 000 000",
      location: "Ville, Pays",
      linkedin: "linkedin.com/in/votrenom",
      website: "",
    },
    summary:
      "Rédigez 3 à 4 lignes adaptées au poste visé : l'intitulé du poste, vos années d'expérience, 2 à 3 compétences clés tirées de l'offre d'emploi et une réalisation chiffrée (par exemple un pourcentage, un montant, ou un nombre de clients ou de projets).",
    experience: [
      {
        id: "exp1",
        role: "Intitulé du poste",
        company: "Nom de l'entreprise",
        location: "Ville, Pays",
        start: "Mois AAAA",
        end: "",
        current: true,
        bullets: [
          "Commencez chaque ligne par un verbe d'action (Piloté, Développé, Amélioré, Réduit, Géré).",
          "Ajoutez un chiffre pour montrer l'impact : résultat amélioré de 15 %, équipe de 6 personnes encadrée, 120 demandes traitées par semaine.",
          "Reprenez les mots-clés importants de l'offre d'emploi lorsqu'ils correspondent réellement à votre parcours.",
        ],
      },
      {
        id: "exp2",
        role: "Intitulé du poste",
        company: "Nom de l'entreprise",
        location: "Ville, Pays",
        start: "Mois AAAA",
        end: "Mois AAAA",
        current: false,
        bullets: [
          "Décrivez votre responsabilité la plus pertinente et le résultat obtenu.",
          "Limitez chaque point à une ou deux lignes.",
        ],
      },
    ],
    education: [
      {
        id: "edu1",
        degree: "Intitulé du diplôme, spécialité",
        school: "Nom de l'université ou de l'école",
        location: "Ville, Pays",
        start: "AAAA",
        end: "AAAA",
        details: "Facultatif : mention, cours pertinents ou projet de fin d'études.",
      },
    ],
    skills: ["Compétence professionnelle 1", "Compétence professionnelle 2", "Compétence professionnelle 3", "Savoir-être"],
    technicalSkills: ["Logiciel ou outil", "Compétence technique", "Méthode ou norme", "Mot-clé du secteur"],
    certifications: [{ id: "cert1", name: "Nom de la certification", issuer: "Organisme de certification", year: "AAAA" }],
    languages: [
      { id: "lang1", name: "Langue", level: "Langue maternelle" },
      { id: "lang2", name: "Langue", level: "Niveau professionnel (B2/C1)" },
    ],
    custom: {},
    sections: defaultSections("fr"),
    updatedAt: new Date(0).toISOString(),
  };
}

function sampleCvFr(): CVData {
  return {
    version: 1,
    lang: "fr",
    personal: {
      fullName: "NOM COMPLET",
      title: "Analyste marketing senior",
      email: "nom@email.com",
      phone: "+000 000 000 000",
      location: "Ville, Pays",
      linkedin: "linkedin.com/in/votrenom",
      website: "",
    },
    summary:
      "Analyste marketing orienté données avec plus de 6 ans d'expérience dans la transformation des données clients et campagnes en stratégies de croissance. A piloté l'analyse de campagnes multicanales touchant plus de 2 millions d'utilisateurs, amélioré le taux de conversion de 27 % et créé des tableaux de bord utilisés par plus de 40 responsables. Trilingue arabe, français et anglais.",
    experience: [
      {
        id: uid(),
        role: "Analyste marketing senior",
        company: "Nexa Retail Group",
        location: "Alger, Algérie",
        start: "Mars 2021",
        end: "",
        current: true,
        bullets: [
          "Piloté l'analyse de bout en bout de plus de 30 campagnes par an, augmentant le ROI marketing de 22 %.",
          "Développé un modèle de segmentation client en SQL et Python qui a amélioré la conversion des e-mails de 27 %.",
          "Conçu des tableaux de bord Power BI utilisés chaque semaine par plus de 40 responsables, réduisant le temps de reporting de 60 %.",
        ],
      },
      {
        id: uid(),
        role: "Analyste marketing",
        company: "Sahel Telecom",
        location: "Oran, Algérie",
        start: "Juil. 2018",
        end: "Févr. 2021",
        current: false,
        bullets: [
          "Analysé les causes d'attrition de 500 000 abonnés et proposé des offres de fidélisation qui ont réduit l'attrition de 9 %.",
          "Automatisé le reporting mensuel des KPI avec Excel VBA et SQL, économisant 15 heures par mois.",
        ],
      },
    ],
    education: [
      {
        id: uid(),
        degree: "Master en marketing et analyse de données",
        school: "Université d'Alger 3",
        location: "Alger, Algérie",
        start: "2016",
        end: "2018",
        details: "Mémoire : prédiction de la valeur vie client dans les télécommunications.",
      },
    ],
    skills: ["Analyse marketing", "Segmentation client", "Communication avec les parties prenantes", "Stratégie de campagne"],
    technicalSkills: ["SQL", "Python (pandas)", "Power BI", "Google Analytics 4", "Tests A/B", "Excel (avancé)"],
    certifications: [
      { id: uid(), name: "Google Data Analytics Professional Certificate", issuer: "Google", year: "2022" },
      { id: uid(), name: "Microsoft Certified: Power BI Data Analyst Associate", issuer: "Microsoft", year: "2023" },
    ],
    languages: [
      { id: uid(), name: "Arabe", level: "Langue maternelle" },
      { id: uid(), name: "Français", level: "Courant (C1)" },
      { id: uid(), name: "Anglais", level: "Professionnel (C1)" },
    ],
    custom: {},
    sections: defaultSections("fr"),
    updatedAt: new Date().toISOString(),
  };
}
