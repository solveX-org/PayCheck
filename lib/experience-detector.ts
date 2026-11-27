// Experience Level Detection - Parse years and seniority from job descriptions

import type { SeniorityLevel } from '@/types';
import { hasWord } from './keyword-match';

export interface ExperienceData {
  minYears: number | null;
  maxYears: number | null;
  seniority: SeniorityLevel;
  confidence: 'High' | 'Medium' | 'Low';
}

// Seniority keywords mapped to levels
const SENIORITY_KEYWORDS: Record<Exclude<SeniorityLevel, 'Unknown'>, string[]> = {
  Junior: [
    'junior',
    'jr',
    'entry level',
    'entry-level',
    'graduate',
    'intern',
    'internship',
    'trainee',
    'associate',
  ],
  'Mid-Level': ['mid level', 'mid-level', 'intermediate', 'experienced'],
  Senior: ['senior', 'sr', 'expert', 'specialist'],
  Lead: ['lead', 'leader', 'team lead', 'technical lead', 'tech lead', 'staff'],
  Principal: [
    'principal',
    'chief',
    'head of',
    'director',
    'vp',
    'architect',
  ],
};

const COMPANY_CLAIM =
  /\bwe(?:['’]ve|['’]re)\b|\bwe\s+(?:have|has|had|are|were|been|bring|help|offer|provide|deliver|serve|specialis?e|pride|built|build|work)\b|\bour\b|\b(?:backed|trusted)\s+by\b|\bmarket\s+leader\b|\bleading\s+(?:provider|supplier|company|firm|agency|consultancy|retailer)\b|\baward[\s-]winning\b|\b(?:been|serving|operating|trading|founded|established|celebrat\w*|history)\b/;
const CANDIDATE_ASK =
  /\b(?:require[sd]?|requirements?|must|need(?:s|ed)?|wants?|expects?|prefer(?:s|red)?|essential|mandatory|desirable|looking for|seeking|hiring|ideal(?:ly)?|minimum|at least|candidates?|applicants?|should|successful)\b|\byou(?:['’]ll|['’]ve|\s+(?:have|bring|will|should|must|need|possess|hold|are|already|can))\b/;

// Sentence ends ('.' inside "2.5" is not one) and the finer clause breaks inside a sentence.
const SENTENCE_END = /[!?;\n]|\.(?!\d)/g;
const CLAUSE_END = /[!?;\n,:()—–]|\.(?!\d)|\s(?:and|but|while|whereas|which|so)\s/g;

// The stretch of `text` around `index` that lies between two matches of `boundary`.
function around(text: string, boundary: RegExp, index: number): string {
  let start = 0;
  let end = text.length;
  for (const b of text.matchAll(boundary)) {
    if (b.index < index) start = b.index + b[0].length;
    else {
      end = b.index;
      break;
    }
  }
  return text.slice(start, end);
}

// "We have 30 years of experience" describes the company, not the candidate. Judge the clause
// the number sits in; if that clause says nothing either way, judge its sentence.
function isCompanyClaim(text: string, index: number): boolean {
  const clause = around(text, CLAUSE_END, index);
  const claim = COMPANY_CLAIM.test(clause);
  const ask = CANDIDATE_ASK.test(clause);
  if (claim || ask) return claim && !ask;
  const sentence = around(text, SENTENCE_END, index);
  return COMPANY_CLAIM.test(sentence) && !CANDIDATE_ASK.test(sentence);
}

/**
 * Extract years of experience from text
 */
export function extractYearsOfExperience(text: string): {
  min: number | null;
  max: number | null;
  confidence: 'High' | 'Medium' | 'Low';
} {
  if (!text) return { min: null, max: null, confidence: 'Low' };

  const normalized = text.toLowerCase();

  // First match of `re` that reads as a requirement, not company history
  // ("in business for 30 years", "over the last 5 years", "20 years ago").
  const find = (re: RegExp) =>
    [...normalized.matchAll(re)].find((m) => {
      const before = normalized.slice(Math.max(0, m.index - 20), m.index);
      const after = normalized.slice(m.index + m[0].length, m.index + m[0].length + 30);
      if (/(?:\bfor|nearly|almost|past|last|since|history of|in business)\s*$/.test(before)) return false;
      if (/^\s*ago\b/.test(after)) return false;
      // "20 years of excellence", "12 years and counting", "15 years in the market."
      if (/^\s*(?:of\s+(?:excellence|history|service|success|growth|trading)|and\s+counting|in\s+the\s+market\s*(?:[,.;!]|$))/.test(after)) return false;
      return !isCompanyClaim(normalized, m.index);
    });

  // Try range pattern first (e.g., "3-5 years", "3 to 5 years")
  const rangeMatch = find(/(\d+)\s*(?:to|-)\s*(\d+)\s*(?:years?|yrs?)/gi);
  if (rangeMatch) {
    return {
      min: parseInt(rangeMatch[1]),
      max: parseInt(rangeMatch[2]),
      confidence: 'High',
    };
  }

  // Try "X+ years" pattern
  const plusMatch = find(/(\d+)\+\s*(?:years?|yrs?)/gi);
  if (plusMatch) {
    const years = parseInt(plusMatch[1]);
    return {
      min: years,
      max: null, // Open-ended
      confidence: 'Medium',
    };
  }

  // Try exact "X years" pattern
  const exactMatch = find(/(\d+)\s*(?:years?|yrs?)/gi);
  if (exactMatch) {
    const years = parseInt(exactMatch[1]);
    return {
      min: years,
      max: years,
      confidence: 'Medium',
    };
  }

  return { min: null, max: null, confidence: 'Low' };
}

/**
 * Detect seniority level from text (job title or description)
 */
export function detectSeniority(text: string): {
  level: SeniorityLevel;
  confidence: 'High' | 'Medium' | 'Low';
} {
  if (!text) return { level: 'Unknown', confidence: 'Low' };

  const normalized = text.toLowerCase();

  // Check for seniority keywords (order matters - check most senior first)
  const levels: Array<Exclude<SeniorityLevel, 'Unknown'>> = [
    'Principal',
    'Lead',
    'Senior',
    'Mid-Level',
    'Junior',
  ];

  for (const level of levels) {
    const keywords = SENIORITY_KEYWORDS[level];

    for (const keyword of keywords) {
      if (hasWord(normalized, keyword)) {
        // Higher confidence if keyword is in job title vs buried in description
        const isInTitle = text.length < 100; // Heuristic: titles are short
        return {
          level,
          confidence: isInTitle ? 'High' : 'Medium',
        };
      }
    }
  }

  return { level: 'Unknown', confidence: 'Low' };
}

/**
 * Combine experience years and seniority detection
 */
export function detectExperienceLevel(
  jobTitle: string,
  jobDescription?: string
): ExperienceData {
  const combinedText = jobDescription
    ? `${jobTitle} ${jobDescription}`
    : jobTitle;

  const yearsData = extractYearsOfExperience(combinedText);
  const seniorityData = detectSeniority(jobTitle); // Prioritize title for seniority

  // Overall confidence is the lower of the two
  const confidenceLevels = { High: 3, Medium: 2, Low: 1 };
  const overallConfidence = Math.min(
    confidenceLevels[yearsData.confidence],
    confidenceLevels[seniorityData.confidence]
  );

  const confidenceMap = { 3: 'High', 2: 'Medium', 1: 'Low' } as const;

  return {
    minYears: yearsData.min,
    maxYears: yearsData.max,
    seniority: seniorityData.level,
    confidence: confidenceMap[overallConfidence as 1 | 2 | 3],
  };
}

/**
 * Infer seniority from years of experience (fallback)
 */
export function inferSeniorityFromYears(years: number): SeniorityLevel {
  if (years < 2) return 'Junior';
  if (years < 5) return 'Mid-Level';
  if (years < 8) return 'Senior';
  if (years < 12) return 'Lead';
  return 'Principal';
}
