import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COUNTRIES, formatMoney, isCountry } from '../lib/countries.ts';

test('formatMoney uses each country currency, no decimals', () => {
  assert.equal(formatMoney(65000, 'gb'), '£65,000');
  assert.equal(formatMoney(65000, 'ca'), '$65,000');
  assert.equal(formatMoney(65000, 'us'), '$65,000');
});

test('formatMoney defaults to the UK', () => {
  assert.equal(formatMoney(1234), '£1,234');
});

test('isCountry accepts only configured country codes', () => {
  assert.equal(isCountry('us'), true);
  assert.equal(isCountry('xx'), false);
  assert.equal(isCountry(undefined), false);
  assert.equal(isCountry('constructor'), false); // not an inherited object key
});

test('every country has cities, and only the UK uses Reed', () => {
  for (const [code, c] of Object.entries(COUNTRIES)) {
    assert.ok(c.cities.length > 0, code);
    assert.equal(new Set(c.cities).size, c.cities.length, `${code} has duplicate cities`);
    assert.equal(c.reed, code === 'gb');
  }
});

test('isCountry rejects inherited property names', () => {
  for (const k of ['__proto__', 'toString', 'hasOwnProperty']) assert.equal(isCountry(k), false, k);
});
