import { test, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';

vi.mock('@/lib/adzuna', () => ({ getSalaryBand: vi.fn() }));
vi.mock('@/lib/reed', () => ({ getSalaryBand: vi.fn() }));

import { POST } from '../app/api/paycheck/route.ts';
import { getSalaryBand as adzuna } from '@/lib/adzuna';
import { getSalaryBand as reed } from '@/lib/reed';

const result = (p25: number, p75: number) => ({
  band: { p25, p75, metadata: { jobCount: 10 } },
  jobs: [],
});

const valid = { role: 'Product Designer', city: 'London', salary: 60000 };

function call(body: unknown) {
  const req = new NextRequest('http://localhost/api/paycheck', {
    method: 'POST',
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
  return POST(req);
}

async function expectError(body: unknown, status: number, message?: RegExp) {
  const res = await call(body);
  expect(res.status).toBe(status);
  if (message) expect((await res.json()).error).toMatch(message);
}

beforeEach(() => {
  vi.mocked(adzuna).mockReset().mockResolvedValue(result(50000, 70000));
  vi.mocked(reed).mockReset().mockResolvedValue(result(54000, 74000));
});

test('rejects a body that is not JSON', async () => {
  await expectError('not json', 400, /Invalid request body/);
});

test('requires a non-empty string role', async () => {
  await expectError({ ...valid, role: undefined }, 400, /role is required/i);
  await expectError({ ...valid, role: '   ' }, 400, /role is required/i);
  await expectError({ ...valid, role: 42 }, 400, /role is required/i);
});

test('rejects unknown countries, including inherited object keys', async () => {
  await expectError({ ...valid, country: 'xx' }, 400, /Unsupported country/);
  await expectError({ ...valid, country: 'constructor' }, 400, /Unsupported country/);
  await expectError({ ...valid, country: '__proto__' }, 400, /Unsupported country/);
});

test('city must belong to the chosen country', async () => {
  await expectError({ ...valid, city: 'Toronto' }, 400, /valid city in United Kingdom/); // default gb
  await expectError({ ...valid, country: 'ca', city: 'Manchester' }, 400, /Canada/);
  await expectError({ ...valid, city: undefined }, 400);
});

test('salary must be a positive finite number', async () => {
  for (const salary of [0, -5, '60000', null]) {
    await expectError({ ...valid, salary }, 400, /valid salary/);
  }
});

test('validates job description type and length', async () => {
  await expectError({ ...valid, jobDescription: 123 }, 400, /must be a string/);
  await expectError({ ...valid, jobDescription: 'x'.repeat(10_001) }, 400, /too long/);
  expect((await call({ ...valid, jobDescription: 'x'.repeat(10_000) })).status).toBe(200);
});

test('validates total compensation fields', async () => {
  await expectError({ ...valid, equity: -1 }, 400, /Equity/);
  await expectError({ ...valid, bonus: 101 }, 400, /Bonus/);
  await expectError({ ...valid, bonus: -1 }, 400, /Bonus/);
  await expectError({ ...valid, benefits: -1 }, 400, /Benefits/);
  await expectError({ ...valid, equity: '5' }, 400, /Equity/);
});

test('defaults to the UK and queries both Adzuna and Reed', async () => {
  const res = await call(valid);
  expect(res.status).toBe(200);
  const body = await res.json();
  expect(body.country).toBe('gb');
  expect(adzuna).toHaveBeenCalledWith('gb', 'Product Designer', 'London', undefined);
  expect(reed).toHaveBeenCalledOnce();
  expect(body.range).toBe('£52,000 – £72,000'); // average of the two bands
});

test('Canada and the US use Adzuna only', async () => {
  const res = await call({ ...valid, country: 'ca', city: 'Toronto' });
  const body = await res.json();
  expect(body.country).toBe('ca');
  expect(body.range).toBe('$50,000 – $70,000');
  expect(adzuna).toHaveBeenCalledWith('ca', 'Product Designer', 'Toronto', undefined);
  expect(reed).not.toHaveBeenCalled();
});

test('trims the role before searching', async () => {
  await call({ ...valid, role: '  Product Designer  ' });
  expect(adzuna).toHaveBeenCalledWith('gb', 'Product Designer', 'London', undefined);
});

test('falls back to one source when the other fails', async () => {
  vi.mocked(reed).mockRejectedValue(new Error('Reed down'));
  const res = await call(valid);
  expect(res.status).toBe(200);
  expect((await res.json()).range).toBe('£50,000 – £70,000');
});

test('returns 404 when no source has enough data, including when both fail', async () => {
  vi.mocked(adzuna).mockResolvedValue({ band: null, jobs: [] });
  vi.mocked(reed).mockResolvedValue({ band: null, jobs: [] });
  await expectError(valid, 404, /No salary data/);

  vi.mocked(adzuna).mockRejectedValue(new Error('down'));
  vi.mocked(reed).mockRejectedValue(new Error('down'));
  await expectError(valid, 404, /No salary data/);
});

test('includes a total compensation analysis only when those fields are sent', async () => {
  expect((await (await call(valid)).json()).totalCompensation).toBeNull();
  const withComp = await (await call({ ...valid, bonus: 10 })).json();
  expect(withComp.totalCompensation).toMatchObject({ bonus: 6000, total: 66000 });
});
