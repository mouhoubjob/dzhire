import type { CVData, Section } from "./types";
import { DEFAULT_TITLES } from "./types";

export const uid = () =>
  Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

export function defaultSections(): Section[] {
  return (["summary", "experience", "education", "certifications", "skills", "languages"] as const).map(
    (type) => ({ id: type, type, title: DEFAULT_TITLES[type], visible: true }),
  );
}

/** Sample content used for the downloadable template and the builder's first run. */
export function sampleCV(): CVData {
  return {
    version: 1,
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
    sections: defaultSections(),
    updatedAt: new Date().toISOString(),
  };
}

/** Placeholder-guided content for the free downloadable Word template. */
export function templateCV(): CVData {
  return {
    version: 1,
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
      "Write 3–4 lines that match the job you want: your title, years of experience, 2–3 core skills from the job description and one measurable achievement. Example: Customer-focused sales coordinator with 4 years of experience in B2B logistics, skilled in CRM management and contract negotiation, who grew repeat orders by 18% in 2024.",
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
          "Add a number to show impact: increased sales by 15%, managed a team of 6, served 120 clients per week.",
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

export function emptyCV(): CVData {
  return {
    version: 1,
    personal: { fullName: "", title: "", email: "", phone: "", location: "", linkedin: "", website: "" },
    summary: "",
    experience: [],
    education: [],
    skills: [],
    technicalSkills: [],
    certifications: [],
    languages: [],
    custom: {},
    sections: defaultSections(),
    updatedAt: new Date().toISOString(),
  };
}
