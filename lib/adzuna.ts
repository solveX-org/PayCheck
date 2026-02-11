import type { AdzunaSearchResponse, SalaryBand } from '@/types';

const MIN_LISTINGS = 5;
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;

const cache = new Map<string, { data: SalaryBand | null; expires: number }>();

export async function getSalaryBand(
  role: string,
  city: string
): Promise<SalaryBand | null> {
  const key = `${role.toLowerCase()}:${city.toLowerCase()}`;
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
    `https://api.adzuna.com/v1/api/jobs/gb/search/1?${params}`
  );

  if (!res.ok) {
    throw new Error(`Adzuna API error: ${res.status}`);
  }

  const json: AdzunaSearchResponse = await res.json();
  const listings = json.results ?? [];

  const midpoints = listings
    .filter((j) => j.salary_min > 0 && j.salary_max > 0)
    .map((j) => (j.salary_min + j.salary_max) / 2);

  if (midpoints.length < MIN_LISTINGS) {
    cache.set(key, { data: null, expires: Date.now() + CACHE_TTL_MS });
    return null;
  }

  const band = computeBand(midpoints);
  cache.set(key, { data: band, expires: Date.now() + CACHE_TTL_MS });
  return band;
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
