import type { SalaryBand, PaycheckResponse } from '@/types';

export function formatGBP(amount: number): string {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function mergeBands(
  adzuna: SalaryBand | null,
  reed: SalaryBand | null
): SalaryBand | null {
  if (adzuna && reed) {
    return {
      p25: Math.round((adzuna.p25 + reed.p25) / 2),
      p75: Math.round((adzuna.p75 + reed.p75) / 2),
    };
  }
  return adzuna ?? reed ?? null;
}

function buildContextualInsight(
  salary: number,
  band: SalaryBand,
  role: string,
  city: string
): string {
  const { p25, p75 } = band;
  const median = Math.round((p25 + p75) / 2);
  const rangeStr = `${formatGBP(p25)} – ${formatGBP(p75)}`;

  const salaryFmt = formatGBP(salary);
  const medianFmt = formatGBP(median);

  if (salary < p25) {
    const gap = formatGBP(p25 - salary);
    return `Your offer of ${salaryFmt} is ${gap} below the entry-level rate (${formatGBP(p25)}) for ${role} roles in ${city}. Presenting live market data showing the ${rangeStr} range is a well-supported negotiation strategy — most employers expect candidates to counter-offer.`;
  }

  if (salary > p75) {
    const premium = formatGBP(salary - median);
    return `Your offer of ${salaryFmt} is ${premium} above the market median of ${medianFmt} for ${role} in ${city}. This typically reflects a senior-level position, specialist skills, or a company with strong funding. You are in an excellent position — consider total package value including any equity or bonus components.`;
  }

  // Between p25 and median — lower half
  if (salary <= median) {
    return `Your offer of ${salaryFmt} sits in the lower-to-mid market range for ${role} in ${city} (${rangeStr}). There may be room to negotiate upward, particularly if you can demonstrate specialist experience. Referencing current listing data strengthens your position.`;
  }

  // Between median and p75 — upper half
  return `Your offer of ${salaryFmt} is in the upper portion of the market range for ${role} in ${city} (${rangeStr}). This is a competitive offer — if equity, bonus, or remote flexibility are also on the table, the total package is likely well above the ${medianFmt} median.`;
}

export function getVerdict(
  salary: number,
  band: SalaryBand,
  role: string,
  city: string,
  adzunaBand: SalaryBand | null,
  reedBand: SalaryBand | null
): PaycheckResponse {
  const { p25, p75 } = band;
  const rangeStr = `${formatGBP(p25)} – ${formatGBP(p75)}`;
  const salaryStr = formatGBP(salary);

  const sources = {
    adzuna: adzunaBand
      ? `${formatGBP(adzunaBand.p25)} – ${formatGBP(adzunaBand.p75)}`
      : null,
    reed: reedBand
      ? `${formatGBP(reedBand.p25)} – ${formatGBP(reedBand.p75)}`
      : null,
  };

  const contextualInsight = buildContextualInsight(salary, band, role, city);

  if (salary < p25) {
    return {
      verdict: 'Below Market',
      range: rangeStr,
      p25,
      p75,
      explanation: `The typical salary for a ${role} in ${city} ranges from ${formatGBP(p25)} to ${formatGBP(p75)}. Your offer of ${salaryStr} is below the market rate.`,
      contextualInsight,
      sources,
    };
  }

  if (salary > p75) {
    return {
      verdict: 'Above Market',
      range: rangeStr,
      p25,
      p75,
      explanation: `Your offer of ${salaryStr} is above the typical range for a ${role} in ${city} (${rangeStr}). This is a strong offer.`,
      contextualInsight,
      sources,
    };
  }

  return {
    verdict: 'Market-Aligned',
    range: rangeStr,
    p25,
    p75,
    explanation: `Your offer of ${salaryStr} sits within the typical range for a ${role} in ${city} (${rangeStr}). This is a market-aligned offer.`,
    contextualInsight,
    sources,
  };
}
