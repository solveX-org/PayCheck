import type { CountryCode } from '@/lib/countries';

export interface PaycheckRequest {
  country?: CountryCode; // defaults to 'gb'
  role: string;
  city: string;
  salary: number;
  jobDescription?: string;
  equity?: number; // Annual equity value
  bonus?: number; // Bonus percentage (0-100)
  benefits?: number; // Estimated annual benefits value
}

export type Verdict = 'Below Market' | 'Market-Aligned' | 'Above Market';

export interface PaycheckResponse {
  country: CountryCode;
  verdict: Verdict;
  range: string;
  explanation: string;
  contextualInsight: string;
  p25: number;
  p75: number;
  sources: {
    adzuna: string | null;
    reed: string | null;
  };
  // NEW: Enhanced features
  confidence: ConfidenceMetrics;
  experienceAnalysis: ExperienceAnalysis | null;
  skillPremiums: SkillPremium[] | null;
  workModeAnalysis: WorkModeAnalysis | null;
  totalCompensation: TotalCompensation | null;
}

export interface AdzunaJob {
  id: string;
  title: string;
  description?: string; // ~500-char snippet
  salary_min: number;
  salary_max: number;
  salary_is_predicted: '0' | '1';
}

export interface AdzunaSearchResponse {
  results: AdzunaJob[];
  count: number;
  mean: number;
}

export interface ReedJob {
  jobId: number;
  jobTitle: string;
  jobDescription?: string;
  minimumSalary: number | null;
  maximumSalary: number | null;
}

export interface ReedSearchResponse {
  totalResults: number;
  results: ReedJob[];
}

export interface SalaryBand {
  p25: number;
  p75: number;
  metadata?: {
    jobCount: number;
    relevanceScore?: number;
    jdFallback?: boolean; // description matched too few listings; band uses all of them
  };
}

export interface WeightedSalary {
  midpoint: number;
  weight: number;
}

// NEW: Feature type definitions

export type SeniorityLevel =
  | 'Junior'
  | 'Mid-Level'
  | 'Senior'
  | 'Lead'
  | 'Principal'
  | 'Unknown';

export type WorkMode = 'Remote' | 'Hybrid' | 'Onsite' | 'Unknown';

export interface ConfidenceMetrics {
  totalJobs: number;
  adzunaJobs: number;
  reedJobs: number;
  relevanceScore: number;
  jdFallback?: boolean;
}

export interface ExperienceBreakdown {
  seniority: SeniorityLevel;
  count: number;
  avgSalary: number;
}

export interface ExperienceAnalysis {
  detected: {
    minYears: number | null;
    maxYears: number | null;
    seniority: SeniorityLevel;
    confidence: 'High' | 'Medium' | 'Low';
  } | null;
  breakdown: ExperienceBreakdown[];
}

export interface SkillPremium {
  skill: string;
  premiumPercent: number;
  avgSalaryWithSkill: number;
  avgSalaryWithoutSkill: number;
  jobsWithSkill: number;
  jobsWithoutSkill: number;
}

export interface WorkModeBreakdown {
  mode: WorkMode;
  count: number;
  p25: number | null;
  p75: number | null;
}

export interface WorkModeAnalysis {
  detected: WorkMode | null;
  breakdown: WorkModeBreakdown[];
}

export interface TotalCompensation {
  baseSalary: number;
  equity: number;
  bonus: number;
  benefits: number;
  total: number;
  verdict: Verdict;
  percentile: number;
  baseMedian: number;
}
