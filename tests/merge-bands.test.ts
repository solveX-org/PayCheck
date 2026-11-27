import { test, expect } from 'vitest';
import { mergeBands, getVerdict } from '../lib/salary.ts';

const band = (p25: number, p75: number, jobCount?: number, relevanceScore?: number) => ({
  band: { p25, p75, metadata: jobCount === undefined ? undefined : { jobCount, relevanceScore } },
  jobs: [],
});

test('mergeBands returns null when neither source has a band', () => {
  expect(mergeBands(null, null)).toBeNull();
  expect(mergeBands({ band: null, jobs: [] }, { band: null, jobs: [] })).toBeNull();
});

test('mergeBands uses the single available source unchanged', () => {
  expect(mergeBands(band(100, 200, 10), null)?.p25).toBe(100);
  expect(mergeBands(null, band(300, 400, 5))?.p75).toBe(400);
});

test('mergeBands averages both bands and sums job counts', () => {
  const m = mergeBands(band(100, 200, 10), band(120, 240, 5));
  expect(m).toMatchObject({ p25: 110, p75: 220, metadata: { jobCount: 15 } });
});

test('mergeBands averages only the relevance scores that exist', () => {
  expect(mergeBands(band(1, 2, 1, 0.4), band(1, 2, 1, 0.8))?.metadata?.relevanceScore).toBeCloseTo(0.6);
  expect(mergeBands(band(1, 2, 1, 0.4), band(1, 2, 1))?.metadata?.relevanceScore).toBeCloseTo(0.4);
  expect(mergeBands(band(1, 2, 1), band(1, 2, 1))?.metadata?.relevanceScore).toBeUndefined();
});

test('getVerdict classifies against p25 / p75 and formats in the country currency', () => {
  const b = { p25: 50000, p75: 70000 };
  const v = (salary: number, country: 'gb' | 'ca' | 'us' = 'gb') =>
    getVerdict(country, salary, b, 'Designer', 'London, United Kingdom', null, null);

  expect(v(40000).verdict).toBe('Below Market');
  expect(v(60000).verdict).toBe('Market-Aligned');
  expect(v(50000).verdict).toBe('Market-Aligned'); // p25 edge is inside the band
  expect(v(70000).verdict).toBe('Market-Aligned'); // p75 edge is inside the band
  expect(v(90000).verdict).toBe('Above Market');

  expect(v(40000).range).toBe('£50,000 – £70,000');
  expect(v(40000, 'ca').range).toBe('$50,000 – $70,000');
  expect(v(40000).country).toBe('gb');
  expect(v(40000).explanation).toContain('London, United Kingdom');
});

test('mergeBands flags jdFallback only when no source applied the description', () => {
  const fb = (p25: number, p75: number) => ({ band: { p25, p75, metadata: { jobCount: 5, jdFallback: true } }, jobs: [] });
  expect(mergeBands(fb(1, 2), fb(1, 2))?.metadata?.jdFallback).toBe(true);
  expect(mergeBands(fb(1, 2), band(1, 2, 5))?.metadata?.jdFallback).toBeFalsy();
  expect(mergeBands(fb(1, 2), null)?.metadata?.jdFallback).toBe(true);
});

test('getVerdict surfaces jdFallback in the confidence metrics', () => {
  const b = { p25: 50000, p75: 70000, metadata: { jobCount: 10, jdFallback: true } };
  expect(getVerdict('gb', 60000, b, 'Designer', 'London, United Kingdom', null, null).confidence.jdFallback).toBe(true);
  expect(getVerdict('gb', 60000, { ...b, metadata: { jobCount: 10 } }, 'Designer', 'London', null, null).confidence.jdFallback).toBeFalsy();
});
