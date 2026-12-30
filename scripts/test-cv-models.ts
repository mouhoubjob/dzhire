/** Checks what the builder opens for CVs saved in a browser. Run: npx tsx scripts/test-cv-models.ts */
import { cvToOpen, putInLanguage } from "../src/lib/cv/models";
import { emptyCV, sampleCV, templateCV } from "../src/lib/cv/sample";
import type { CVData } from "../src/lib/cv/types";

let bad = 0;
const t = (name: string, ok: boolean, info: unknown = "") => {
  if (!ok) bad++;
  console.log(ok ? "PASS" : "FAIL", name, ok ? "" : info);
};
/** The first example, as saved by browsers in early December 2026 (shortened to what matters here). */
const first = (): CVData => ({
  version: 1,
  personal: { fullName: "Amina Benali", title: "Senior Marketing Analyst", email: "amina.benali@email.com", phone: "+213 555 12 34 56", location: "Algiers, Algeria", linkedin: "linkedin.com/in/aminabenali", website: "" },
  summary: "Data-driven marketing analyst with 6+ years of experience turning customer and campaign data into growth strategies. Led analytics for multi-channel campaigns reaching 2M+ users, improved conversion rates by 27% and built self-serve dashboards adopted by 40+ stakeholders. Fluent in Arabic, French and English.",
  experience: [
    { id: "a", role: "Senior Marketing Analyst", company: "Nexa Retail Group", location: "Algiers, Algeria", start: "Mar 2021", end: "", current: true, bullets: ["Led end-to-end analytics for 30+ campaigns per year, increasing marketing ROI by 22%.", "Built a customer segmentation model in SQL and Python that lifted email conversion by 27%.", "Designed Power BI dashboards used weekly by 40+ managers, cutting reporting time by 60%."] },
    { id: "b", role: "Marketing Analyst", company: "Sahel Telecom", location: "Oran, Algeria", start: "Jul 2018", end: "Feb 2021", current: false, bullets: ["Analyzed churn drivers across 500K subscribers and proposed retention offers that reduced churn by 9%.", "Automated monthly KPI reporting with Excel VBA and SQL, saving 15 hours per month."] },
  ],
  education: [{ id: "c", degree: "Master's Degree in Marketing and Data Analytics", school: "University of Algiers 3", location: "Algiers, Algeria", start: "2016", end: "2018", details: "Thesis: Predicting customer lifetime value in telecom." }],
  skills: ["Marketing Analytics", "SQL", "Python (pandas)", "Power BI", "Google Analytics 4", "A/B Testing", "Customer Segmentation", "Excel (Advanced)", "Stakeholder Communication"],
  certifications: [],
  languages: [],
  custom: {},
  sections: (["summary", "experience", "education", "skills", "certifications", "languages"] as const).map((type) => ({ id: type, type, title: { summary: "Professional Summary", experience: "Work Experience", education: "Education", skills: "Skills", certifications: "Certifications", languages: "Languages" }[type], visible: true })),
  updatedAt: "",
});
const FR = "Profil,Expérience professionnelle,Éducation,Certificats,Compétences,Langues";
const heads = (c: CVData) => c.sections.map((s) => s.title).join();
const traces = (c: CVData) => /amina|nexa|sahel|marketing|algiers 3|sql/i.test(JSON.stringify(c));

const a = cvToOpen(first(), "fr");
t("first example, untouched: French, complete, anonymous", a.personal.fullName === "NOM COMPLET" && heads(a) === FR && !traces(a) && a.experience.length === 2 && a.education.length === 2, a);

const admin = first();
admin.personal = { ...templateCV("fr").personal, title: "Admin" };
const b = cvToOpen(admin, "fr");
t("same, with the title Admin: title, text and headings all new and French", b.personal.title === "Poste cible" && heads(b) === FR && !traces(b) && b.summary === templateCV("fr").summary && b.experience[0].role === "Intitulé du poste", b);

t("same on the English page", cvToOpen(admin, "en").personal.title === "Target Job Title");
const typed = templateCV("fr"); typed.personal.title = "Comptable";
t("a title somebody typed is kept", cvToOpen(typed, "fr").personal.title === "Comptable");
const named = templateCV("fr"); named.personal.title = "Admin"; named.personal.fullName = "Karim";
t("Admin is kept once a person has put their name", cvToOpen(named, "fr").personal.title === "Admin");

const mixed = first();
mixed.experience[0].bullets = ["Built my own thing"];
const c = cvToOpen(mixed, "fr");
t("one job rewritten: that job is kept, the made-up rest goes", c.experience[0].bullets[0] === "Built my own thing" && !/amina|sahel|algiers 3/i.test(JSON.stringify(c)) && c.lang === "en", c);

const own: CVData = { ...first(), personal: { ...first().personal, fullName: "Amina Benali", email: "amina@reel.dz", phone: "0550 11 22 33", linkedin: "", title: "Infirmière" }, summary: "Mon texte", experience: [{ ...first().experience[0], company: "Clinique", bullets: ["Soins"] }], education: [{ ...first().education[0], degree: "Diplôme" }], skills: ["Écoute"], languages: [{ id: "x", name: "Arabe", level: "Natif" }], certifications: [{ id: "y", name: "Secourisme", issuer: "", year: "" }] };
t("a real person's CV: not changed at all", JSON.stringify(cvToOpen(own, "fr")) === JSON.stringify(own));
t("English template on the French page: French", JSON.stringify({ ...cvToOpen(templateCV("en"), "fr"), updatedAt: "" }) === JSON.stringify({ ...templateCV("fr"), updatedAt: "" }));
t("example stays an example, in French", cvToOpen(sampleCV("en"), "fr").summary === sampleCV("fr").summary);
t("empty CV stays empty", cvToOpen(emptyCV("en"), "fr").experience.length === 0 && cvToOpen(emptyCV("en"), "fr").summary === "");
t("first visit", heads(cvToOpen(null, "fr")) === FR);
const sw = putInLanguage({ ...templateCV("fr"), personal: { ...templateCV("fr").personal, fullName: "Karim" } }, "en");
t("language button: model translated, name kept", sw.personal.fullName === "Karim" && sw.sections[0].title === "Professional Summary" && sw.summary === templateCV("en").summary);
process.exit(bad ? 1 : 0);
