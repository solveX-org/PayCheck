import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  calculatePercentile,
  calculateTotalComp,
  analyzeTotalCompensation,
} from '../lib/total-comp-calculator.ts';

const band = { p25: 100, p75: 200 }; // median 150, IQR 100

test('calculateTotalComp sums base, equity, bonus % and benefits', () => {
  assert.equal(calculateTotalComp(100), 100);
  assert.equal(calculateTotalComp(100, 10, 10, 5), 125);
  assert.equal(calculateTotalComp(33333, 0, 15), 33333 + 5000); // bonus rounds to a whole number
});

test('calculatePercentile maps the band to 0-100', () => {
  assert.equal(calculatePercentile(50, band), 12.5); // below p25
  assert.equal(calculatePercentile(100, band), 25); // p25
  assert.equal(calculatePercentile(150, band), 50); // median
  assert.equal(calculatePercentile(175, band), 62.5);
  assert.equal(calculatePercentile(200, band), 75); // p75
  assert.equal(calculatePercentile(275, band), 87.5); // above p75, below outlier cap
});

test('calculatePercentile caps at 100 from p75 + 1.5 x IQR', () => {
  assert.equal(calculatePercentile(350, band), 100);
  assert.equal(calculatePercentile(10_000, band), 100);
});

test('calculatePercentile never goes below 0', () => {
  assert.equal(calculatePercentile(0, band), 0);
});

test('analyzeTotalCompensation verdicts follow total comp against the band', () => {
  assert.equal(analyzeTotalCompensation(50, band).verdict, 'Below Market');
  assert.equal(analyzeTotalCompensation(150, band).verdict, 'Market-Aligned');
  assert.equal(analyzeTotalCompensation(250, band).verdict, 'Above Market');
});

test('analyzeTotalCompensation reports the breakdown and median', () => {
  const r = analyzeTotalCompensation(100, band, 20, 10, 5);
  assert.equal(r.bonus, 10);
  assert.equal(r.total, 135);
  assert.equal(r.baseMedian, 150);
  assert.equal(r.percentile, 43); // 25 + (35/50) * 25 = 42.5, rounded
});

test('bonus and equity can lift a below-band base into the band (documented behaviour)', () => {
  // base 90 is below p25 (100), but total 108 is inside the band
  assert.equal(analyzeTotalCompensation(90, band, 0, 20).verdict, 'Market-Aligned');
});
