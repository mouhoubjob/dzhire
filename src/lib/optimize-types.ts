import type { AtsReport, KeywordReport } from "./ats/types";
import type { CVData } from "./cv/types";

export interface OptimizationInfo {
  targetRole: string;
  requiredQualifications: string[];
  relevantSkills: string[];
  missingSkills: string[];
  experienceAlignment: { score: number; summary: string };
  changes: { section: string; original: string; improved: string; reason: string }[];
  addedKeywords: string[];
  recommendations: string[];
}

export interface OptimizeResponse {
  engine: "rules" | "rules+ai";
  aiAvailable: boolean;
  aiError?: string;
  before: AtsReport;
  after: AtsReport | null;
  keywordsAfter?: KeywordReport;
  originalCv?: CVData;
  optimizedCv?: CVData;
  optimization: OptimizationInfo | null;
}
