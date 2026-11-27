import { test, expect, vi, beforeEach, afterEach } from 'vitest';

// Fresh module per test: both clients keep a module-level cache.
const loadReed = async () => (await import('../lib/reed.ts')).getSalaryBand;
const loadAdzuna = async () => (await import('../lib/adzuna.ts')).getSalaryBand;

const ok = (body: unknown) => Promise.resolve({ ok: true, status: 200, json: async () => body });
let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  vi.resetModules();
  fetchMock = vi.fn();
  vi.stubGlobal('fetch', fetchMock);
  vi.stubEnv('REED_API_KEY', 'test-reed');
  vi.stubEnv('ADZUNA_APP_ID', 'test-id');
  vi.stubEnv('ADZUNA_APP_KEY', 'test-key');
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

// midpoints 45k, 55k, 65k, 75k, 85k
const annual = [
  [40000, 50000],
  [50000, 60000],
  [60000, 70000],
  [70000, 80000],
  [80000, 90000],
];
const reedJob = (min: number | null, max: number | null, title = 'Designer', description = `${title} description`) => ({
  jobTitle: title,
  jobDescription: description,
  minimumSalary: min,
  maximumSalary: max,
});
const adzunaJob = (min: number, max: number, title = 'Designer', description = `${title} description`) => ({
  title,
  description,
  salary_min: min,
  salary_max: max,
});

// ---------- Reed ----------

test('Reed: throws without an API key or on an API error', async () => {
  vi.stubEnv('REED_API_KEY', '');
  await expect((await loadReed())('Designer', 'London')).rejects.toThrow(/not configured/);

  vi.stubEnv('REED_API_KEY', 'k');
  fetchMock.mockResolvedValue({ ok: false, status: 500 });
  await expect((await loadReed())('Designer', 'London')).rejects.toThrow(/Reed API error: 500/);
});

test('Reed: drops day/hourly rates (< £10k) and listings without a full salary range', async () => {
  fetchMock.mockReturnValue(
    ok({
      results: [
        ...annual.map(([min, max]) => reedJob(min, max)),
        reedJob(300, 400), // day rate
        reedJob(15, 25), // hourly rate
        reedJob(5000, 60000), // min looks non-annual
        reedJob(null, 60000),
        reedJob(60000, null),
      ],
    })
  );
  const r = await (await loadReed())('Designer', 'London');
  expect(r.band).toMatchObject({ p25: 55000, p75: 75000, metadata: { jobCount: 5 } });
  expect(r.jobs).toHaveLength(5);
});

test('Reed: returns no band with fewer than 5 usable listings', async () => {
  fetchMock.mockReturnValue(
    ok({ results: [...annual.slice(0, 4).map(([a, b]) => reedJob(a, b)), reedJob(300, 400)] })
  );
  expect((await (await loadReed())('Designer', 'London')).band).toBeNull();
});

test('Reed: keeps the listing description for the detectors', async () => {
  fetchMock.mockReturnValue(ok({ results: annual.map(([a, b]) => reedJob(a, b, 'Senior Designer')) }));
  const r = await (await loadReed())('Designer', 'London');
  expect(r.jobs[0].description).toBe('Senior Designer description');
});

test('Reed: caches by role and city', async () => {
  fetchMock.mockReturnValue(ok({ results: annual.map(([a, b]) => reedJob(a, b)) }));
  const get = await loadReed();
  await get('Designer', 'London');
  await get('Designer', 'London');
  expect(fetchMock).toHaveBeenCalledTimes(1);
  await get('Designer', 'Leeds');
  expect(fetchMock).toHaveBeenCalledTimes(2);
});

// ---------- Adzuna ----------

test('Adzuna: throws without credentials or on an API error', async () => {
  vi.stubEnv('ADZUNA_APP_ID', '');
  await expect((await loadAdzuna())('gb', 'Designer', 'London')).rejects.toThrow(/not configured/);

  vi.stubEnv('ADZUNA_APP_ID', 'id');
  fetchMock.mockResolvedValue({ ok: false, status: 429 });
  await expect((await loadAdzuna())('gb', 'Designer', 'London')).rejects.toThrow(/Adzuna API error: 429/);
});

test('Adzuna: calls the endpoint for the requested country', async () => {
  fetchMock.mockReturnValue(ok({ results: annual.map(([a, b]) => adzunaJob(a, b)) }));
  const get = await loadAdzuna();
  await get('ca', 'Designer', 'Toronto');
  expect(fetchMock.mock.calls[0][0]).toContain('/jobs/ca/search/');
  expect(fetchMock.mock.calls[0][0]).toContain('where=Toronto');
});

test('Adzuna: same role and city in different countries do not share a cache entry', async () => {
  fetchMock.mockReturnValue(ok({ results: annual.map(([a, b]) => adzunaJob(a, b)) }));
  const get = await loadAdzuna();
  await get('gb', 'Designer', 'London');
  await get('ca', 'Designer', 'London');
  expect(fetchMock).toHaveBeenCalledTimes(2);
  await get('gb', 'Designer', 'London');
  expect(fetchMock).toHaveBeenCalledTimes(2);
});

test('Adzuna: ignores listings without a salary and keeps descriptions', async () => {
  fetchMock.mockReturnValue(
    ok({ results: [...annual.map(([a, b]) => adzunaJob(a, b)), adzunaJob(0, 0), adzunaJob(0, 50000)] })
  );
  const r = await (await loadAdzuna())('gb', 'Designer', 'London');
  expect(r.band).toMatchObject({ p25: 55000, p75: 75000, metadata: { jobCount: 5 } });
  expect(r.jobs[0].description).toBe('Designer description');
});

test('Adzuna: returns no band with fewer than 5 usable listings', async () => {
  fetchMock.mockReturnValue(ok({ results: annual.slice(0, 4).map(([a, b]) => adzunaJob(a, b)) }));
  expect((await (await loadAdzuna())('gb', 'Designer', 'London')).band).toBeNull();
});

// ---------- Job description weighting (both sources) ----------

test('Reed: with a job description, jobs returned are the relevant ones', async () => {
  const irrelevant = [0, 1, 2].map(() => reedJob(40000, 50000, 'Chef'));
  const relevant = annual.map(([a, b]) => reedJob(a, b, 'React Developer'));
  fetchMock.mockReturnValue(ok({ results: [...irrelevant, ...relevant] }));
  const r = await (await loadReed())('Developer', 'London', 'react developer');
  expect(r.band?.metadata?.jobCount).toBe(5);
  expect(r.jobs.map((j) => j.title)).toEqual(Array(5).fill('React Developer'));
});

test('Adzuna: with a job description, jobs returned are the relevant ones', async () => {
  const irrelevant = [0, 1, 2].map(() => adzunaJob(40000, 50000, 'Chef'));
  const relevant = annual.map(([a, b]) => adzunaJob(a, b, 'React Developer'));
  fetchMock.mockReturnValue(ok({ results: [...irrelevant, ...relevant] }));
  const r = await (await loadAdzuna())('gb', 'Developer', 'London', 'react developer');
  expect(r.band?.metadata?.jobCount).toBe(5);
  expect(r.jobs.map((j) => j.title)).toEqual(Array(5).fill('React Developer'));
});

// ---------- JD too narrow: fall back to the plain band ----------

test('Reed: a description that matches too few titles falls back to all listings and says so', async () => {
  fetchMock.mockReturnValue(ok({ results: annual.map(([a, b]) => reedJob(a, b, 'Designer')) }));
  const r = await (await loadReed())('Designer', 'London', 'react developer');
  expect(r.band).toMatchObject({ p25: 55000, p75: 75000, metadata: { jobCount: 5, jdFallback: true } });
  expect(r.jobs).toHaveLength(5);
});

test('Adzuna: a description that matches too few titles falls back to all listings and says so', async () => {
  fetchMock.mockReturnValue(ok({ results: annual.map(([a, b]) => adzunaJob(a, b, 'Designer')) }));
  const r = await (await loadAdzuna())('gb', 'Designer', 'London', 'react developer');
  expect(r.band).toMatchObject({ p25: 55000, p75: 75000, metadata: { jobCount: 5, jdFallback: true } });
});

test('no fallback flag when the description matched enough titles or none was given', async () => {
  fetchMock.mockReturnValue(ok({ results: annual.map(([a, b]) => adzunaJob(a, b, 'React Developer')) }));
  const matched = await (await loadAdzuna())('gb', 'Developer', 'London', 'react developer');
  expect(matched.band?.metadata?.jdFallback).toBeUndefined();
  const plain = await (await loadAdzuna())('gb', 'Developer', 'Leeds');
  expect(plain.band?.metadata?.jdFallback).toBeUndefined();
});

// ---------- JD matched against listing text when titles do not match ----------

test('Adzuna: weights by listing description when no title matches the job description', async () => {
  const withSkill = annual.map(([a, b]) => adzunaJob(a, b, 'Designer', 'You will use python daily'));
  const without = [0, 1, 2].map(() => adzunaJob(20000, 30000, 'Designer', 'Pastry and baking'));
  fetchMock.mockReturnValue(ok({ results: [...without, ...withSkill] }));
  const r = await (await loadAdzuna())('gb', 'Designer', 'London', 'python');
  expect(r.band?.metadata?.jdFallback).toBeUndefined();
  expect(r.band?.metadata?.jobCount).toBe(5);
  expect(r.jobs).toHaveLength(5);
  expect(r.band).toMatchObject({ p25: expect.any(Number) });
  expect(r.band!.p25).toBeGreaterThanOrEqual(45000); // baking listings excluded
});

test('Reed: weights by listing description when no title matches the job description', async () => {
  const withSkill = annual.map(([a, b]) => reedJob(a, b, 'Designer', 'You will use python daily'));
  const without = [0, 1, 2].map(() => reedJob(20000, 30000, 'Designer', 'Pastry and baking'));
  fetchMock.mockReturnValue(ok({ results: [...without, ...withSkill] }));
  const r = await (await loadReed())('Designer', 'London', 'python');
  expect(r.band?.metadata?.jdFallback).toBeUndefined();
  expect(r.band?.metadata?.jobCount).toBe(5);
  expect(r.band!.p25).toBeGreaterThanOrEqual(45000);
});

test('titles still take priority over descriptions when enough of them match', async () => {
  const titled = annual.map(([a, b]) => adzunaJob(a, b, 'Python Developer', 'nothing relevant'));
  const textOnly = [0, 1, 2, 3, 4].map(() => adzunaJob(10000 + 0, 12000, 'Designer', 'python everywhere'));
  fetchMock.mockReturnValue(ok({ results: [...textOnly, ...titled] }));
  const r = await (await loadAdzuna())('gb', 'Developer', 'London', 'python');
  expect(r.jobs.map((j) => j.title)).toEqual(Array(5).fill('Python Developer'));
});
