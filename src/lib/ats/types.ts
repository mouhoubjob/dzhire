export type Status = "good" | "fair" | "poor";

export type CategoryKey = "content" | "structure" | "formatting" | "keywords" | "summary" | "experience";

export interface Finding {
  ok: boolean;
  text: string;
}

export interface CategoryResult {
  key: CategoryKey;
  label: string;
  score: number; // 0..100 within the category
  weight: number; // share of the total score; weights sum to 100
  status: Status;
  findings: Finding[];
}

export interface KeywordReport {
  matched: string[];
  missing: string[];
  matchRate: number; // 0..100
}

export interface Recommendation {
  priority: "high" | "medium" | "low";
  title: string;
  detail: string;
}

export interface AtsReport {
  score: number;
  grade: string;
  categories: CategoryResult[];
  strengths: string[];
  improvements: string[];
  keywords: KeywordReport | null;
  stats: {
    words: number;
    bullets: number;
    quantifiedBullets: number;
    actionVerbBullets: number;
    sectionsFound: string[];
    sectionsMissing: string[];
  };
  recommendations: Recommendation[];
  ai?: AiInsights | null;
  engine: "rules" | "rules+ai";
}

export interface AiInsights {
  summary: string;
  strengths: string[];
  improvements: string[];
  rewrittenBullets: { original: string; improved: string }[];
  suggestedSummary: string;
  missingKeywords: string[];
}
