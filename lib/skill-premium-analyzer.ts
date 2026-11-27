// Skill Premium Analysis - Calculate salary premiums for specific skills

import type { SkillPremium } from '@/types';
import { extractKeywords } from './jd-parser';
import { hasWord } from './keyword-match';

/**
 * Calculate average salary for jobs with and without a specific skill
 */
function calculateSkillPremium(
  skill: string,
  jobs: Array<{ title: string; description?: string; midpoint: number }>
): SkillPremium | null {
  const skillLower = skill.toLowerCase();

  const withSkill: number[] = [];
  const withoutSkill: number[] = [];

  for (const job of jobs) {
    const text = `${job.title} ${job.description || ''}`.toLowerCase();

    if (hasWord(text, skillLower)) {
      withSkill.push(job.midpoint);
    } else {
      withoutSkill.push(job.midpoint);
    }
  }

  // Need at least 3 jobs in each category for meaningful comparison
  if (withSkill.length < 3 || withoutSkill.length < 3) {
    return null;
  }

  const avgWith =
    withSkill.reduce((a, b) => a + b, 0) / withSkill.length;
  const avgWithout =
    withoutSkill.reduce((a, b) => a + b, 0) / withoutSkill.length;

  const premiumPercent = ((avgWith - avgWithout) / avgWithout) * 100;

  // Only return if premium is meaningful (at least 5%)
  if (Math.abs(premiumPercent) < 5) {
    return null;
  }

  return {
    skill,
    premiumPercent: Math.round(premiumPercent * 10) / 10, // Round to 1 decimal
    avgSalaryWithSkill: Math.round(avgWith),
    avgSalaryWithoutSkill: Math.round(avgWithout),
    jobsWithSkill: withSkill.length,
    jobsWithoutSkill: withoutSkill.length,
  };
}

/**
 * Analyze skill premiums for all skills in the job description
 * Returns top 3 skills with highest premiums
 */
export function analyzeSkillPremiums(
  jobDescription: string,
  jobs: Array<{ title: string; description?: string; midpoint: number }>
): SkillPremium[] {
  if (!jobDescription || jobs.length < 10) {
    return []; // Need at least 10 jobs for meaningful analysis
  }

  // Extract skills from JD
  const skills = extractKeywords(jobDescription);

  if (skills.length === 0) {
    return [];
  }

  // Calculate premium for each skill
  const premiums: SkillPremium[] = [];

  for (const skill of skills) {
    const premium = calculateSkillPremium(skill, jobs);
    if (premium) {
      premiums.push(premium);
    }
  }

  // Sort by absolute premium percentage (descending) and take top 3
  premiums.sort(
    (a, b) => Math.abs(b.premiumPercent) - Math.abs(a.premiumPercent)
  );

  return premiums.slice(0, 3);
}
