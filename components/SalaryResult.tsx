'use client';

import type React from 'react';
import type { PaycheckResponse, Verdict } from '@/types';
import { formatGBP } from '@/lib/salary';

interface SalaryResultProps {
  result: PaycheckResponse;
  salary: number;
  onReset: () => void;
}

const verdictConfig: Record<
  Verdict,
  {
    iconPath: string;
    cardAccent: string;
    accentBar: string;
    iconBg: string;
    iconColor: string;
  }
> = {
  'Below Market': {
    iconPath:
      'M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z',
    cardAccent: 'border-red-400/40',
    accentBar: 'bg-red-400/40',
    iconBg: 'bg-red-100 dark:bg-red-900/30',
    iconColor: 'text-red-500 dark:text-red-400',
  },
  'Market-Aligned': {
    iconPath: 'M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
    cardAccent: 'border-primary/40',
    accentBar: 'bg-primary/30',
    iconBg: 'bg-primary/20',
    iconColor: 'text-primary',
  },
  'Above Market': {
    iconPath:
      'M15 11.25 12 8.25m0 0-3 3m3-3V15.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
    cardAccent: 'border-primary/40',
    accentBar: 'bg-primary/30',
    iconBg: 'bg-blue-100 dark:bg-blue-900/30',
    iconColor: 'text-blue-500 dark:text-blue-400',
  },
};

export default function SalaryResult({ result, salary, onReset }: SalaryResultProps) {
  const { verdict, p25, p75, explanation, contextualInsight } = result;
  const config = verdictConfig[verdict];

  // ── Bar geometry ─────────────────────────────────────────────────────────
  // Three distinct states based on verdict:
  //   Below market  → grey LEFT / green RIGHT  (offer sits in grey, not at extreme edge)
  //   At market     → full green bar           (offer within green)
  //   Above market  → green LEFT / grey RIGHT  (inversed: offer sits in grey past the zone)
  const median = Math.round((p25 + p75) / 2);
  const iqr    = p75 - p25;

  // The market zone (p25→p75) always fills 65% of the bar.
  // The out-of-market grey zone gets the remaining 35% on whichever side it belongs.
  const MARKET_WIDTH = 65; // % of bar reserved for p25–p75 (green)
  const OUTER_WIDTH  = 35; // % of bar reserved for outside-market zone

  let barOfferPct: number;
  let barIsFullGreen: boolean;
  let barGreenStyle: React.CSSProperties;
  let barGreenClass: string;
  let barP25LabelPct: number;
  let barMedianLabelPct: number;
  let barP75LabelPct: number;

  if (salary < p25) {
    // Grey LEFT (0–35%), green RIGHT (35–100%)
    // Offer placed proportionally in grey zone (0→p25 maps to 0→35%)
    barOfferPct       = Math.max(5, (salary / p25) * OUTER_WIDTH);
    barIsFullGreen    = false;
    barGreenStyle     = { left: `${OUTER_WIDTH}%`, right: '0' };
    barGreenClass     = 'rounded-r-full border-l-2 border-primary/50';
    barP25LabelPct    = OUTER_WIDTH;
    barMedianLabelPct = OUTER_WIDTH + MARKET_WIDTH / 2; // midpoint of green zone
    barP75LabelPct    = 96;
  } else if (salary <= p75) {
    // Entire bar is green; offer placed within
    barOfferPct       = Math.max(5, Math.min(95, ((salary - p25) / iqr) * 100));
    barIsFullGreen    = true;
    barGreenStyle     = {};
    barGreenClass     = '';
    barP25LabelPct    = 4;
    barMedianLabelPct = 50;
    barP75LabelPct    = 96;
  } else {
    // INVERSED — green LEFT (0–65%), grey RIGHT (65–100%)
    // Offer placed proportionally in grey zone: p75 + 1.5×IQR maps to the full 35% width
    const beyondFrac = Math.min(1, (salary - p75) / (1.5 * iqr));
    barOfferPct       = Math.min(93, MARKET_WIDTH + beyondFrac * OUTER_WIDTH);
    barIsFullGreen    = false;
    barGreenStyle     = { left: '0', width: `${MARKET_WIDTH}%` };
    barGreenClass     = 'rounded-l-full border-r-2 border-primary/50';
    barP25LabelPct    = 3;
    barMedianLabelPct = MARKET_WIDTH / 2; // midpoint of green zone
    barP75LabelPct    = MARKET_WIDTH;
  }

  return (
    <div className="space-y-6">
      {/* Verdict card */}
      <div
        className={`bg-white dark:bg-slate-900 rounded-xl shadow-xl shadow-primary/5 overflow-hidden border ${config.cardAccent}`}
      >
        <div className={`h-1 ${config.accentBar}`} />
        <div className="p-8 md:p-12 text-center">
          <div className={`inline-flex items-center justify-center w-20 h-20 ${config.iconBg} ${config.iconColor} rounded-full mb-6`}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="size-10"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d={config.iconPath} />
            </svg>
          </div>
          <h2 className="text-4xl md:text-5xl font-extrabold mb-4 text-slate-900 dark:text-white">
            {verdict}
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-300 max-w-xl mx-auto leading-relaxed">
            {explanation}
          </p>
        </div>
      </div>

      {/* Market comparison bar */}
      <div className="bg-white dark:bg-slate-900 p-8 rounded-xl border border-slate-200 dark:border-slate-800">
        <h3 className="text-base font-bold mb-6 flex items-center gap-2 text-slate-900 dark:text-white">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="size-5 text-primary">
            <path d="M18.375 2.25c-1.035 0-1.875.84-1.875 1.875v15.75c0 1.035.84 1.875 1.875 1.875h.75c1.035 0 1.875-.84 1.875-1.875V4.125c0-1.036-.84-1.875-1.875-1.875h-.75ZM9.75 8.625c0-1.036.84-1.875 1.875-1.875h.75c1.036 0 1.875.84 1.875 1.875v11.25c0 1.035-.84 1.875-1.875 1.875h-.75a1.875 1.875 0 0 1-1.875-1.875V8.625ZM3 13.125c0-1.036.84-1.875 1.875-1.875h.75c1.036 0 1.875.84 1.875 1.875v6.75c0 1.035-.84 1.875-1.875 1.875h-.75A1.875 1.875 0 0 1 3 19.875v-6.75Z" />
          </svg>
          Market Comparison
        </h3>

        <div className="relative pt-10 pb-8">
          {/* Bar track */}
          <div
            className={`h-4 w-full rounded-full relative ${
              barIsFullGreen
                ? 'bg-primary/20 border border-primary/40'
                : 'bg-slate-100 dark:bg-slate-800'
            }`}
          >
            {/* Green zone overlay (not rendered for full-green bar) */}
            {!barIsFullGreen && (
              <div
                className={`absolute inset-y-0 bg-primary/30 ${barGreenClass}`}
                style={barGreenStyle}
              />
            )}

            {/* Offer marker */}
            <div
              className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 z-10"
              style={{ left: `${barOfferPct}%` }}
            >
              <div className="w-0.5 h-8 bg-primary shadow-[0_0_12px_rgba(19,236,91,0.6)]" />
              <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-900 dark:bg-slate-700 text-white text-xs py-1 px-2 rounded-md whitespace-nowrap font-semibold">
                Your Offer: {formatGBP(salary)}
              </div>
            </div>
          </div>

          {/* Labels */}
          <div className="relative mt-5 h-9 text-xs">
            <div className="absolute -translate-x-1/2 text-center" style={{ left: `${barP25LabelPct}%` }}>
              <p className="font-bold text-slate-600 dark:text-slate-300">{formatGBP(p25)}</p>
              <p className="font-normal text-slate-400">25th (entry)</p>
            </div>
            <div className="absolute -translate-x-1/2 text-center" style={{ left: `${barMedianLabelPct}%` }}>
              <p className="font-bold text-slate-600 dark:text-slate-300">{formatGBP(median)}</p>
              <p className="font-normal text-slate-400">50th (median)</p>
            </div>
            <div className="absolute -translate-x-1/2 text-center" style={{ left: `${barP75LabelPct}%` }}>
              <p className="font-bold text-slate-600 dark:text-slate-300">{formatGBP(p75)}</p>
              <p className="font-normal text-slate-400">75th (top)</p>
            </div>
          </div>
        </div>

        {/* Apprenticeship note */}
        <p className="mt-3 text-xs text-slate-400 dark:text-slate-500 italic">
          Entry-level figures are inclusive of Apprenticeship roles.
        </p>

        {/* Contextual Insight */}
        <div className="mt-4 pt-5 border-t border-slate-100 dark:border-slate-800">
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            <span className="font-bold text-slate-800 dark:text-slate-200">Contextual Insight: </span>
            {contextualInsight}
          </p>
        </div>
      </div>

      {/* NEW: Confidence Level Display */}
      {result.confidence && (
        <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800">
          <h3 className="text-sm font-bold mb-3 flex items-center gap-2 text-slate-900 dark:text-white">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="size-5 text-primary"
            >
              <path
                fillRule="evenodd"
                d="M2.25 13.5a8.25 8.25 0 018.25-8.25.75.75 0 01.75.75v6.75H18a.75.75 0 01.75.75 8.25 8.25 0 01-16.5 0z"
                clipRule="evenodd"
              />
              <path
                fillRule="evenodd"
                d="M12.75 3a.75.75 0 01.75-.75 8.25 8.25 0 018.25 8.25.75.75 0 01-.75.75h-7.5a.75.75 0 01-.75-.75V3z"
                clipRule="evenodd"
              />
            </svg>
            Data Confidence
          </h3>
          <div className="text-sm text-slate-600 dark:text-slate-400">
            <p>
              Based on{' '}
              <span className="font-bold text-slate-900 dark:text-white">
                {result.confidence.totalJobs} matching jobs
              </span>{' '}
              ({result.confidence.adzunaJobs} from Adzuna,{' '}
              {result.confidence.reedJobs} from Reed)
              {result.confidence.relevanceScore > 0 && (
                <span className="ml-1">
                  with{' '}
                  {Math.round(result.confidence.relevanceScore * 100)}% average
                  relevance
                </span>
              )}
            </p>
          </div>
        </div>
      )}

      {/* NEW: Experience Level Breakdown */}
      {result.experienceAnalysis &&
        result.experienceAnalysis.breakdown.length > 0 && (
          <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800">
            <h3 className="text-sm font-bold mb-4 flex items-center gap-2 text-slate-900 dark:text-white">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="size-5 text-primary"
              >
                <path d="M11.7 2.805a.75.75 0 01.6 0A60.65 60.65 0 0122.83 8.72a.75.75 0 01-.231 1.337 49.949 49.949 0 00-9.902 3.912l-.003.002-.34.18a.75.75 0 01-.707 0A50.009 50.009 0 007.5 12.174v-.224c0-.131.067-.248.172-.311a54.614 54.614 0 014.653-2.52.75.75 0 00-.65-1.352 56.129 56.129 0 00-4.78 2.589 1.858 1.858 0 00-.859 1.228 49.803 49.803 0 00-4.634-1.527.75.75 0 01-.231-1.337A60.653 60.653 0 0111.7 2.805z" />
                <path d="M13.06 15.473a48.45 48.45 0 017.666-3.282c.134 1.414.22 2.843.255 4.285a.75.75 0 01-.46.71 47.878 47.878 0 00-8.105 4.342.75.75 0 01-.832 0 47.877 47.877 0 00-8.104-4.342.75.75 0 01-.461-.71c.035-1.442.121-2.87.255-4.286A48.4 48.4 0 016 15.473v.338c0 .378.137.72.388.958a49.47 49.47 0 015.513 5.05.75.75 0 001.198 0 49.506 49.506 0 015.513-5.05c.25-.237.388-.58.388-.958v-.338z" />
              </svg>
              Experience Level Breakdown
            </h3>

            {result.experienceAnalysis.detected &&
              result.experienceAnalysis.detected.seniority !== 'Unknown' && (
                <div className="mb-4 p-3 bg-primary/10 dark:bg-primary/20 rounded-lg">
                  <p className="text-sm text-slate-700 dark:text-slate-300">
                    <span className="font-bold">Your role:</span> Detected as{' '}
                    <span className="font-bold text-primary">
                      {result.experienceAnalysis.detected.seniority}
                    </span>
                    {result.experienceAnalysis.detected.minYears && (
                      <span>
                        {' '}
                        ({result.experienceAnalysis.detected.minYears}
                        {result.experienceAnalysis.detected.maxYears &&
                        result.experienceAnalysis.detected.maxYears !==
                          result.experienceAnalysis.detected.minYears
                          ? `-${result.experienceAnalysis.detected.maxYears}`
                          : '+'}
                        {' '}
                        years)
                      </span>
                    )}
                  </p>
                </div>
              )}

            <div className="space-y-2">
              {result.experienceAnalysis.breakdown.map((item) => (
                <div
                  key={item.seniority}
                  className="flex items-center justify-between text-sm"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      {item.seniority}
                    </span>
                    <span className="text-xs text-slate-400">
                      ({item.count} jobs)
                    </span>
                  </div>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {formatGBP(item.avgSalary)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

      {/* NEW: Skill Premiums */}
      {result.skillPremiums && result.skillPremiums.length > 0 && (
        <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800">
          <h3 className="text-sm font-bold mb-4 flex items-center gap-2 text-slate-900 dark:text-white">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="size-5 text-primary"
            >
              <path
                fillRule="evenodd"
                d="M9 4.5a.75.75 0 01.721.544l.813 2.846a3.75 3.75 0 002.576 2.576l2.846.813a.75.75 0 010 1.442l-2.846.813a3.75 3.75 0 00-2.576 2.576l-.813 2.846a.75.75 0 01-1.442 0l-.813-2.846a3.75 3.75 0 00-2.576-2.576l-2.846-.813a.75.75 0 010-1.442l2.846-.813A3.75 3.75 0 007.466 7.89l.813-2.846A.75.75 0 019 4.5zM18 1.5a.75.75 0 01.728.568l.258 1.036c.236.94.97 1.674 1.91 1.91l1.036.258a.75.75 0 010 1.456l-1.036.258c-.94.236-1.674.97-1.91 1.91l-.258 1.036a.75.75 0 01-1.456 0l-.258-1.036a2.625 2.625 0 00-1.91-1.91l-1.036-.258a.75.75 0 010-1.456l1.036-.258a2.625 2.625 0 001.91-1.91l.258-1.036A.75.75 0 0118 1.5zM16.5 15a.75.75 0 01.712.513l.394 1.183c.15.447.5.799.948.948l1.183.395a.75.75 0 010 1.422l-1.183.395c-.447.15-.799.5-.948.948l-.395 1.183a.75.75 0 01-1.422 0l-.395-1.183a1.5 1.5 0 00-.948-.948l-1.183-.395a.75.75 0 010-1.422l1.183-.395c.447-.15.799-.5.948-.948l.395-1.183A.75.75 0 0116.5 15z"
                clipRule="evenodd"
              />
            </svg>
            Skill Premiums Detected
          </h3>

          <div className="space-y-3">
            {result.skillPremiums.map((skill) => (
              <div
                key={skill.skill}
                className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-slate-900 dark:text-white uppercase text-xs tracking-wider">
                    {skill.skill}
                  </span>
                  <span
                    className={`font-bold text-sm ${
                      skill.premiumPercent > 0
                        ? 'text-green-600 dark:text-green-400'
                        : 'text-red-600 dark:text-red-400'
                    }`}
                  >
                    {skill.premiumPercent > 0 ? '+' : ''}
                    {skill.premiumPercent}%
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Roles requiring{' '}
                  <span className="font-semibold">{skill.skill}</span> average{' '}
                  <span className="font-semibold">
                    {formatGBP(skill.avgSalaryWithSkill)}
                  </span>{' '}
                  vs{' '}
                  <span className="font-semibold">
                    {formatGBP(skill.avgSalaryWithoutSkill)}
                  </span>{' '}
                  without ({skill.jobsWithSkill} vs {skill.jobsWithoutSkill}{' '}
                  jobs)
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* NEW: Work Mode Comparison */}
      {result.workModeAnalysis && result.workModeAnalysis.breakdown.length > 0 && (
        <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800">
          <h3 className="text-sm font-bold mb-4 flex items-center gap-2 text-slate-900 dark:text-white">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="size-5 text-primary"
            >
              <path
                fillRule="evenodd"
                d="M3 2.25a.75.75 0 000 1.5v16.5h-.75a.75.75 0 000 1.5H15v-18a.75.75 0 000-1.5H3zM6.75 19.5v-2.25a.75.75 0 01.75-.75h3a.75.75 0 01.75.75v2.25a.75.75 0 01-.75.75h-3a.75.75 0 01-.75-.75zM6 6.75A.75.75 0 016.75 6h.75a.75.75 0 01.75.75v.75a.75.75 0 01-.75.75h-.75A.75.75 0 016 7.5v-.75zm.75 2.25h.75a.75.75 0 01.75.75V10.5a.75.75 0 01-.75.75h-.75a.75.75 0 01-.75-.75v-.75a.75.75 0 01.75-.75zM6 12.75a.75.75 0 01.75-.75h.75a.75.75 0 01.75.75v.75a.75.75 0 01-.75.75h-.75a.75.75 0 01-.75-.75v-.75zm.75 2.25h.75a.75.75 0 01.75.75v.75a.75.75 0 01-.75.75h-.75a.75.75 0 01-.75-.75v-.75a.75.75 0 01.75-.75zm3-12.75h.75a.75.75 0 01.75.75v.75a.75.75 0 01-.75.75h-.75A.75.75 0 019 3.75v-.75a.75.75 0 01.75-.75zm0 3.75h.75a.75.75 0 01.75.75v.75a.75.75 0 01-.75.75h-.75a.75.75 0 01-.75-.75v-.75a.75.75 0 01.75-.75zM9 9.75A.75.75 0 019.75 9h.75a.75.75 0 01.75.75v.75a.75.75 0 01-.75.75h-.75A.75.75 0 019 10.5v-.75zm.75 2.25h.75a.75.75 0 01.75.75v.75a.75.75 0 01-.75.75h-.75a.75.75 0 01-.75-.75v-.75a.75.75 0 01.75-.75z"
                clipRule="evenodd"
              />
              <path d="M18 1.5a1.5 1.5 0 00-1.5 1.5v9a1.5 1.5 0 001.5 1.5h3a1.5 1.5 0 001.5-1.5V3a1.5 1.5 0 00-1.5-1.5h-3zM19.5 10.5a.75.75 0 100-1.5.75.75 0 000 1.5z" />
              <path d="M17.25 15.75a.75.75 0 000 1.5H21a.75.75 0 000-1.5h-3.75z" />
              <path d="M17.25 18.75a.75.75 0 000 1.5H21a.75.75 0 000-1.5h-3.75z" />
            </svg>
            Work Mode Comparison
          </h3>

          {result.workModeAnalysis.detected && (
            <div className="mb-4 p-3 bg-primary/10 dark:bg-primary/20 rounded-lg">
              <p className="text-sm text-slate-700 dark:text-slate-300">
                <span className="font-bold">Your role:</span> Detected as{' '}
                <span className="font-bold text-primary">
                  {result.workModeAnalysis.detected}
                </span>
              </p>
            </div>
          )}

          <div className="space-y-3">
            {result.workModeAnalysis.breakdown.map((mode) => (
              <div
                key={mode.mode}
                className="flex items-center justify-between text-sm"
              >
                <div className="flex items-center gap-2">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    {mode.mode}
                  </span>
                  <span className="text-xs text-slate-400">
                    ({mode.count} jobs)
                  </span>
                </div>
                {mode.p25 && mode.p75 && (
                  <span className="font-bold text-slate-900 dark:text-white">
                    {formatGBP(mode.p25)} – {formatGBP(mode.p75)}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* NEW: Total Compensation */}
      {result.totalCompensation && (
        <div className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-primary/5 to-transparent dark:from-primary/20 dark:via-primary/10 dark:to-transparent p-6 rounded-xl border border-primary/30 dark:border-primary/40">
          <h3 className="text-sm font-bold mb-4 flex items-center gap-2 text-slate-900 dark:text-white">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="size-5 text-primary"
            >
              <path d="M10.464 8.746c.227-.18.497-.311.786-.394v2.795a2.252 2.252 0 01-.786-.393c-.394-.313-.546-.681-.546-1.004 0-.323.152-.691.546-1.004zM12.75 15.662v-2.824c.347.085.664.228.921.421.427.32.579.686.579.991 0 .305-.152.671-.579.991a2.534 2.534 0 01-.921.42z" />
              <path
                fillRule="evenodd"
                d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zM12.75 6a.75.75 0 00-1.5 0v.816a3.836 3.836 0 00-1.72.756c-.712.566-1.112 1.35-1.112 2.178 0 .829.4 1.612 1.113 2.178.502.4 1.102.647 1.719.756v2.978a2.536 2.536 0 01-.921-.421l-.879-.66a.75.75 0 00-.9 1.2l.879.66c.533.4 1.169.645 1.821.75V18a.75.75 0 001.5 0v-.81a4.124 4.124 0 001.821-.749c.745-.559 1.179-1.344 1.179-2.191 0-.847-.434-1.632-1.179-2.191a4.122 4.122 0 00-1.821-.75V8.354c.29.082.559.213.786.393l.415.33a.75.75 0 00.933-1.175l-.415-.33a3.836 3.836 0 00-1.719-.755V6z"
                clipRule="evenodd"
              />
            </svg>
            Total Compensation Package
          </h3>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="text-left">
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
                Base Salary
              </p>
              <p className="text-lg font-bold text-slate-900 dark:text-white">
                {formatGBP(result.totalCompensation.baseSalary)}
              </p>
            </div>
            {result.totalCompensation.equity > 0 && (
              <div className="text-left">
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
                  Equity
                </p>
                <p className="text-lg font-bold text-slate-900 dark:text-white">
                  {formatGBP(result.totalCompensation.equity)}
                </p>
              </div>
            )}
            {result.totalCompensation.bonus > 0 && (
              <div className="text-left">
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
                  Bonus
                </p>
                <p className="text-lg font-bold text-slate-900 dark:text-white">
                  {formatGBP(result.totalCompensation.bonus)}
                </p>
              </div>
            )}
            {result.totalCompensation.benefits > 0 && (
              <div className="text-left">
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
                  Benefits
                </p>
                <p className="text-lg font-bold text-slate-900 dark:text-white">
                  {formatGBP(result.totalCompensation.benefits)}
                </p>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-primary/20 dark:border-primary/30">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
                Total Package Value
              </p>
              <p className="text-3xl font-extrabold text-primary">
                {formatGBP(result.totalCompensation.total)}
              </p>
            </div>
            <div className="flex items-center justify-between text-sm">
              <p className="text-slate-600 dark:text-slate-400">
                Package Verdict:{' '}
                <span
                  className={`font-bold ${
                    result.totalCompensation.verdict === 'Above Market'
                      ? 'text-blue-600 dark:text-blue-400'
                      : result.totalCompensation.verdict === 'Below Market'
                      ? 'text-red-600 dark:text-red-400'
                      : 'text-primary'
                  }`}
                >
                  {result.totalCompensation.verdict}
                </span>
              </p>
              <p className="text-slate-600 dark:text-slate-400">
                <span className="font-bold text-slate-900 dark:text-white">
                  {result.totalCompensation.percentile}th
                </span>{' '}
                percentile
              </p>
            </div>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 italic">
              Your total package is compared against base salary benchmarks for
              this role. Market median:{' '}
              {formatGBP(result.totalCompensation.baseMedian)}
            </p>
          </div>
        </div>
      )}

      {/* Cross-link CTA */}
      <a
        href="https://cityjob.solvexng.com/"
        target="_blank"
        rel="noopener noreferrer"
        className="group flex items-center justify-between gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-primary/50 dark:hover:border-primary/50 rounded-xl px-6 py-5 transition-all shadow-sm hover:shadow-md hover:shadow-primary/5"
      >
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-primary mb-1">Want to go further?</p>
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            Check if this job is in demand in your city
          </p>
        </div>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          className="size-5 text-primary shrink-0 group-hover:translate-x-1 transition-transform"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
        </svg>
      </a>

      {/* Actions */}
      <div className="flex flex-col md:flex-row gap-4 justify-center">
        <button
          onClick={onReset}
          className="w-full md:w-auto px-8 py-4 bg-primary text-slate-900 font-bold rounded-lg hover:brightness-95 transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="size-5">
            <path fillRule="evenodd" d="M4.755 10.059a7.5 7.5 0 0 1 12.548-3.364l1.903 1.903h-3.183a.75.75 0 1 0 0 1.5h4.992a.75.75 0 0 0 .75-.75V4.356a.75.75 0 0 0-1.5 0v3.18l-1.9-1.9A9 9 0 0 0 3.306 9.67a.75.75 0 1 0 1.45.388Zm15.408 3.352a.75.75 0 0 0-.919.53 7.5 7.5 0 0 1-12.548 3.364l-1.902-1.903h3.183a.75.75 0 0 0 0-1.5H2.984a.75.75 0 0 0-.75.75v4.992a.75.75 0 0 0 1.5 0v-3.18l1.9 1.9a9 9 0 0 0 15.059-4.035.75.75 0 0 0-.53-.918Z" clipRule="evenodd" />
          </svg>
          Check Another Salary
        </button>
      </div>

      {/* Disclaimer */}
      <p className="text-center text-xs text-slate-400 leading-relaxed max-w-lg mx-auto">
        Salary data is sourced from live UK job listings on Adzuna and Reed. Results are for informational purposes only.
      </p>
    </div>
  );
}
