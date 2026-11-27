import { test, expect } from 'vitest';
import {
  extractYearsOfExperience,
  detectSeniority,
  detectExperienceLevel,
  inferSeniorityFromYears,
} from '../lib/experience-detector.ts';
import { detectWorkMode, analyzeWorkModes } from '../lib/work-mode-detector.ts';
import { analyzeSkillPremiums } from '../lib/skill-premium-analyzer.ts';
import { extractKeywords, extractSkills, calculateRelevance } from '../lib/jd-parser.ts';
import { hasWord } from '../lib/keyword-match.ts';

// ---------- years of experience ----------

test('extractYearsOfExperience: ranges, open-ended and exact', () => {
  expect(extractYearsOfExperience('3-5 years')).toEqual({ min: 3, max: 5, confidence: 'High' });
  expect(extractYearsOfExperience('3 to 5 yrs experience')).toEqual({ min: 3, max: 5, confidence: 'High' });
  expect(extractYearsOfExperience('5+ years')).toEqual({ min: 5, max: null, confidence: 'Medium' });
  expect(extractYearsOfExperience('2 years of experience')).toEqual({ min: 2, max: 2, confidence: 'Medium' });
});

test('extractYearsOfExperience: range wins over other patterns, and no match is Low', () => {
  expect(extractYearsOfExperience('2+ years, ideally 3-5 years')).toMatchObject({ min: 3, max: 5 });
  expect(extractYearsOfExperience('great team, great perks')).toEqual({ min: null, max: null, confidence: 'Low' });
  expect(extractYearsOfExperience('')).toEqual({ min: null, max: null, confidence: 'Low' });
});

// ---------- seniority ----------

test('detectSeniority: common titles', () => {
  const level = (t: string) => detectSeniority(t).level;
  expect(level('Junior Designer')).toBe('Junior');
  expect(level('Graduate Software Engineer')).toBe('Junior');
  expect(level('Mid-Level Analyst')).toBe('Mid-Level');
  expect(level('Senior Product Manager')).toBe('Senior');
  expect(level('Staff Engineer')).toBe('Lead');
  expect(level('Principal Designer')).toBe('Principal');
  expect(level('Head of Design')).toBe('Principal');
  expect(level('Product Designer')).toBe('Unknown');
  expect(level('')).toBe('Unknown');
});

test('detectSeniority: case-insensitive, with abbreviations and variants', () => {
  const level = (t: string) => detectSeniority(t).level;
  expect(level('SENIOR DESIGNER')).toBe('Senior');
  expect(level('Sr. Engineer')).toBe('Senior');
  expect(level('Jr Developer')).toBe('Junior');
  expect(level('Entry-Level Analyst')).toBe('Junior');
  expect(level('Team Leader')).toBe('Lead');
  expect(level('Software Engineering Internship')).toBe('Junior');
});

test('detectSeniority: the most senior matching level wins', () => {
  expect(detectSeniority('Senior Lead Engineer').level).toBe('Lead');
  expect(detectSeniority('Associate Director').level).toBe('Principal');
});

test('detectSeniority: keywords inside other words do not count', () => {
  const level = (t: string) => detectSeniority(t).level;
  expect(level('Internal Communications Manager')).toBe('Unknown'); // not "intern"
  expect(level('International Sales Manager')).toBe('Unknown');
  expect(level('Leadership Development Coach')).toBe('Unknown'); // not "lead"
  expect(level('Staffing Coordinator')).toBe('Unknown'); // not "staff"
  expect(level('Disruption Analyst')).toBe('Unknown'); // not "sr"
  expect(level('Architecture Technician')).toBe('Unknown'); // not "architect"
});

test('detectExperienceLevel combines title seniority with years from the description', () => {
  expect(detectExperienceLevel('Senior Designer', 'We need 5+ years of experience')).toEqual({
    minYears: 5,
    maxYears: null,
    seniority: 'Senior',
    confidence: 'Medium', // the lower of seniority (High) and years (Medium)
  });
  expect(detectExperienceLevel('Product Designer')).toEqual({
    minYears: null,
    maxYears: null,
    seniority: 'Unknown',
    confidence: 'Low',
  });
});

test('inferSeniorityFromYears boundaries', () => {
  const at = inferSeniorityFromYears;
  expect([at(0), at(1), at(2), at(4), at(5), at(7), at(8), at(11), at(12), at(30)]).toEqual([
    'Junior', 'Junior', 'Mid-Level', 'Mid-Level', 'Senior', 'Senior', 'Lead', 'Lead', 'Principal', 'Principal',
  ]);
});

// ---------- work mode ----------

test('detectWorkMode: each mode, case-insensitive', () => {
  expect(detectWorkMode('Fully remote position').mode).toBe('Remote');
  expect(detectWorkMode('HYBRID working, 3 days in the office').mode).toBe('Hybrid');
  expect(detectWorkMode('This is an on-site role').mode).toBe('Onsite');
  expect(detectWorkMode('A great role at a great company').mode).toBe('Unknown');
  expect(detectWorkMode('')).toEqual({ mode: 'Unknown', confidence: 'Low' });
});

test('detectWorkMode: confidence reflects how many keywords matched', () => {
  expect(detectWorkMode('hybrid').confidence).toBe('Medium'); // one match
  expect(detectWorkMode('fully remote').confidence).toBe('High'); // "remote" + "fully remote"
});

test('detectWorkMode: the mode with the most evidence wins', () => {
  expect(detectWorkMode('hybrid role: 2 days remote, 3 days in office').mode).toBe('Hybrid');
});

test('detectWorkMode: keywords inside other words do not count', () => {
  expect(detectWorkMode('Remotely sensed imagery analyst').mode).toBe('Unknown');
});

test('analyzeWorkModes counts jobs by mode using title and description', () => {
  const counts = analyzeWorkModes([
    { title: 'Designer', description: 'fully remote' },
    { title: 'Designer', description: 'hybrid working' },
    { title: 'Remote Designer' },
    { title: 'Designer' },
  ]);
  expect(counts).toEqual({ Remote: 2, Hybrid: 1, Onsite: 0, Unknown: 1 });
});

// ---------- skill premiums ----------

const jobs = (withSkill: number, withoutSkill: number, salaryWith: number, salaryWithout: number, skill = 'python') => [
  ...Array.from({ length: withSkill }, () => ({ title: `${skill} developer`, midpoint: salaryWith })),
  ...Array.from({ length: withoutSkill }, () => ({ title: 'java developer', midpoint: salaryWithout })),
];

test('analyzeSkillPremiums: needs a description and at least 10 jobs', () => {
  expect(analyzeSkillPremiums('', jobs(5, 5, 100, 80))).toEqual([]);
  expect(analyzeSkillPremiums('python', jobs(4, 5, 100, 80))).toEqual([]);
});

test('analyzeSkillPremiums: computes the premium for a skill', () => {
  expect(extractKeywords('python')).toContain('python');
  const [p] = analyzeSkillPremiums('python', jobs(5, 5, 100000, 80000));
  expect(p).toEqual({
    skill: 'python',
    premiumPercent: 25,
    avgSalaryWithSkill: 100000,
    avgSalaryWithoutSkill: 80000,
    jobsWithSkill: 5,
    jobsWithoutSkill: 5,
  });
});

test('analyzeSkillPremiums: negative premiums are reported too', () => {
  expect(analyzeSkillPremiums('python', jobs(5, 5, 80000, 100000))[0].premiumPercent).toBe(-20);
});

test('analyzeSkillPremiums: ignores small groups and differences under 5%', () => {
  expect(analyzeSkillPremiums('python', jobs(2, 8, 100000, 80000))).toEqual([]); // < 3 with skill
  expect(analyzeSkillPremiums('python', jobs(8, 2, 100000, 80000))).toEqual([]); // < 3 without
  expect(analyzeSkillPremiums('python', jobs(5, 5, 102000, 100000))).toEqual([]); // 2% difference
});

test('analyzeSkillPremiums: returns the 3 largest by absolute premium', () => {
  const list = [
    ...Array.from({ length: 3 }, () => ({ title: 'python sql', midpoint: 130000 })),
    ...Array.from({ length: 3 }, () => ({ title: 'rust docker', midpoint: 90000 })),
    ...Array.from({ length: 4 }, () => ({ title: 'other', midpoint: 100000 })),
  ];
  const result = analyzeSkillPremiums('python sql rust docker', list);
  expect(result).toHaveLength(3);
  const sorted = [...result].sort((a, b) => Math.abs(b.premiumPercent) - Math.abs(a.premiumPercent));
  expect(result).toEqual(sorted);
});

// ---------- tightened heuristics ----------

test('skill premiums match whole words: java is not javascript', () => {
  const list = [
    ...Array.from({ length: 5 }, () => ({ title: 'javascript developer', midpoint: 100000 })),
    ...Array.from({ length: 5 }, () => ({ title: 'python developer', midpoint: 80000 })),
  ];
  expect(analyzeSkillPremiums('java', list)).toEqual([]);
});

test('hasWord handles punctuated keywords and word edges', () => {
  expect(hasWord('c++ engineer', 'c++')).toBe(true);
  expect(hasWord('node.js developer', 'node.js')).toBe(true);
  expect(hasWord('javascript developer', 'java')).toBe(false);
  expect(hasWord('java, python', 'java')).toBe(true);
});

test('work mode: "distributed" alone is not a remote signal', () => {
  expect(detectWorkMode('Distributed systems engineer').mode).toBe('Unknown');
  expect(detectWorkMode('Join our fully distributed team').mode).toBe('Remote');
});

test('work mode: negated keywords do not count', () => {
  expect(detectWorkMode('This is not a remote role').mode).toBe('Unknown');
  expect(detectWorkMode('No remote working available').mode).toBe('Unknown');
  expect(detectWorkMode('Non-remote position').mode).toBe('Unknown');
  expect(detectWorkMode('On-site only, no remote').mode).toBe('Onsite');
  expect(detectWorkMode('Remote working, no travel required').mode).toBe('Remote');
  expect(detectWorkMode('no hybrid option, fully remote').mode).toBe('Remote');
});

test('years of experience: company history is not a requirement', () => {
  const none = { min: null, max: null, confidence: 'Low' };
  expect(extractYearsOfExperience('We have been in business for 30 years')).toEqual(none);
  expect(extractYearsOfExperience('Serving customers for 25 years')).toEqual(none);
  expect(extractYearsOfExperience('Founded 20 years ago')).toEqual(none);
  expect(extractYearsOfExperience('Revenue grew 40% over the last 5 years')).toEqual(none);
});

test('years of experience: a requirement still wins over earlier company history', () => {
  expect(extractYearsOfExperience('Established for 30 years. You have 3-5 years of experience.')).toMatchObject({ min: 3, max: 5 });
  expect(extractYearsOfExperience('Minimum 3 years in a similar role')).toMatchObject({ min: 3, max: 3 });
  expect(extractYearsOfExperience('At least 5 years experience')).toMatchObject({ min: 5, max: 5 });
  expect(extractYearsOfExperience('Over 5 years of experience required')).toMatchObject({ min: 5 });
});

// ---------- remaining limits ----------

test('years of experience: company claims are skipped, requirements in other sentences are kept', () => {
  const none = { min: null, max: null, confidence: 'Low' };
  expect(extractYearsOfExperience('We have over 30 years of experience helping clients.')).toEqual(none);
  expect(extractYearsOfExperience("We've been serving customers with 15 years of expertise.")).toEqual(none);
  expect(extractYearsOfExperience('Over 8 years of experience in the industry (we are a 30 year old firm)')).toEqual(none);
  expect(extractYearsOfExperience('We have over 30 years of experience. You have 5+ years of experience.')).toMatchObject({ min: 5, max: null });
  expect(extractYearsOfExperience('We are looking for someone with 5 years experience')).toMatchObject({ min: 5 });
  expect(extractYearsOfExperience('We require 2-4 years in a similar role')).toMatchObject({ min: 2, max: 4 });
  expect(extractYearsOfExperience('Our team needs a designer with 3 years of experience')).toMatchObject({ min: 3 });
  expect(extractYearsOfExperience('Over 5 years of experience in design')).toMatchObject({ min: 5 }); // no company marker
});

test('work mode: negation covers "or" / "nor" lists but not unrelated clauses', () => {
  expect(detectWorkMode('No remote or hybrid options available').mode).toBe('Unknown');
  expect(detectWorkMode('Neither remote nor hybrid, on-site only').mode).toBe('Onsite');
  expect(detectWorkMode('No travel, fully remote').mode).toBe('Remote');
  expect(detectWorkMode('No relocation support. Remote or hybrid.').mode).toBe('Remote');
  expect(detectWorkMode('Not sure about the team size, but the role is hybrid').mode).toBe('Hybrid');
});

test('extractKeywords keeps punctuated tech terms and ignores the English word "go"', () => {
  expect(extractKeywords('C++ and C# with Node.js and Next.js')).toEqual(
    expect.arrayContaining(['c++', 'c#', 'node.js', 'next.js'])
  );
  expect(extractKeywords('Go-to-market strategy; go above and beyond')).not.toContain('go');
  expect(extractKeywords('Backend in golang')).toContain('golang');
  expect(extractKeywords('React, TypeScript and Python.').sort()).toEqual(['python', 'react', 'typescript']);
});

test('titles with punctuated tech terms now score as relevant', () => {
  expect(calculateRelevance('C++ Engineer', extractKeywords('We use C++'))).toBe(1);
  expect(calculateRelevance('Node.js Developer', extractKeywords('node.js and react'))).toBe(0.5);
});

test('skill premiums work for punctuated skills like c++', () => {
  const list = [
    ...Array.from({ length: 5 }, () => ({ title: 'c++ engineer', midpoint: 100000 })),
    ...Array.from({ length: 5 }, () => ({ title: 'python developer', midpoint: 80000 })),
  ];
  expect(analyzeSkillPremiums('c++', list)[0]?.premiumPercent).toBe(25);
});

test('extractKeywords matches whole words: javascript does not yield java', () => {
  expect(extractKeywords('javascript developer')).toContain('javascript');
  expect(extractKeywords('javascript developer')).not.toContain('java');
  expect(extractKeywords('Rust and trust')).toContain('rust');
  expect(extractKeywords('We trust our team')).not.toContain('rust');
});

// ---------- second pass of tightening ----------

test('years of experience: judged per clause, so a claim and a requirement can share a sentence', () => {
  expect(extractYearsOfExperience('We have 30 years of experience and you must have 5+ years')).toMatchObject({ min: 5, max: null });
  expect(extractYearsOfExperience('We help you grow, with 20 years of experience in the market')).toEqual({ min: null, max: null, confidence: 'Low' });
  expect(extractYearsOfExperience("You'll bring 4 years of experience, while we have 40 years in the market")).toMatchObject({ min: 4, max: 4 });
});

test('work mode: a mode stated as unavailable does not count', () => {
  expect(detectWorkMode("Remote working isn't offered").mode).toBe('Unknown');
  expect(detectWorkMode('Remote work is not available').mode).toBe('Unknown');
  expect(detectWorkMode('Remote is not an option, on-site only').mode).toBe('Onsite');
  expect(detectWorkMode('Remote working unavailable').mode).toBe('Unknown');
  expect(detectWorkMode("Hybrid role, remote work isn't possible").mode).toBe('Hybrid');
  expect(detectWorkMode('Remote, not hybrid').mode).toBe('Remote'); // "not" belongs to hybrid
});

test('skill premiums ignore work modes, seniority, role words and year counts', () => {
  const list = [
    ...Array.from({ length: 5 }, () => ({ title: 'senior python developer hybrid 5+ years', midpoint: 100000 })),
    ...Array.from({ length: 5 }, () => ({ title: 'analyst', midpoint: 80000 })),
  ];
  const skills = analyzeSkillPremiums('python hybrid senior developer 5+ years', list).map((p) => p.skill);
  expect(skills).toEqual(['python']);
});

// ---------- third pass ----------

test('years of experience: more company wording, and recruiter phrasing as requirements', () => {
  const none = { min: null, max: null, confidence: 'Low' };
  expect(extractYearsOfExperience('Backed by 20 years of experience, our clients trust us')).toEqual(none);
  expect(extractYearsOfExperience('Trusted by banks for 20 years of excellence')).toEqual(none);
  expect(extractYearsOfExperience('Our client, a bank, wants a developer with 5 years of experience')).toMatchObject({ min: 5 });
  expect(extractYearsOfExperience('Our ideal candidate has 4 years of experience')).toMatchObject({ min: 4 });
  expect(extractYearsOfExperience('5 years of experience is essential')).toMatchObject({ min: 5 });
});

test('work mode: refusals and "no longer" do not count', () => {
  expect(detectWorkMode("We don't allow remote working").mode).toBe('Unknown');
  expect(detectWorkMode('We do not offer remote work, on-site only').mode).toBe('Onsite');
  expect(detectWorkMode('Unable to offer hybrid working').mode).toBe('Unknown');
  expect(detectWorkMode('This position is no longer remote').mode).toBe('Unknown');
  expect(detectWorkMode('We offer remote working').mode).toBe('Remote');
  expect(detectWorkMode('We allow hybrid working').mode).toBe('Hybrid');
});

test('extractSkills returns only skills, not roles, work modes or year counts', () => {
  const skills = extractSkills('Senior Python developer, hybrid, 5+ years, React Native, leadership');
  expect(skills).toEqual(expect.arrayContaining(['python', 'react native']));
  for (const notSkill of ['senior', 'developer', 'hybrid', '5+ years', 'leadership']) {
    expect(skills).not.toContain(notSkill);
  }
  expect(extractSkills('')).toEqual([]);
});

test('years of experience: each company marker works on its own', () => {
  const none = { min: null, max: null, confidence: 'Low' };
  expect(extractYearsOfExperience('Backed by 20 years of experience in the market')).toEqual(none); // "backed by" only
  expect(extractYearsOfExperience('Our designers average 10 years of experience')).toEqual(none); // "our" only
});

test('work mode: negations written without an apostrophe still count', () => {
  expect(detectWorkMode('Remote working isnt offered').mode).toBe('Unknown');
  expect(detectWorkMode('We dont allow remote working').mode).toBe('Unknown');
  expect(detectWorkMode('We cant offer hybrid').mode).toBe('Unknown');
});

// ---------- fourth pass ----------

test('years of experience: marketing phrases around the number are not requirements', () => {
  const none = { min: null, max: null, confidence: 'Low' };
  expect(extractYearsOfExperience('Leading provider of software with 20 years in the market')).toEqual(none);
  expect(extractYearsOfExperience('Market leader, 15 years of success')).toEqual(none);
  expect(extractYearsOfExperience('20 years of excellence')).toEqual(none);
  expect(extractYearsOfExperience('An award-winning agency, 12 years and counting')).toEqual(none);
  // requirements with similar wording stay
  expect(extractYearsOfExperience('You need 5 years in the industry')).toMatchObject({ min: 5 });
  expect(extractYearsOfExperience('3 years of experience in market research')).toMatchObject({ min: 3 });
});

test('work mode: "off the table", "out of the question" and "not applicable" negate the mode', () => {
  expect(detectWorkMode('Remote is off the table').mode).toBe('Unknown');
  expect(detectWorkMode('Remote working is out of the question').mode).toBe('Unknown');
  expect(detectWorkMode('Remote working not applicable').mode).toBe('Unknown');
  expect(detectWorkMode('Hybrid role, remote is off the table').mode).toBe('Hybrid');
});

test('years of experience: each marketing marker works on its own', () => {
  const none = { min: null, max: null, confidence: 'Low' };
  expect(extractYearsOfExperience('A market leader with 15 years of operations')).toEqual(none);
  expect(extractYearsOfExperience('Leading provider with 15 years of operations')).toEqual(none);
  expect(extractYearsOfExperience('Award-winning studio with 15 years of operations')).toEqual(none);
  expect(extractYearsOfExperience('12 years and counting')).toEqual(none);
  expect(extractYearsOfExperience('Strong brand, 20 years in the market.')).toEqual(none);
  expect(extractYearsOfExperience('You need 4 years in the market research field')).toMatchObject({ min: 4 });
});
