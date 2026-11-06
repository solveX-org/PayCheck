import { COUNTRIES, type CountryCode } from './countries';

export interface Trend {
  name: string;
  latest: number; // most recent monthly average salary
  change: number; // % change, avg of first 2 vs last 2 months in the window
  since: string; // first month in the window, e.g. "2025-11"
}

const ROLES = ['Software Engineer', 'Data Analyst', 'Product Manager', 'UX Designer', 'DevOps Engineer'];

const CITIES: Record<CountryCode, string[]> = {
  gb: ['London', 'Manchester', 'Edinburgh', 'Bristol'],
  ca: ['Toronto', 'Vancouver', 'Calgary', 'Montreal'],
  us: ['New York', 'San Francisco', 'Seattle', 'Austin'],
};

// Adzuna's history endpoint only returns the last ~12 months, so this is
// change over the past year, not a true year-on-year figure.
async function history(
  country: CountryCode,
  name: string,
  query: Record<string, string>
): Promise<Trend | null> {
  const appId = process.env.ADZUNA_APP_ID;
  const appKey = process.env.ADZUNA_APP_KEY;
  if (!appId || !appKey) return null;

  const params = new URLSearchParams({ app_id: appId, app_key: appKey, months: '12', ...query });
  try {
    const res = await fetch(
      `https://api.adzuna.com/v1/api/jobs/${COUNTRIES[country].adzunaSlug}/history?${params}`,
      { next: { revalidate: 86400 } } // refresh once a day
    );
    if (!res.ok) return null;
    const json: { month?: Record<string, number> } = await res.json();
    const points = Object.entries(json.month ?? {}).sort(([a], [b]) => a.localeCompare(b));
    if (points.length < 4) return null;

    const avg = (xs: [string, number][]) => xs.reduce((s, [, v]) => s + v, 0) / xs.length;
    const first = avg(points.slice(0, 2));
    const last = avg(points.slice(-2));
    return {
      name,
      latest: Math.round(points[points.length - 1][1]),
      change: Math.round((last / first - 1) * 1000) / 10,
      since: points[0][0],
    };
  } catch {
    return null;
  }
}

const byChange = (a: Trend, b: Trend) => b.change - a.change;
const present = (t: Trend | null): t is Trend => t !== null;

// Sequential on purpose: Adzuna throttles bursts, and this only runs once a day per country.
async function collect(country: CountryCode, jobs: [string, Record<string, string>][]) {
  const out: Trend[] = [];
  for (const [name, q] of jobs) {
    const t = await history(country, name, q);
    if (t) out.push(t);
  }
  return out.sort(byChange);
}

export async function getTrends(country: CountryCode) {
  const roles = await collect(country, ROLES.map((r) => [r, { what: r.toLowerCase() }]));
  const cities = await collect(
    country,
    CITIES[country].map((c) => [c, { category: 'it-jobs', where: c }])
  );
  return { roles, cities };
}
