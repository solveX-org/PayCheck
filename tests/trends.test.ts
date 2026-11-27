import { test, expect, vi, beforeEach, afterEach } from 'vitest';
import { getTrends } from '../lib/trends.ts';

const MONTHS = [
  '2025-11', '2025-12', '2026-01', '2026-02', '2026-03', '2026-04',
  '2026-05', '2026-06', '2026-07', '2026-08', '2026-09', '2026-10',
];

// Flat at `start` for the first 2 months, `end` for the last 2, `start` in between.
function series(start: number, end: number, order: string[] = MONTHS) {
  const value = (m: string) => (m >= '2026-09' ? end : start);
  return { month: Object.fromEntries(order.map((m) => [m, value(m)])) };
}

const reply = (body: unknown) => ({ ok: true, status: 200, json: async () => body });
let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  fetchMock = vi.fn();
  vi.stubGlobal('fetch', fetchMock);
  vi.stubEnv('ADZUNA_APP_ID', 'id');
  vi.stubEnv('ADZUNA_APP_KEY', 'key');
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

test('computes latest salary, change and start month from unsorted history', async () => {
  fetchMock.mockResolvedValue(reply(series(100, 110, [...MONTHS].reverse())));
  const { roles } = await getTrends('gb');
  expect(roles[0]).toEqual({ name: expect.any(String), latest: 110, change: 10, since: '2025-11' });
});

test('rounds change to one decimal place', async () => {
  fetchMock.mockResolvedValue(reply(series(100, 103.456)));
  expect((await getTrends('gb')).roles[0].change).toBe(3.5);
});

test('returns roles and cities sorted by change, biggest first', async () => {
  const end: Record<string, number> = {
    'software engineer': 105, 'data analyst': 120, 'product manager': 90, 'ux designer': 100, 'devops engineer': 110,
  };
  fetchMock.mockImplementation(async (url: string) => {
    const what = new URL(url).searchParams.get('what');
    return reply(series(100, what ? end[what] : 101));
  });
  const { roles } = await getTrends('gb');
  expect(roles.map((r) => r.name)).toEqual([
    'Data Analyst', 'DevOps Engineer', 'Software Engineer', 'UX Designer', 'Product Manager',
  ]);
});

test('queries roles by keyword and cities by IT category, for the right country', async () => {
  fetchMock.mockResolvedValue(reply(series(100, 100)));
  await getTrends('ca');
  const urls = fetchMock.mock.calls.map(([u]) => new URL(u));
  expect(urls).toHaveLength(9); // 5 roles + 4 cities
  expect(urls.every((u) => u.pathname === '/v1/api/jobs/ca/history')).toBe(true);
  expect(urls.some((u) => u.searchParams.get('what') === 'software engineer')).toBe(true);
  const cityCalls = urls.filter((u) => u.searchParams.get('category') === 'it-jobs');
  expect(cityCalls.map((u) => u.searchParams.get('where'))).toEqual(['Toronto', 'Vancouver', 'Calgary', 'Montreal']);
});

test('asks for a 24-hour cache on every call', async () => {
  fetchMock.mockResolvedValue(reply(series(100, 100)));
  await getTrends('us');
  for (const [, init] of fetchMock.mock.calls) expect(init).toEqual({ next: { revalidate: 86400 } });
});

test('runs requests one at a time (Adzuna throttles bursts)', async () => {
  let inFlight = 0;
  let maxInFlight = 0;
  fetchMock.mockImplementation(async () => {
    maxInFlight = Math.max(maxInFlight, ++inFlight);
    await new Promise((r) => setTimeout(r, 1));
    inFlight--;
    return reply(series(100, 100));
  });
  await getTrends('gb');
  expect(maxInFlight).toBe(1);
});

test('skips entries with too little history, API errors and network failures', async () => {
  fetchMock.mockImplementation(async (url: string) => {
    const what = new URL(url).searchParams.get('what');
    if (what === 'data analyst') return { ok: false, status: 429 };
    if (what === 'ux designer') throw new Error('network');
    if (what === 'devops engineer') return reply({ month: { '2026-09': 1, '2026-10': 2, '2026-08': 3 } }); // 3 points
    if (what === 'product manager') return reply({}); // no month field
    return reply(series(100, 110));
  });
  const { roles, cities } = await getTrends('gb');
  expect(roles.map((r) => r.name)).toEqual(['Software Engineer']);
  expect(cities).toHaveLength(4); // one bad role does not affect the rest
});

test('returns empty results without calling Adzuna when credentials are missing', async () => {
  vi.stubEnv('ADZUNA_APP_ID', '');
  expect(await getTrends('gb')).toEqual({ roles: [], cities: [] });
  expect(fetchMock).not.toHaveBeenCalled();
});

test('change compares the average of the first two months with the last two, to smooth noise', async () => {
  const month = Object.fromEntries(MONTHS.map((m) => [m, 150]));
  Object.assign(month, { '2025-11': 100, '2025-12': 200, '2026-09': 300, '2026-10': 150 });
  fetchMock.mockResolvedValue(reply({ month }));
  // first avg 150, last avg 225 -> +50%; "latest" is still the final month's value
  expect((await getTrends('gb')).roles[0]).toMatchObject({ change: 50, latest: 150 });
});
