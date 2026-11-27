import type {
  ReedSearchResponse,
  SalaryBand,
  WeightedSalary,
} from '@/types';
import { extractKeywords, calculateRelevance } from './jd-parser';
import { computeWeightedBand } from './weighted-percentile';

const MIN_ANNUAL_SALARY = 10_000;
const MIN_LISTINGS = 5;
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;

export interface ReedBandResult {
  band: SalaryBand | null;
  jobs: Array<{
    title: string;
    description: string;
    midpoint: number;
  }>;
}

const cache = new Map<
  string,
  { data: ReedBandResult; expires: number }
>();

export async function getSalaryBand(
  role: string,
  city: string,
  jobDescription?: string
): Promise<ReedBandResult> {
  const key = `${role.toLowerCase()}:${city.toLowerCase()}:${jobDescription ? 'jd' : 'no-jd'}`;
  const cached = cache.get(key);

  if (cached && Date.now() < cached.expires) {
    return cached.data;
  }

  const apiKey = process.env.REED_API_KEY;

  if (!apiKey) {
    throw new Error('Reed API key not configured');
  }

  const params = new URLSearchParams({
    keywords: role,
    locationName: city,
    resultsToTake: '100',
  });

  const credentials = Buffer.from(`${apiKey}:`).toString('base64');

  const res = await fetch(
    `https://www.reed.co.uk/api/1.0/search?${params}`,
    {
      headers: {
        Authorization: `Basic ${credentials}`,
        'Content-Type': 'application/json',
      },
    }
  );

  if (!res.ok) {
    throw new Error(`Reed API error: ${res.status}`);
  }

  const json: ReedSearchResponse = await res.json();
  const listings = json.results ?? [];

  // Collect enriched job data for analysis
  const jobsData = listings
    .filter(
      (j) =>
        typeof j.minimumSalary === 'number' &&
        typeof j.maximumSalary === 'number' &&
        // shortcut: Reed mixes day/hourly rates into these fields; <10k is never an annual salary. Upgrade if Reed exposes a pay-period field.
        j.minimumSalary >= MIN_ANNUAL_SALARY &&
        j.maximumSalary >= MIN_ANNUAL_SALARY
    )
    .map((j) => ({
      title: j.jobTitle,
      description: j.jobDescription ?? '',
      midpoint: (j.minimumSalary! + j.maximumSalary!) / 2,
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

      const result: ReedBandResult = {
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
    const result: ReedBandResult = { band: null, jobs: [] };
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

  const result: ReedBandResult = {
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
