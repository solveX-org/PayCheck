// Work Mode Detection - Detect remote/hybrid/onsite from job text

import type { WorkMode } from '@/types';
import { hasWord } from './keyword-match';

// Keywords for each work mode
const WORK_MODE_KEYWORDS: Record<Exclude<WorkMode, 'Unknown'>, string[]> = {
  Remote: [
    'remote',
    'work from home',
    'wfh',
    'home-based',
    'distributed team',
    'fully distributed',
    'fully remote',
    '100% remote',
    'remote-first',
    'remote working',
    'work remotely',
    'home working',
  ],
  Hybrid: [
    'hybrid',
    'flexible working',
    'mix of remote',
    'office and remote',
    'part remote',
    'days in office',
    'days remote',
    '2 days office',
    '3 days office',
    'blended working',
  ],
  Onsite: [
    'on-site',
    'onsite',
    'office-based',
    'in office',
    'in-office',
    'on site',
    'office only',
    'must be in office',
    'office location',
  ],
};

/**
 * Detect work mode from text (job title or description)
 * Returns the mode with highest confidence
 */
export function detectWorkMode(text: string): {
  mode: WorkMode;
  confidence: 'High' | 'Medium' | 'Low';
} {
  if (!text) return { mode: 'Unknown', confidence: 'Low' };

  const normalized = text.toLowerCase();

  // Count keyword matches for each mode
  const scores: Record<WorkMode, number> = {
    Remote: 0,
    Hybrid: 0,
    Onsite: 0,
    Unknown: 0,
  };

  for (const [mode, keywords] of Object.entries(WORK_MODE_KEYWORDS)) {
    for (const keyword of keywords) {
      if (hasWord(normalized, keyword, true)) {
        scores[mode as WorkMode]++;
      }
    }
  }

  // Find mode with highest score
  let maxMode: WorkMode = 'Unknown';
  let maxScore = 0;

  for (const [mode, score] of Object.entries(scores)) {
    if (score > maxScore) {
      maxScore = score;
      maxMode = mode as WorkMode;
    }
  }

  // Determine confidence based on score
  if (maxScore === 0) return { mode: 'Unknown', confidence: 'Low' };
  if (maxScore === 1) return { mode: maxMode, confidence: 'Medium' };
  return { mode: maxMode, confidence: 'High' };
}

/**
 * Extract work mode from multiple job listings
 * Used for analysis across all jobs
 */
export function analyzeWorkModes(
  jobs: Array<{ title: string; description?: string }>
): Record<WorkMode, number> {
  const counts: Record<WorkMode, number> = {
    Remote: 0,
    Hybrid: 0,
    Onsite: 0,
    Unknown: 0,
  };

  for (const job of jobs) {
    const text = job.description
      ? `${job.title} ${job.description}`
      : job.title;
    const { mode } = detectWorkMode(text);
    counts[mode]++;
  }

  return counts;
}
