// Total Compensation Calculator - Analyze total package value

import type { TotalCompensation, SalaryBand } from '@/types';

/**
 * Calculate total compensation from components
 */
export function calculateTotalComp(
  baseSalary: number,
  equity?: number,
  bonusPercent?: number,
  benefits?: number
): number {
  const equityValue = equity || 0;
  const bonusValue = bonusPercent
    ? Math.round(baseSalary * (bonusPercent / 100))
    : 0;
  const benefitsValue = benefits || 0;

  return baseSalary + equityValue + bonusValue + benefitsValue;
}

/**
 * Calculate where total comp sits as a percentile (0-100)
 * relative to the base salary band
 */
export function calculatePercentile(
  totalComp: number,
  baseBand: SalaryBand
): number {
  const { p25, p75 } = baseBand;
  const median = (p25 + p75) / 2;
  const iqr = p75 - p25;

  // Below p25 → 0-25 percentile
  if (totalComp < p25) {
    // Linear map from (0, p25) → (0, 25)
    return Math.max(0, (totalComp / p25) * 25);
  }

  // Between p25 and median → 25-50 percentile
  if (totalComp <= median) {
    return 25 + ((totalComp - p25) / (median - p25)) * 25;
  }

  // Between median and p75 → 50-75 percentile
  if (totalComp <= p75) {
    return 50 + ((totalComp - median) / (p75 - median)) * 25;
  }

  // Above p75 → 75-100 percentile
  // Cap at 100 when total comp is p75 + 1.5×IQR (extreme upper outlier)
  const maxOutlier = p75 + 1.5 * iqr;
  if (totalComp >= maxOutlier) {
    return 100;
  }
  return 75 + ((totalComp - p75) / (maxOutlier - p75)) * 25;
}

/**
 * Analyze total compensation and return verdict
 */
export function analyzeTotalCompensation(
  baseSalary: number,
  baseBand: SalaryBand,
  equity?: number,
  bonusPercent?: number,
  benefits?: number
): TotalCompensation {
  const total = calculateTotalComp(baseSalary, equity, bonusPercent, benefits);
  const percentile = Math.round(calculatePercentile(total, baseBand));

  const { p25, p75 } = baseBand;
  const median = Math.round((p25 + p75) / 2);

  // Calculate actual bonus amount from percentage
  const bonusAmount = bonusPercent
    ? Math.round(baseSalary * (bonusPercent / 100))
    : 0;

  let verdict: 'Below Market' | 'Market-Aligned' | 'Above Market';

  // Use total comp against base salary band to determine verdict
  if (total < p25) {
    verdict = 'Below Market';
  } else if (total > p75) {
    verdict = 'Above Market';
  } else {
    verdict = 'Market-Aligned';
  }

  return {
    baseSalary,
    equity: equity || 0,
    bonus: bonusAmount,
    benefits: benefits || 0,
    total,
    verdict,
    percentile,
    baseMedian: median,
  };
}
