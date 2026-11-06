import Link from 'next/link';
import type { Metadata } from 'next';
import MethodologyToc from '@/components/MethodologyToc';

export const metadata: Metadata = {
  title: 'Methodology | PayCheck',
  description:
    "Transparency is at the heart of PayCheck. Learn exactly how we calculate salary benchmarks and where our data comes from.",
};

export default function MethodologyPage() {
  return (
    <>
      {/* Hero Header */}
      <header className="py-16 md:py-20 border-b border-primary/5">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col items-center text-center">
            <div className="flex items-center gap-2 text-primary text-xs font-bold uppercase tracking-widest mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="size-4">
                <path fillRule="evenodd" d="M16.403 12.652a3 3 0 0 0 0-5.304 3 3 0 0 0-3.75-3.751 3 3 0 0 0-5.305 0 3 3 0 0 0-3.751 3.75 3 3 0 0 0 0 5.305 3 3 0 0 0 3.75 3.751 3 3 0 0 0 5.305 0 3 3 0 0 0 3.751-3.75Zm-2.546-4.46a.75.75 0 0 0-1.214-.883l-3.483 4.79-1.88-1.88a.75.75 0 1 0-1.06 1.061l2.5 2.5a.75.75 0 0 0 1.137-.089l4-5.5Z" clipRule="evenodd" />
              </svg>
              <span>Transparency Report</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white mb-6 tracking-tight">
              Our Data Methodology
            </h1>
            <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
              Transparency is at the heart of PayCheck. We believe you deserve to know exactly
              how we calculate salary benchmarks and where our information comes from.
            </p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="flex flex-col lg:flex-row gap-12">
          {/* Sidebar ToC (desktop only) — scroll-tracking */}
          <aside className="hidden lg:block w-56 shrink-0">
            <MethodologyToc />
          </aside>

          {/* Content Area */}
          <article className="flex-1 max-w-2xl space-y-16">
            {/* Section 1: Data Sourcing */}
            <section id="sourcing">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="size-5">
                    <path d="M21 6.375c0 2.692-4.03 4.875-9 4.875S3 9.067 3 6.375 7.03 1.5 12 1.5s9 2.183 9 4.875Z" />
                    <path d="M12 12.75c2.685 0 5.19-.586 7.078-1.609a8.283 8.283 0 0 0 1.897-1.384c.016.121.025.244.025.368C21 12.817 16.97 15 12 15s-9-2.183-9-4.875c0-.124.009-.247.025-.368a8.285 8.285 0 0 0 1.897 1.384C6.809 12.164 9.315 12.75 12 12.75Z" />
                    <path d="M12 16.5c2.685 0 5.19-.586 7.078-1.609a8.282 8.282 0 0 0 1.897-1.384c.016.121.025.244.025.368 0 2.692-4.03 4.875-9 4.875s-9-2.183-9-4.875c0-.124.009-.247.025-.368a8.284 8.284 0 0 0 1.897 1.384C6.809 15.914 9.315 16.5 12 16.5Z" />
                    <path d="M12 20.25c2.685 0 5.19-.586 7.078-1.609a8.282 8.282 0 0 0 1.897-1.384c.016.121.025.244.025.368 0 2.692-4.03 4.875-9 4.875s-9-2.183-9-4.875c0-.124.009-.247.025-.368a8.284 8.284 0 0 0 1.897 1.384C6.809 19.664 9.315 20.25 12 20.25Z" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                  Where does our data come from?
                </h2>
              </div>
              <div className="space-y-4 text-slate-600 dark:text-slate-400 leading-relaxed">
                <p>
                  PayCheck aggregates salary data from live job listings in the UK, Canada and the US. Adzuna covers all three countries; Reed covers the UK only.
                  Unlike tools that rely on self-reported surveys, every data point originates from a live
                  active job listing — reflecting what employers are actually offering right now.
                </p>
                <ul className="space-y-4 pt-2">
                  {[
                    {
                      title: 'Adzuna',
                      desc: 'We query the Adzuna Jobs API for active listings in your chosen country (UK, Canada or US) matching your job role and city. Each listing provides a minimum and maximum advertised salary.',
                    },
                    {
                      title: 'Reed',
                      desc: "UK only: we query Reed's job search API in parallel, fetching up to 100 listings per search. Reed requires both a minimum and maximum salary to be present for a listing to be included.",
                    },
                    {
                      title: 'Minimum sample size',
                      desc: 'We require at least 5 valid listings per source to compute a range. If fewer than 5 listings are found, that source returns no data and the other source is used alone.',
                    },
                    {
                      title: 'No self-reported data',
                      desc: 'We do not use anonymous user submissions, surveys, or glassdoor-style crowdsourcing. Every data point is from a verifiable job posting.',
                    },
                  ].map(({ title, desc }) => (
                    <li key={title} className="flex gap-4">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="size-5 text-primary shrink-0 mt-0.5">
                        <path fillRule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm3.857-9.809a.75.75 0 0 0-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 1 0-1.06 1.061l2.5 2.5a.75.75 0 0 0 1.137-.089l4-5.5Z" clipRule="evenodd" />
                      </svg>
                      <span>
                        <strong className="text-slate-700 dark:text-slate-200">{title}: </strong>
                        {desc}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* Section 2: Calculation */}
            <section id="calculation">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="size-5">
                    <path fillRule="evenodd" d="M6 3a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h12a3 3 0 0 0 3-3V6a3 3 0 0 0-3-3H6Zm2.25 6a.75.75 0 0 0 0 1.5h1.5v1.5a.75.75 0 0 0 1.5 0v-1.5h1.5a.75.75 0 0 0 0-1.5h-1.5V7.5a.75.75 0 0 0-1.5 0V9h-1.5Zm-.75 5.25a.75.75 0 0 1 .75-.75h4.5a.75.75 0 0 1 0 1.5h-4.5a.75.75 0 0 1-.75-.75Z" clipRule="evenodd" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                  How we calculate the bands
                </h2>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 mb-8">
                <h3 className="text-lg font-bold mb-4 text-slate-900 dark:text-white">
                  The Market Range Logic
                </h3>
                <p className="text-slate-600 dark:text-slate-400 mb-6 text-sm leading-relaxed">
                  For each listing, we compute a midpoint salary:{' '}
                  <code className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-xs font-mono">
                    (min + max) / 2
                  </code>
                  . We then sort all midpoints and derive the band using index-based percentile slicing.
                  In the UK, when both Adzuna and Reed return data, the two bands are averaged to form the final merged range.
                </p>
                <div className="grid md:grid-cols-3 gap-4">
                  {[
                    {
                      label: 'Low Band',
                      title: '25th Percentile',
                      desc: 'The entry point for this role. Offers below this are statistically below market.',
                    },
                    {
                      label: 'Market Rate',
                      title: 'Median (50th)',
                      desc: 'The midpoint between p25 and p75 — the most common salary for experienced professionals.',
                    },
                    {
                      label: 'Top Tier',
                      title: '75th Percentile',
                      desc: 'The upper bound of typical market pay. Offers above this are above market.',
                    },
                  ].map(({ label, title, desc }) => (
                    <div
                      key={label}
                      className="p-4 bg-slate-50 dark:bg-white/5 rounded-lg border-t-2 border-primary"
                    >
                      <span className="block text-xs font-bold text-slate-400 uppercase mb-1">
                        {label}
                      </span>
                      <span className="text-lg font-bold text-slate-900 dark:text-white">{title}</span>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">{desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                When both sources are available, their p25 and p75 values are averaged:{' '}
                <code className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-xs font-mono">
                  merged_p25 = (adzuna_p25 + reed_p25) / 2
                </code>
                . This merged band is what drives the verdict. Both source ranges are shown
                separately in the results for full transparency.
              </p>
            </section>

            {/* Section 3: Job Description Weighting */}
            <section id="job-description">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="size-5">
                    <path fillRule="evenodd" d="M4.125 3C3.089 3 2.25 3.84 2.25 4.875V18a3 3 0 0 0 3 3h15a3 3 0 0 1-3-3V4.875C17.25 3.839 16.41 3 15.375 3H4.125ZM12 9.75a.75.75 0 0 0 0 1.5h1.5a.75.75 0 0 0 0-1.5H12Zm-.75-2.25a.75.75 0 0 1 .75-.75h1.5a.75.75 0 0 1 0 1.5H12a.75.75 0 0 1-.75-.75ZM6 12.75a.75.75 0 0 0 0 1.5h7.5a.75.75 0 0 0 0-1.5H6Zm-.75 3.75a.75.75 0 0 1 .75-.75h7.5a.75.75 0 0 1 0 1.5H6a.75.75 0 0 1-.75-.75ZM6 6.75a.75.75 0 0 0-.75.75v3c0 .414.336.75.75.75h3a.75.75 0 0 0 .75-.75v-3A.75.75 0 0 0 9 6.75H6Z" clipRule="evenodd" />
                    <path d="M18.75 6.75h1.875c.621 0 1.125.504 1.125 1.125V18a1.5 1.5 0 0 1-3 0V6.75Z" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                  Job Description Weighting
                </h2>
              </div>
              <div className="space-y-4 text-slate-600 dark:text-slate-400 leading-relaxed">
                <p>
                  When you provide a job description, PayCheck uses intelligent keyword extraction to
                  calculate relevance scores for each job listing. This ensures your salary comparison is
                  based on jobs that closely match your role&apos;s requirements.
                </p>
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
                  <h3 className="text-lg font-bold mb-4 text-slate-900 dark:text-white">
                    How Relevance Scoring Works
                  </h3>
                  <ul className="space-y-3 text-sm">
                    {[
                      {
                        title: 'Keyword Extraction',
                        desc: 'We parse your job description for technical skills, frameworks, tools, and requirements using pattern matching and a curated list of 150+ tech terms.',
                      },
                      {
                        title: 'Term Frequency Matching',
                        desc: 'Each job listing is scored based on how many of your keywords appear in its title and description. More matches = higher relevance.',
                      },
                      {
                        title: 'Weighted Percentiles',
                        desc: 'Instead of treating all jobs equally, we calculate weighted percentiles where jobs with higher relevance scores have greater influence on the final salary range.',
                      },
                      {
                        title: 'Minimum Threshold',
                        desc: 'Jobs with zero keyword matches are excluded. Only listings with at least one matching keyword contribute to your personalized benchmark.',
                      },
                    ].map(({ title, desc }) => (
                      <li key={title} className="flex gap-3">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="size-5 text-primary shrink-0 mt-0.5">
                          <path fillRule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm3.857-9.809a.75.75 0 0 0-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 1 0-1.06 1.061l2.5 2.5a.75.75 0 0 0 1.137-.089l4-5.5Z" clipRule="evenodd" />
                        </svg>
                        <span>
                          <strong className="text-slate-700 dark:text-slate-200">{title}: </strong>
                          {desc}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            {/* Section 4: Advanced Insights */}
            <section id="insights">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="size-5">
                    <path fillRule="evenodd" d="M2.25 13.5a8.25 8.25 0 0 1 8.25-8.25.75.75 0 0 1 .75.75v6.75H18a.75.75 0 0 1 .75.75 8.25 8.25 0 0 1-16.5 0Z" clipRule="evenodd" />
                    <path fillRule="evenodd" d="M12.75 3a.75.75 0 0 1 .75-.75 8.25 8.25 0 0 1 8.25 8.25.75.75 0 0 1-.75.75h-7.5a.75.75 0 0 1-.75-.75V3Z" clipRule="evenodd" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                  Advanced Market Insights
                </h2>
              </div>
              <div className="space-y-6">
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  Beyond basic salary ranges, PayCheck provides five advanced analytics to help you
                  understand the full market context for your role.
                </p>

                <div className="grid gap-6">
                  {[
                    {
                      icon: (
                        <path fillRule="evenodd" d="M2.25 13.5a8.25 8.25 0 0 1 8.25-8.25.75.75 0 0 1 .75.75v6.75H18a.75.75 0 0 1 .75.75 8.25 8.25 0 0 1-16.5 0Z" clipRule="evenodd" />
                      ),
                      title: '1. Data Confidence Metrics',
                      desc: 'Shows the total number of jobs analyzed (split by Adzuna and Reed in the UK; Adzuna only in Canada and the US) and the average relevance score when a job description is provided. More jobs = higher confidence in the benchmark.',
                    },
                    {
                      icon: (
                        <path d="M11.7 2.805a.75.75 0 0 1 .6 0A60.65 60.65 0 0 1 22.83 8.72a.75.75 0 0 1-.231 1.337 49.949 49.949 0 0 0-9.902 3.912l-.003.002-.34.18a.75.75 0 0 1-.707 0A50.009 50.009 0 0 0 7.5 12.174v-.224c0-.131.067-.248.172-.311a54.614 54.614 0 0 1 4.653-2.52.75.75 0 0 0-.65-1.352 56.129 56.129 0 0 0-4.78 2.589 1.858 1.858 0 0 0-.859 1.228 49.803 49.803 0 0 0-4.634-1.527.75.75 0 0 1-.231-1.337A60.653 60.653 0 0 1 11.7 2.805Z" />
                      ),
                      title: '2. Experience Level Detection',
                      desc: 'We analyze job titles and descriptions to detect seniority (Junior, Mid-Level, Senior, Lead, Principal). Shows average salaries for each level and highlights your detected seniority from your job description.',
                    },
                    {
                      icon: (
                        <path fillRule="evenodd" d="M9 4.5a.75.75 0 0 1 .721.544l.813 2.846a3.75 3.75 0 0 0 2.576 2.576l2.846.813a.75.75 0 0 1 0 1.442l-2.846.813a3.75 3.75 0 0 0-2.576 2.576l-.813 2.846a.75.75 0 0 1-1.442 0l-.813-2.846a3.75 3.75 0 0 0-2.576-2.576l-2.846-.813a.75.75 0 0 1 0-1.442l2.846-.813A3.75 3.75 0 0 0 7.466 7.89l.813-2.846A.75.75 0 0 1 9 4.5ZM18 1.5a.75.75 0 0 1 .728.568l.258 1.036c.236.94.97 1.674 1.91 1.91l1.036.258a.75.75 0 0 1 0 1.456l-1.036.258c-.94.236-1.674.97-1.91 1.91l-.258 1.036a.75.75 0 0 1-1.456 0l-.258-1.036a2.625 2.625 0 0 0-1.91-1.91l-1.036-.258a.75.75 0 0 1 0-1.456l1.036-.258a2.625 2.625 0 0 0 1.91-1.91l.258-1.036A.75.75 0 0 1 18 1.5Z" clipRule="evenodd" />
                      ),
                      title: '3. Skill Premium Analysis',
                      desc: 'Compares average salaries for jobs requiring specific skills vs those without. Shows the top 3 skills with the highest salary premiums (e.g., "Roles requiring Rust pay +15% more"). Requires at least 3 jobs in each category for statistical validity.',
                    },
                    {
                      icon: (
                        <path fillRule="evenodd" d="M3 2.25a.75.75 0 0 0 0 1.5v16.5h-.75a.75.75 0 0 0 0 1.5H15v-18a.75.75 0 0 0 0-1.5H3ZM6.75 19.5v-2.25a.75.75 0 0 1 .75-.75h3a.75.75 0 0 1 .75.75v2.25a.75.75 0 0 1-.75.75h-3a.75.75 0 0 1-.75-.75Z" clipRule="evenodd" />
                      ),
                      title: '4. Work Mode Comparison',
                      desc: 'Detects whether jobs are Remote, Hybrid, or Onsite based on keywords in listings. Shows salary ranges (p25-p75) for each work mode, helping you understand if remote roles pay differently. Highlights your detected work mode when a job description is provided.',
                    },
                    {
                      icon: (
                        <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25ZM12.75 6a.75.75 0 0 0-1.5 0v.816a3.836 3.836 0 0 0-1.72.756c-.712.566-1.112 1.35-1.112 2.178 0 .829.4 1.612 1.113 2.178.502.4 1.102.647 1.719.756v2.978a2.536 2.536 0 0 1-.921-.421l-.879-.66a.75.75 0 0 0-.9 1.2l.879.66c.533.4 1.169.645 1.821.75V18a.75.75 0 0 0 1.5 0v-.81a4.124 4.124 0 0 0 1.821-.749c.745-.559 1.179-1.344 1.179-2.191 0-.847-.434-1.632-1.179-2.191a4.122 4.122 0 0 0-1.821-.75V8.354c.29.082.559.213.786.393l.415.33a.75.75 0 0 0 .933-1.175l-.415-.33a3.836 3.836 0 0 0-1.719-.755V6Z" clipRule="evenodd" />
                      ),
                      title: '5. Total Compensation Analysis',
                      desc: 'When you provide equity, bonus, and benefits values, we calculate your total package value and compare it against base salary benchmarks. Shows your percentile position (0-100) to help you understand the full value of your offer beyond base salary.',
                    },
                  ].map(({ icon, title, desc }) => (
                    <div
                      key={title}
                      className="p-6 rounded-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900"
                    >
                      <div className="flex gap-4">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="size-5">
                            {icon}
                          </svg>
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900 dark:text-white mb-2">{title}</h4>
                          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{desc}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bg-primary/5 border border-primary/20 rounded-xl p-6">
                  <div className="flex gap-3">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="size-5 text-primary shrink-0 mt-0.5">
                      <path fillRule="evenodd" d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-7-4a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM9 9a.75.75 0 0 0 0 1.5h.253a.25.25 0 0 1 .244.304l-.459 2.066A1.75 1.75 0 0 0 10.747 15H11a.75.75 0 0 0 0-1.5h-.253a.25.25 0 0 1-.244-.304l.459-2.066A1.75 1.75 0 0 0 9.253 9H9Z" clipRule="evenodd" />
                    </svg>
                    <div className="text-sm text-slate-700 dark:text-slate-300">
                      <strong className="block mb-1">Graceful Degradation</strong>
                      All insights work with or without a job description. When no JD is provided, we show
                      market-wide breakdowns without highlighting your specific role. Features only appear
                      when sufficient data is available (e.g., skill premiums require 3+ jobs per category).
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Section 6: Verdict Engine */}
            <section id="verdict">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="size-5">
                    <path fillRule="evenodd" d="M10.5 3.75a6 6 0 0 0-5.98 6.496A5.25 5.25 0 0 0 6.75 20.25H18a4.5 4.5 0 0 0 2.206-8.423 3.75 3.75 0 0 0-4.133-4.303A6.001 6.001 0 0 0 10.5 3.75Zm2.03 5.47a.75.75 0 0 0-1.06 0l-3 3a.75.75 0 1 0 1.06 1.06l1.72-1.72v4.94a.75.75 0 0 0 1.5 0v-4.94l1.72 1.72a.75.75 0 1 0 1.06-1.06l-3-3Z" clipRule="evenodd" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                  The Verdict Engine
                </h2>
              </div>

              <div className="space-y-4">
                {[
                  {
                    color: 'bg-red-400',
                    verdict: '"Below Market"',
                    desc: 'The offer falls below the 25th percentile of the merged market range. We recommend negotiating — this offer is statistically lower than most similar roles in your city.',
                  },
                  {
                    color: 'bg-primary shadow-[0_0_15px_rgba(19,236,91,0.3)]',
                    verdict: '"Market-Aligned"',
                    desc: 'The offer sits between the 25th and 75th percentile. This is a fair, standard offer for the current market in your chosen country.',
                  },
                  {
                    color: 'bg-blue-400',
                    verdict: '"Above Market"',
                    desc: 'The offer exceeds the 75th percentile. These typically come from high-growth companies, specialised roles, or highly competitive hiring markets.',
                  },
                ].map(({ color, verdict, desc }) => (
                  <div
                    key={verdict}
                    className="flex gap-6 p-6 rounded-xl border border-slate-100 dark:border-slate-800"
                  >
                    <div className={`w-2 h-12 ${color} rounded-full shrink-0`} />
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white italic mb-1">
                        {verdict}
                      </h4>
                      <p className="text-sm text-slate-600 dark:text-slate-400">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Section 7: Data Freshness */}
            <section id="updates">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="size-5">
                    <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25ZM12.75 6a.75.75 0 0 0-1.5 0v6c0 .414.336.75.75.75h4.5a.75.75 0 0 0 0-1.5h-3.75V6Z" clipRule="evenodd" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                  How often is data updated?
                </h2>
              </div>

              <p className="text-slate-600 dark:text-slate-400 mb-6 leading-relaxed">
                Labour markets move fast. To balance freshness with API rate limits, PayCheck uses a
                24-hour in-memory cache per role and city combination. The first lookup for any
                role/city pair hits the live APIs; subsequent lookups within 24 hours return the
                cached result.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="relative overflow-hidden rounded-xl bg-slate-900 dark:bg-slate-800 p-6 text-white">
                  <div className="relative z-10">
                    <h5 className="text-primary font-bold mb-2">Live API Calls</h5>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Each unique role + city combination queries Adzuna (and Reed, for UK searches) simultaneously
                      on first request, ensuring data reflects current listings.
                    </p>
                  </div>
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="absolute -right-2 -bottom-2 size-20 opacity-10 text-primary">
                    <path fillRule="evenodd" d="M14.615 1.595a.75.75 0 0 1 .359.852L12.982 9.75h7.268a.75.75 0 0 1 .548 1.262l-10.5 11.25a.75.75 0 0 1-1.272-.71l1.992-7.302H3.818a.75.75 0 0 1-.548-1.262l10.5-11.25a.75.75 0 0 1 .845-.143Z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="relative overflow-hidden rounded-xl bg-slate-900 dark:bg-slate-800 p-6 text-white">
                  <div className="relative z-10">
                    <h5 className="text-primary font-bold mb-2">24-Hour Cache</h5>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Results are cached for 24 hours. This keeps the app fast while ensuring
                      stale data is never served for more than one day.
                    </p>
                  </div>
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="absolute -right-2 -bottom-2 size-20 opacity-10 text-primary">
                    <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25ZM12.75 6a.75.75 0 0 0-1.5 0v6c0 .414.336.75.75.75h4.5a.75.75 0 0 0 0-1.5h-3.75V6Z" clipRule="evenodd" />
                  </svg>
                </div>
              </div>
            </section>

            {/* Section 8: Disclaimer */}
            <section id="disclaimer" className="pt-4 border-t border-slate-200 dark:border-slate-800">
              <div className="p-8 bg-slate-100 dark:bg-white/5 rounded-2xl">
                <div className="flex items-start gap-4">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="size-5 text-slate-400 shrink-0 mt-0.5">
                    <path fillRule="evenodd" d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-7-4a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM9 9a.75.75 0 0 0 0 1.5h.253a.25.25 0 0 1 .244.304l-.459 2.066A1.75 1.75 0 0 0 10.747 15H11a.75.75 0 0 0 0-1.5h-.253a.25.25 0 0 1-.244-.304l.459-2.066A1.75 1.75 0 0 0 9.253 9H9Z" clipRule="evenodd" />
                  </svg>
                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-2">
                      Guidance Disclaimer
                    </h3>
                    <p className="text-sm text-slate-500 leading-relaxed">
                      The data provided by PayCheck is intended for informational and guidance purposes only.
                      While we strive for accuracy and provide advanced insights including experience level
                      detection, skill premium analysis, and work mode comparisons, individual compensation
                      can vary based on factors our algorithm cannot fully account for — including internal
                      pay equity, performance history, negotiation skills, and company-specific compensation
                      structures. PayCheck is not a financial adviser or legal recruitment consultant.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Final CTA */}
            <section className="py-8 flex flex-col items-center">
              <h3 className="text-2xl font-bold text-center mb-6 text-slate-900 dark:text-white">
                Ready to check your offer?
              </h3>
              <Link
                href="/"
                className="bg-primary text-slate-900 font-extrabold px-12 py-4 rounded-xl hover:brightness-95 transition-all shadow-xl shadow-primary/20"
              >
                Launch Salary Checker
              </Link>
              <p className="mt-4 text-xs text-slate-400 italic">No account required.</p>
            </section>
          </article>
        </div>
      </main>
    </>
  );
}
