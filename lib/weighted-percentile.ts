// Weighted Percentile Calculation for Salary Bands

import type { SalaryBand, WeightedSalary } from '@/types';

const MIN_LISTINGS = 5;

/**
 * Compute weighted salary band (P25/P75) using linear interpolation
 * Jobs with higher relevance scores have more influence on the percentiles
 *
 * @param salaries - Array of salary midpoints with their relevance weights
 * @returns SalaryBand with p25 and p75, or null if insufficient data
 */
export function computeWeightedBand(
  salaries: WeightedSalary[]
): SalaryBand | null {
  // Filter out zero or negative weights
  const filtered = salaries.filter((s) => s.weight > 0);

  // Need minimum listings threshold
  if (filtered.length < MIN_LISTINGS) {
    return null;
  }

  // Sort by midpoint (ascending)
  const sorted = [...filtered].sort((a, b) => a.midpoint - b.midpoint);

  // Calculate total weight
  const totalWeight = sorted.reduce((sum, s) => sum + s.weight, 0);

  // Handle edge case: total weight is zero
  if (totalWeight === 0) {
    return null;
  }

  /**
   * Find percentile value using weighted linear interpolation
   * @param targetPercent - Target percentile (0.25 for P25, 0.75 for P75)
   */
  const findPercentile = (targetPercent: number): number => {
    const targetWeight = totalWeight * targetPercent;
    let cumulativeWeight = 0;

    for (let i = 0; i < sorted.length; i++) {
      const previousCumulative = cumulativeWeight;
      cumulativeWeight += sorted[i].weight;

      // Found the point where cumulative weight crosses target
      if (cumulativeWeight >= targetWeight) {
        // If this is the first element, return its value
        if (i === 0) {
          return sorted[i].midpoint;
        }

        // Linear interpolation between current and previous point
        const weightInCurrentBucket = cumulativeWeight - previousCumulative;
        const targetWeightInBucket = targetWeight - previousCumulative;
        const ratio = targetWeightInBucket / weightInCurrentBucket;

        const lowerValue = sorted[i - 1].midpoint;
        const upperValue = sorted[i].midpoint;

        return lowerValue + ratio * (upperValue - lowerValue);
      }
    }

    // If we reach here, return the last value (shouldn't happen with correct logic)
    return sorted[sorted.length - 1].midpoint;
  };

  const p25 = Math.round(findPercentile(0.25));
  const p75 = Math.round(findPercentile(0.75));

  return { p25, p75 };
}
