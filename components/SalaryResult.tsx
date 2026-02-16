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
