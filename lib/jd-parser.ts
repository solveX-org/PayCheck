// Job Description Parser - Extract keywords and calculate relevance scores

import { hasWord } from './keyword-match';

// Technology terms and skills ('go' is left out: it is also the English word, use 'golang')
const SKILL_TERMS = [
  'typescript',
  'javascript',
  'react',
  'next.js',
  'nextjs',
  'node.js',
  'nodejs',
  'python',
  'java',
  'kotlin',
  'swift',
  'c++',
  'c#',
  'ruby',
  'php',
  'golang',
  'rust',
  'sql',
  'nosql',
  'mongodb',
  'postgresql',
  'mysql',
  'redis',
  'aws',
  'azure',
  'gcp',
  'docker',
  'kubernetes',
  'k8s',
  'jenkins',
  'git',
  'github',
  'gitlab',
  'ci/cd',
  'agile',
  'scrum',
  'api',
  'rest',
  'graphql',
  'html',
  'css',
  'sass',
  'tailwind',
  'webpack',
  'vite',
  'vue',
  'angular',
  'svelte',
  'django',
  'flask',
  'spring',
  'express',
  'fastapi',
  'tensorflow',
  'pytorch',
  'machine learning',
  'ml',
  'ai',
  'data science',
  'analytics',
  'figma',
  'sketch',
  'photoshop',
  'illustrator',
  'ux',
  'ui',
  'frontend',
  'backend',
  'fullstack',
  'full-stack',
  'devops',
  'sre',
  'cloud',
  'microservices',
  'serverless',
  'testing',
  'jest',
  'cypress',
  'playwright',
  'selenium',
  'tdd',
  'bdd',
  'linux',
  'unix',
  'windows',
  'macos',
  'mobile',
  'ios',
  'android',
  'react native',
  'flutter',
  'xamarin',
  'blockchain',
  'ethereum',
  'solidity',
  'web3',
  'security',
  'authentication',
  'authorization',
  'oauth',
  'jwt',
  'ssl',
  'https',
  'encryption',
  'penetration testing',
  'ethical hacking',
  'soc',
  'siem',
  'firewall',
  'product management',
  'product design',
  'ux research',
  'user research',
  'prototyping',
  'wireframing',
  'a/b testing',
  'analytics',
  'metrics',
  'kpi',
  'sql',
  'tableau',
  'power bi',
  'excel',
  'jira',
  'confluence',
  'notion',
  'slack',
];

// Words useful for matching titles and descriptions, but not skills worth pricing:
// work modes, seniority, role names, company type, education, soft skills
const CONTEXT_TERMS = [
  'teams',
  'communication',
  'leadership',
  'management',
  'mentoring',
  'coaching',
  'hiring',
  'recruitment',
  'stakeholder',
  'cross-functional',
  'collaboration',
  'remote',
  'hybrid',
  'onsite',
  'bachelor',
  'master',
  'phd',
  'degree',
  'certification',
  'certified',
  'professional',
  'senior',
  'junior',
  'mid-level',
  'lead',
  'principal',
  'architect',
  'engineer',
  'developer',
  'designer',
  'analyst',
  'manager',
  'director',
  'head',
  'vp',
  'cto',
  'ceo',
  'startup',
  'scale-up',
  'enterprise',
  'saas',
  'b2b',
  'b2c',
  'fintech',
  'healthtech',
  'edtech',
  'ecommerce',
];

const TECH_TERMS = [...SKILL_TERMS, ...CONTEXT_TERMS];

// Regex patterns for multi-word phrases
const SKILL_PHRASES = [
  /react\s+native/gi,
  /machine\s+learning/gi,
  /data\s+science/gi,
  /full[\s-]?stack/gi,
  /front[\s-]?end/gi,
  /back[\s-]?end/gi,
  /product\s+management/gi,
  /product\s+design/gi,
  /ux\s+research/gi,
  /user\s+research/gi,
  /a\/b\s+testing/gi,
  /ethical\s+hacking/gi,
  /penetration\s+testing/gi,
  /ci\/cd/gi,
];

const CONTEXT_PHRASES = [
  /\d+\+?\s*years?/gi, // "5+ years", "3 years"
  /\d+\+?\s*months?/gi, // "6+ months", "12 months"
  /cross[\s-]?functional/gi,
  /bachelor'?s?\s+degree/gi,
  /master'?s?\s+degree/gi,
  /phd/gi,
];

const matchPhrases = (text: string, patterns: RegExp[]) =>
  patterns.flatMap((p) => (text.match(p) || []).map((m) => m.trim().replace(/\s+/g, ' ')));

/**
 * Extract keywords from text (job description or job title)
 * Returns a normalized, deduplicated array of keywords
 */
export function extractKeywords(text: string): string[] {
  if (!text || typeof text !== 'string') {
    return [];
  }

  const normalized = text.toLowerCase().trim();

  // Terms are matched in the raw text, so c++, c#, node.js are found
  const found = [
    ...matchPhrases(normalized, [...CONTEXT_PHRASES, ...SKILL_PHRASES]),
    ...TECH_TERMS.filter((t) => hasWord(normalized, t)),
  ];

  // Return unique keywords
  return [...new Set(found)];
}

/**
 * Only the skills in `text`: no work modes, seniority, role names, education or year counts.
 * Used where a keyword is priced (skill premiums); extractKeywords is for matching.
 */
export function extractSkills(text: string): string[] {
  if (!text || typeof text !== 'string') {
    return [];
  }

  const normalized = text.toLowerCase().trim();
  return [
    ...new Set([
      ...matchPhrases(normalized, SKILL_PHRASES),
      ...SKILL_TERMS.filter((t) => hasWord(normalized, t)),
    ]),
  ];
}

/**
 * Weight listings by how well they match a job description's keywords.
 * Titles first; if too few titles match, match against title + description text.
 * Returns null when even that finds fewer than `minListings` (caller falls back to all listings).
 */
export function scoreListings<T extends { title: string; description?: string }>(
  jobs: T[],
  jdKeywords: string[],
  minListings: number
): Array<{ job: T; weight: number }> | null {
  const score = (text: (j: T) => string) =>
    jobs
      .map((job) => ({ job, weight: calculateRelevance(text(job), jdKeywords) }))
      .filter((s) => s.weight > 0);

  const byTitle = score((j) => j.title);
  if (byTitle.length >= minListings) return byTitle;

  const byText = score((j) => `${j.title} ${j.description ?? ''}`);
  return byText.length >= minListings ? byText : null;
}

/**
 * Calculate relevance score between a job title and JD keywords
 * Returns a score between 0.0 (no match) and 1.0 (perfect match)
 */
export function calculateRelevance(
  jobTitle: string,
  jdKeywords: string[]
): number {
  if (!jdKeywords || jdKeywords.length === 0) {
    return 0;
  }

  if (!jobTitle || typeof jobTitle !== 'string') {
    return 0;
  }

  // Extract keywords from job title
  const titleKeywords = extractKeywords(jobTitle);

  if (titleKeywords.length === 0) {
    return 0;
  }

  // Count matches
  const matches = titleKeywords.filter((tk) => jdKeywords.includes(tk));

  // Score = proportion of JD keywords that appear in job title
  return matches.length / jdKeywords.length;
}
