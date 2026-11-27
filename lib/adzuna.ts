import type {
  AdzunaSearchResponse,
  SalaryBand,
  WeightedSalary,
} from '@/types';
import { extractKeywords, calculateRelevance } from './jd-parser';
import { COUNTRIES, type CountryCode } from './countries';
import { computeWeightedBand } from './weighted-percentile';

const MIN_LISTINGS = 5;
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;

export interface AdzunaBandResult {
  band: SalaryBand | null;
  jobs: Array<{
    title: string;
    description: string;
    midpoint: number;
  }>;
}

const cache = new Map<
  string,
  { data: AdzunaBandResult; expires: number }
>();

export async function getSalaryBand(
  country: CountryCode,
  role: string,
  city: string,
  jobDescription?: string
): Promise<AdzunaBandResult> {
  const key = `${country}:${role.toLowerCase()}:${city.toLowerCase()}:${jobDescription ? 'jd' : 'no-jd'}`;
  const cached = cache.get(key);

  if (cached && Date.now() < cached.expires) {
    return cached.data;
  }

  const appId = process.env.ADZUNA_APP_ID;
  const appKey = process.env.ADZUNA_APP_KEY;

  if (!appId || !appKey) {
    throw new Error('Adzuna credentials not configured');
  }

  const params = new URLSearchParams({
    app_id: appId,
    app_key: appKey,
    what: role,
    where: city,
    results_per_page: '100',
    'content-type': 'application/json',
  });

  const res = await fetch(
    `https://api.adzuna.com/v1/api/jobs/${COUNTRIES[country].adzunaSlug}/search/1?${params}`
  );

  if (!res.ok) {
    throw new Error(`Adzuna API error: ${res.status}`);
  }

  const json: AdzunaSearchResponse = await res.json();
  const listings = json.results ?? [];

  // Collect enriched job data for analysis
  const jobsData = listings
    .filter((j) => j.salary_min > 0 && j.salary_max > 0)
    .map((j) => ({
      title: j.title,
      description: j.description ?? '',
      midpoint: (j.salary_min + j.salary_max) / 2,
    }));

  let jdFallback = false;

  // If job description is provided, use weighted percentile calculation
  if (jobDescription) {
    const jdKeywords = extractKeywords(jobDescription);

    const scored = jobsData
      .map((job) => ({ job, weight: calculateRelevance(job.title, jdKeywords) }))
      .filter((s) => s.weight > 0); // Include all jobs with any keyword match
    const weighted: WeightedSalary[] = scored.map(({ job, weight }) => ({
      midpoint: job.midpoint,
      weight,
    }));

    if (weighted.length >= MIN_LISTINGS) {
      const band = computeWeightedBand(weighted);
      const bandWithMetadata: SalaryBand = {
        ...band!,
        metadata: {
          jobCount: weighted.length,
          relevanceScore:
            weighted.reduce((sum, w) => sum + w.weight, 0) / weighted.length,
        },
      };

      // Filter jobs to only include those with weight > 0
      const relevantJobs = scored.map((s) => s.job);

      const result: AdzunaBandResult = {
        band: bandWithMetadata,
        jobs: relevantJobs,
      };
      cache.set(key, { data: result, expires: Date.now() + CACHE_TTL_MS });
      return result;
    }
    // Description matched too few titles to weight by; use every listing for the role instead.
    jdFallback = true;
  }

  // No job description - use existing simple percentile calculation
  const midpoints = jobsData.map((j) => j.midpoint);

  if (midpoints.length < MIN_LISTINGS) {
    const result: AdzunaBandResult = { band: null, jobs: [] };
    cache.set(key, { data: result, expires: Date.now() + CACHE_TTL_MS });
    return result;
  }

  const band = computeBand(midpoints);
  const bandWithMetadata: SalaryBand = {
    ...band,
    metadata: {
      jobCount: midpoints.length,
      ...(jdFallback && { jdFallback }),
    },
  };

  const result: AdzunaBandResult = {
    band: bandWithMetadata,
    jobs: jobsData,
  };
  cache.set(key, { data: result, expires: Date.now() + CACHE_TTL_MS });
  return result;
}

function computeBand(midpoints: number[]): SalaryBand {
  const sorted = [...midpoints].sort((a, b) => a - b);
  const total = sorted.length;

  const p25Index = Math.floor(total * 0.25);
  const p75Index = Math.floor(total * 0.75);

  return {
    p25: sorted[p25Index],
    p75: sorted[Math.min(p75Index, total - 1)],
  };
}
