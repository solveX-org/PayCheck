import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeWeightedBand } from '../lib/weighted-percentile.ts';

const equal = (mids: number[]) => mids.map((midpoint) => ({ midpoint, weight: 1 }));

test('returns null below the minimum of 5 listings', () => {
  assert.equal(computeWeightedBand(equal([10, 20, 30, 40])), null);
});

test('ignores zero-weight listings when counting and computing', () => {
  const withIgnored = [...equal([10, 20, 30, 40, 50]), { midpoint: 1000, weight: 0 }];
  assert.deepEqual(computeWeightedBand(withIgnored), computeWeightedBand(equal([10, 20, 30, 40, 50])));
  assert.equal(computeWeightedBand([...equal([10, 20, 30, 40]), { midpoint: 50, weight: 0 }]), null);
});

test('equal weights interpolate P25 and P75', () => {
  assert.deepEqual(computeWeightedBand(equal([10, 20, 30, 40, 50])), { p25: 13, p75: 38 });
});

test('input order does not matter', () => {
  assert.deepEqual(computeWeightedBand(equal([50, 10, 40, 20, 30])), { p25: 13, p75: 38 });
});

test('heavier weights pull the band toward that listing', () => {
  const heavy = [10, 20, 30, 40].map((midpoint) => ({ midpoint, weight: 1 }));
  heavy.push({ midpoint: 50, weight: 10 });
  assert.deepEqual(computeWeightedBand(heavy), { p25: 35, p75: 47 });
});
