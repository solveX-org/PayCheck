// Job Description Parser - Extract keywords and calculate relevance scores

// Common technology terms and skills
const TECH_TERMS = [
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
  'go',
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

// Common English stopwords
const STOPWORDS = [
  'the',
  'and',
  'or',
  'but',
  'for',
  'with',
  'at',
  'from',
  'to',
  'of',
  'in',
  'on',
  'by',
  'as',
  'is',
  'are',
  'was',
  'were',
  'be',
  'been',
  'being',
  'have',
  'has',
  'had',
  'do',
  'does',
  'did',
  'will',
  'would',
  'should',
  'could',
  'may',
  'might',
  'can',
  'must',
  'shall',
  'a',
  'an',
  'this',
  'that',
  'these',
  'those',
  'it',
  'its',
  'they',
  'them',
  'their',
  'we',
  'our',
  'you',
  'your',
  'he',
  'she',
  'his',
  'her',
  'me',
  'my',
  'i',
  'who',
  'what',
  'where',
  'when',
  'why',
  'how',
  'all',
  'each',
  'every',
  'both',
  'few',
  'more',
  'most',
  'other',
  'some',
  'such',
  'no',
  'not',
  'only',
  'own',
  'same',
  'so',
  'than',
  'too',
  'very',
  'just',
  'about',
];

// Regex patterns for multi-word phrases
const MULTI_WORD_PATTERNS = [
  /\d+\+?\s*years?/gi, // "5+ years", "3 years"
  /\d+\+?\s*months?/gi, // "6+ months", "12 months"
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
  /cross[\s-]?functional/gi,
  /ethical\s+hacking/gi,
  /penetration\s+testing/gi,
  /ci\/cd/gi,
  /bachelor'?s?\s+degree/gi,
  /master'?s?\s+degree/gi,
  /phd/gi,
];

/**
 * Extract keywords from text (job description or job title)
 * Returns a normalized, deduplicated array of keywords
 */
export function extractKeywords(text: string): string[] {
  if (!text || typeof text !== 'string') {
    return [];
  }

  const normalized = text.toLowerCase().trim();

  // Extract multi-word phrases first
  const phrases: string[] = [];
  MULTI_WORD_PATTERNS.forEach((pattern) => {
    const matches = normalized.match(pattern) || [];
    phrases.push(...matches.map((m) => m.trim().replace(/\s+/g, ' ')));
  });

  // Remove punctuation except hyphens and slashes (for terms like "ci/cd", "full-stack")
  // Then split into words
  const words = normalized
    .replace(/[^\w\s/-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2)
    .filter((w) => !STOPWORDS.includes(w));

  // Filter for tech terms and meaningful words
  const techKeywords = words.filter((w) => TECH_TERMS.includes(w));

  // Combine phrases and tech terms
  const allKeywords = [...phrases, ...techKeywords];

  // Return unique keywords
  return [...new Set(allKeywords)];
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
