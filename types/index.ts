export interface PaycheckRequest {
  role: string;
  city: string;
  salary: number;
}

export type Verdict = 'Below Market' | 'Market-Aligned' | 'Above Market';

export interface PaycheckResponse {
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
}

export interface AdzunaJob {
  id: string;
  title: string;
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
}
