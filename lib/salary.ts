import type {
  SalaryBand,
  PaycheckResponse,
  ConfidenceMetrics,
  ExperienceAnalysis,
  ExperienceBreakdown,
  SeniorityLevel,
  WorkMode,
  WorkModeAnalysis,
  WorkModeBreakdown,
} from '@/types';
import { detectExperienceLevel } from './experience-detector';
import { detectWorkMode } from './work-mode-detector';
import { analyzeSkillPremiums } from './skill-premium-analyzer';
import { analyzeTotalCompensation } from './total-comp-calculator';
import type { AdzunaBandResult } from './adzuna';
import type { ReedBandResult } from './reed';
import { formatMoney, type CountryCode } from './countries';

export function mergeBands(
  adzuna: AdzunaBandResult | null,
  reed: ReedBandResult | null
): SalaryBand | null {
  const adzunaBand = adzuna?.band;
  const reedBand = reed?.band;

  if (adzunaBand && reedBand) {
    return {
      p25: Math.round((adzunaBand.p25 + reedBand.p25) / 2),
      p75: Math.round((adzunaBand.p75 + reedBand.p75) / 2),
      metadata: {
        jobCount:
          (adzunaBand.metadata?.jobCount || 0) +
          (reedBand.metadata?.jobCount || 0),
        relevanceScore:
          [
            adzunaBand.metadata?.relevanceScore,
            reedBand.metadata?.relevanceScore,
          ]
            .filter((s): s is number => s !== undefined)
            .reduce((a, b) => a + b, 0) /
            [
              adzunaBand.metadata?.relevanceScore,
              reedBand.metadata?.relevanceScore,
            ].filter((s): s is number => s !== undefined).length || undefined,
        jdFallback:
          (adzunaBand.metadata?.jdFallback && reedBand.metadata?.jdFallback) || undefined,
      },
    };
  }
  return adzunaBand ?? reedBand ?? null;
}

function buildContextualInsight(
  salary: number,
  band: SalaryBand,
  role: string,
  city: string,
  country: CountryCode
): string {
  const fmt = (n: number) => formatMoney(n, country);
  const { p25, p75 } = band;
  const median = Math.round((p25 + p75) / 2);
  const rangeStr = `${fmt(p25)} – ${fmt(p75)}`;

  const salaryFmt = fmt(salary);
  const medianFmt = fmt(median);

  if (salary < p25) {
    const gap = fmt(p25 - salary);
    return `Your offer of ${salaryFmt} is ${gap} below the entry-level rate (${fmt(p25)}) for ${role} roles in ${city}. Presenting live market data showing the ${rangeStr} range is a well-supported negotiation strategy — most employers expect candidates to counter-offer.`;
  }

  if (salary > p75) {
    const premium = fmt(salary - median);
    return `Your offer of ${salaryFmt} is ${premium} above the market median of ${medianFmt} for ${role} in ${city}. This typically reflects a senior-level position, specialist skills, or a company with strong funding. You are in an excellent position — consider total package value including any equity or bonus components.`;
  }

  // Between p25 and median — lower half
  if (salary <= median) {
    return `Your offer of ${salaryFmt} sits in the lower-to-mid market range for ${role} in ${city} (${rangeStr}). There may be room to negotiate upward, particularly if you can demonstrate specialist experience. Referencing current listing data strengthens your position.`;
  }

  // Between median and p75 — upper half
  return `Your offer of ${salaryFmt} is in the upper portion of the market range for ${role} in ${city} (${rangeStr}). This is a competitive offer — if equity, bonus, or remote flexibility are also on the table, the total package is likely well above the ${medianFmt} median.`;
}

function buildConfidenceMetrics(
  adzunaResult: AdzunaBandResult | null,
  reedResult: ReedBandResult | null,
  merged: SalaryBand | null
): ConfidenceMetrics {
  return {
    totalJobs: merged?.metadata?.jobCount || 0,
    adzunaJobs: adzunaResult?.band?.metadata?.jobCount || 0,
    reedJobs: reedResult?.band?.metadata?.jobCount || 0,
    relevanceScore: merged?.metadata?.relevanceScore || 0,
    jdFallback: merged?.metadata?.jdFallback,
  };
}

function analyzeExperienceLevels(
  jobs: Array<{ title: string; description?: string; midpoint: number }>,
  userJobDescription?: string
): ExperienceAnalysis | null {
  if (jobs.length === 0) return null;

  // Detect experience from user's JD (if provided)
  let detected = null;
  if (userJobDescription) {
    detected = detectExperienceLevel('', userJobDescription);
  }

  // Analyze seniority distribution across all jobs
  const seniorityBreakdown: Record<
    SeniorityLevel,
    { count: number; salaries: number[] }
  > = {
    Junior: { count: 0, salaries: [] },
    'Mid-Level': { count: 0, salaries: [] },
    Senior: { count: 0, salaries: [] },
    Lead: { count: 0, salaries: [] },
    Principal: { count: 0, salaries: [] },
    Unknown: { count: 0, salaries: [] },
  };

  for (const job of jobs) {
    const exp = detectExperienceLevel(job.title, job.description);
    seniorityBreakdown[exp.seniority].count++;
    seniorityBreakdown[exp.seniority].salaries.push(job.midpoint);
  }

  // Convert to array format
  const breakdown: ExperienceBreakdown[] = Object.entries(seniorityBreakdown)
    .filter(([_, data]) => data.count > 0)
    .map(([seniority, data]) => ({
      seniority: seniority as SeniorityLevel,
      count: data.count,
      avgSalary: Math.round(
        data.salaries.reduce((a, b) => a + b, 0) / data.salaries.length
      ),
    }))
    .sort((a, b) => b.avgSalary - a.avgSalary); // Sort by salary DESC

  return { detected, breakdown };
}

function analyzeWorkModeDistribution(
  jobs: Array<{ title: string; description?: string; midpoint: number }>,
  userJobDescription?: string
): WorkModeAnalysis | null {
  if (jobs.length < 5) return null; // Need minimum jobs

  // Detect work mode from user's JD
  let detectedMode: WorkMode | null = null;
  if (userJobDescription) {
    const { mode } = detectWorkMode(userJobDescription);
    detectedMode = mode !== 'Unknown' ? mode : null;
  }

  // Group jobs by work mode
  const modeGroups: Record<WorkMode, number[]> = {
    Remote: [],
    Hybrid: [],
    Onsite: [],
    Unknown: [],
  };

  for (const job of jobs) {
    const text = job.description
      ? `${job.title} ${job.description}`
      : job.title;
    const { mode } = detectWorkMode(text);
    modeGroups[mode].push(job.midpoint);
  }

  // Calculate percentiles for each mode (if enough data)
  const breakdown: WorkModeBreakdown[] = [];

  for (const [mode, salaries] of Object.entries(modeGroups)) {
    if (salaries.length < 3) continue; // Skip if not enough data

    const sorted = [...salaries].sort((a, b) => a - b);
    const p25Index = Math.floor(sorted.length * 0.25);
    const p75Index = Math.floor(sorted.length * 0.75);

    breakdown.push({
      mode: mode as WorkMode,
      count: salaries.length,
      p25: sorted[p25Index],
      p75: sorted[Math.min(p75Index, sorted.length - 1)],
    });
  }

  // Sort by count DESC
  breakdown.sort((a, b) => b.count - a.count);

  if (breakdown.length === 0) return null;

  return {
    detected: detectedMode,
    breakdown,
  };
}

export function getVerdict(
  country: CountryCode,
  salary: number,
  band: SalaryBand,
  role: string,
  city: string,
  adzunaResult: AdzunaBandResult | null,
  reedResult: ReedBandResult | null,
  jobDescription?: string,
  equity?: number,
  bonus?: number,
  benefits?: number
): PaycheckResponse {
  const fmt = (n: number) => formatMoney(n, country);
  const { p25, p75 } = band;
  const rangeStr = `${fmt(p25)} – ${fmt(p75)}`;
  const salaryStr = fmt(salary);

  const sources = {
    adzuna: adzunaResult?.band
      ? `${fmt(adzunaResult.band.p25)} – ${fmt(adzunaResult.band.p75)}`
      : null,
    reed: reedResult?.band
      ? `${fmt(reedResult.band.p25)} – ${fmt(reedResult.band.p75)}`
      : null,
  };

  const contextualInsight = buildContextualInsight(salary, band, role, city, country);

  // NEW: Build confidence metrics
  const confidence = buildConfidenceMetrics(adzunaResult, reedResult, band);

  // NEW: Analyze experience levels
  const allJobs = [
    ...(adzunaResult?.jobs || []),
    ...(reedResult?.jobs || []),
  ];
  const experienceAnalysis = analyzeExperienceLevels(allJobs, jobDescription);

  // NEW: Skill premium analysis (only if JD provided)
  const skillPremiums = jobDescription
    ? analyzeSkillPremiums(jobDescription, allJobs)
    : null;

  // NEW: Work mode analysis
  const workModeAnalysis = analyzeWorkModeDistribution(
    allJobs,
    jobDescription
  );

  // NEW: Total compensation analysis (if any total comp fields provided)
  const totalCompensation =
    equity !== undefined || bonus !== undefined || benefits !== undefined
      ? analyzeTotalCompensation(salary, band, equity, bonus, benefits)
      : null;

  let verdict: 'Below Market' | 'Market-Aligned' | 'Above Market';
  let explanation: string;

  if (salary < p25) {
    verdict = 'Below Market';
    explanation = `The typical salary for a ${role} in ${city} ranges from ${fmt(p25)} to ${fmt(p75)}. Your offer of ${salaryStr} is below the market rate.`;
  } else if (salary > p75) {
    verdict = 'Above Market';
    explanation = `Your offer of ${salaryStr} is above the typical range for a ${role} in ${city} (${rangeStr}). This is a strong offer.`;
  } else {
    verdict = 'Market-Aligned';
    explanation = `Your offer of ${salaryStr} sits within the typical range for a ${role} in ${city} (${rangeStr}). This is a market-aligned offer.`;
  }

  return {
    country,
    verdict,
    range: rangeStr,
    p25,
    p75,
    explanation,
    contextualInsight,
    sources,
    confidence,
    experienceAnalysis,
    skillPremiums,
    workModeAnalysis,
    totalCompensation,
  };
}
