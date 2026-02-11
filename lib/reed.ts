import type { ReedSearchResponse, SalaryBand } from '@/types';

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

  const midpoints = listings
    .filter(
      (j) =>
        typeof j.minimumSalary === 'number' &&
        typeof j.maximumSalary === 'number' &&
        j.minimumSalary > 0 &&
        j.maximumSalary > 0
    )
    .map((j) => (j.minimumSalary! + j.maximumSalary!) / 2);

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
