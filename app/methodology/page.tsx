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
                  PayCheck aggregates salary data from two of the UK&apos;s largest job boards in real time.
                  Unlike tools that rely on self-reported surveys, every data point originates from a live
                  active job listing — reflecting what employers are actually offering right now.
                </p>
                <ul className="space-y-4 pt-2">
                  {[
                    {
                      title: 'Adzuna',
                      desc: 'We query the Adzuna Jobs API for active UK listings matching your job role and city. Each listing provides a minimum and maximum advertised salary.',
                    },
                    {
                      title: 'Reed',
                      desc: "We query Reed's job search API in parallel, fetching up to 100 listings per search. Reed requires both a minimum and maximum salary to be present for a listing to be included.",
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
                  When both Adzuna and Reed return data, the two bands are averaged to form the final merged range.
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

            {/* Section 3: Verdict Engine */}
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
                    desc: 'The offer sits between the 25th and 75th percentile. This is a fair, standard offer for the current UK market.',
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

            {/* Section 4: Data Freshness */}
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
                      Each unique role + city combination queries both Adzuna and Reed simultaneously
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

            {/* Section 5: Disclaimer */}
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
                      While we strive for accuracy, individual compensation can vary based on factors our
                      algorithm cannot account for — including specialist skills, internal pay equity,
                      benefits packages, equity components, and company size. PayCheck is not a financial
                      adviser or legal recruitment consultant.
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
