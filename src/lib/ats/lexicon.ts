export const STOPWORDS = new Set(
  `a about above after again against all also am an and any are as at be because been before being below between both but by can could did do does doing down during each few for from further had has have having he her here hers herself him himself his how i if in into is it its itself just me more most my myself no nor not now of off on once only or other our ours ourselves out over own same she should so some such than that the their theirs them themselves then there these they this those through to too under until up very was we were what when where which while who whom why will with would you your yours yourself yourselves
  etc e.g ie per via within across including include includes able ability strong excellent good great new using use used work working works job role position candidate candidates team teams company our we're you'll must plus preferred required requirements responsibilities responsibility experience years year knowledge skills skill understanding environment opportunity looking join based well related least minimum ideal ideally key tasks duties qualifications qualification apply application salary benefits full time part day days week weeks month months
  hiring hire hired seeking seek looking build building write writing run running own owning present presenting help helping make making provide providing ensure ensuring support supporting create creating manage managing lead leading develop developing deliver delivering perform drive driving including join grow growing want need needs will shall may might etc. plus nice bonus advantage asset similar relevant proven demonstrated solid deep hands-on day-to-day across within various multiple other others new great fast-paced dynamic exciting passionate motivated
  le la les un une des du de d l et ou en au aux pour par sur dans avec sans sous ce cet cette ces son sa ses leur leurs nous vous ils elles il elle on qui que quoi dont où est sont être avoir a ont été fait faire plus moins très tout tous toute toutes ne pas se s y comme mais donc or ni car si entre chez vers selon afin ainsi aussi bien poste profil candidat missions mission expérience ans années compétences savoir capacité maîtrise connaissance connaissances bonne bonnes excellent excellente`
    .split(/\s+/)
    .filter(Boolean),
);

/** Multi-word skills and tools we always want to treat as a single keyword. */
export const KNOWN_PHRASES = [
  "project management", "product management", "data analysis", "data analytics", "data science", "machine learning",
  "deep learning", "business intelligence", "power bi", "google analytics", "customer service", "customer success",
  "supply chain", "digital marketing", "content marketing", "social media", "seo", "sem", "a/b testing",
  "financial analysis", "financial modeling", "risk management", "quality assurance", "quality control",
  "software development", "web development", "front end", "frontend", "back end", "backend", "full stack",
  "rest api", "rest apis", "ci/cd", "unit testing", "agile", "scrum", "kanban", "stakeholder management",
  "team leadership", "people management", "sales management", "business development", "account management",
  "lead generation", "crm", "salesforce", "hubspot", "sap", "erp", "microsoft excel", "excel", "microsoft office",
  "google workspace", "sql", "python", "java", "javascript", "typescript", "react", "next.js", "node.js", "angular",
  "vue", "php", "laravel", "c#", ".net", "c++", "aws", "azure", "gcp", "docker", "kubernetes", "linux", "git",
  "figma", "ui/ux", "user research", "tableau", "looker", "pandas", "tensorflow", "pytorch", "nlp", "llm",
  "accounting", "bookkeeping", "ifrs", "audit", "budgeting", "forecasting", "payroll", "recruitment", "talent acquisition",
  "onboarding", "training", "negotiation", "communication", "problem solving", "time management", "attention to detail",
  "copywriting", "photoshop", "illustrator", "autocad", "solidworks", "matlab", "logistics", "procurement",
  "inventory management", "operations management", "change management", "process improvement", "lean", "six sigma",
  "cybersecurity", "network security", "itil", "help desk", "technical support", "customer experience",
  "budget management", "contract administration", "contract management", "project coordination", "business operations",
  "reporting", "vendor management", "event management", "office administration", "customer relationship management",
  "data entry", "market research", "public relations", "brand management", "cash management", "tax", "excel vba",
  "gestion de projet", "analyse de données", "service client", "marketing digital", "relation client", "comptabilité",
  "contrôle de gestion", "ressources humaines", "gestion des stocks", "travail en équipe",
];

export const ACTION_VERBS = new Set(
  `achieved accelerated accomplished acquired adapted administered advised analyzed analysed architected arranged assembled assessed audited automated built calculated championed coached collaborated completed conceived conducted consolidated constructed consulted converted coordinated created cut decreased defined delivered deployed designed developed devised diagnosed directed doubled drove earned eliminated enabled engineered enhanced established evaluated executed expanded expedited facilitated forecasted formulated founded generated grew guided headed identified implemented improved increased influenced initiated innovated inspected installed instituted integrated introduced launched led leveraged maintained managed marketed maximized mentored migrated minimized modernized monitored motivated negotiated optimized orchestrated organized outperformed overhauled oversaw partnered performed pioneered planned prepared presented prioritized produced programmed promoted proposed published quadrupled raised rebuilt recruited redesigned reduced refactored reorganized replaced resolved restructured revamped reviewed revitalized saved scaled secured shipped simplified solved spearheaded standardized streamlined strengthened supervised supported surpassed tested trained transformed tripled troubleshot unified upgraded won wrote
  dirigé développé géré créé conçu lancé optimisé amélioré augmenté réduit piloté coordonné encadré mis supervisé négocié analysé organisé formé automatisé réalisé assuré conduit déployé`
    .split(/\s+/)
    .filter(Boolean),
);

export const WEAK_PHRASES = [
  "responsible for", "duties included", "worked on", "helped with", "in charge of", "tasked with",
  "hard worker", "team player", "go-getter", "think outside the box", "detail oriented", "results driven",
  "self-starter", "dynamic", "synergy", "references available upon request", "chargé de", "responsable de",
];

export interface SectionRule {
  key: "contact" | "summary" | "experience" | "education" | "skills" | "certifications" | "languages" | "projects";
  label: string;
  required: boolean;
  patterns: RegExp;
}

export const SECTION_RULES: SectionRule[] = [
  { key: "summary", label: "Professional Summary", required: true, patterns: /^\s*(professional\s+summary|summary|profile|professional\s+profile|about\s+me|career\s+objective|objective|résumé|profil(\s+professionnel)?|à\s+propos)\s*:?\s*$/im },
  { key: "experience", label: "Work Experience", required: true, patterns: /^\s*(work\s+experience|professional\s+experience|experience|employment(\s+history)?|work\s+history|career\s+history|expériences?(\s+professionnelles?)?|parcours\s+professionnel)\s*:?\s*$/im },
  { key: "education", label: "Education", required: true, patterns: /^\s*([eé]ducation|academic\s+background|qualifications|education\s+and\s+training|formations?|études|diplômes?|formation\s+académique|cursus)\s*:?\s*$/im },
  { key: "skills", label: "Skills", required: true, patterns: /^\s*((technical|core|key|professional|soft)\s+)?(skills|competencies|expertise|skills\s+&\s+tools|compétences(\s+(techniques|professionnelles|personnelles|clés))?|savoir[- ]faire|savoir[- ]être)\s*:?\s*$/im },
  { key: "certifications", label: "Certifications", required: false, patterns: /^\s*(certifications?|licenses?(\s+&\s+certifications)?|certificats?|certificates?)\s*:?\s*$/im },
  { key: "languages", label: "Languages", required: false, patterns: /^\s*(languages?|langues?)\s*:?\s*$/im },
  { key: "projects", label: "Projects", required: false, patterns: /^\s*(projects?|projets?|key\s+projects)\s*:?\s*$/im },
];
