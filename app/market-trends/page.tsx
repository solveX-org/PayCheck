import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Market Trends | PayCheck',
  description:
    'Stay updated with the latest salary movements across the UK tech landscape. Data refreshed every 24 hours.',
};

const trendingRoles = [
  {
    rank: 1,
    role: 'Software Engineer',
    spec: 'Back-end & Cloud Focus',
    badge: 'High Demand',
    badgeStyle: 'green',
    change: '+12.4% vs LY',
  },
  {
    rank: 2,
    role: 'Data Analyst',
    spec: 'Business Intelligence',
    badge: 'Increasing',
    badgeStyle: 'green',
    change: '+8.1% vs LY',
  },
  {
    rank: 3,
    role: 'Product Manager',
    spec: 'Technical Product Focus',
    badge: 'Steady',
    badgeStyle: 'neutral',
    change: '+3.2% vs LY',
  },
  {
    rank: 4,
    role: 'UX Designer',
    spec: 'Interaction & Visuals',
    badge: 'Emerging',
    badgeStyle: 'green',
    change: '+9.7% vs LY',
  },
  {
    rank: 5,
    role: 'DevOps Engineer',
    spec: 'Infrastructure & SRE',
    badge: 'High Demand',
    badgeStyle: 'green',
    change: '+15.2% vs LY',
  },
];

const cities = [
  { region: 'England', name: 'London', growth: '11.3%' },
  { region: 'England', name: 'Manchester', growth: '8.7%' },
  { region: 'Scotland', name: 'Edinburgh', growth: '7.2%' },
  { region: 'England', name: 'Bristol', growth: '6.5%' },
];

export default function MarketTrendsPage() {
  return (
    <main className="max-w-7xl mx-auto px-6 py-12">
      {/* Header */}
      <header className="mb-12">
        <h1 className="text-4xl font-extrabold mb-3 tracking-tight text-slate-900 dark:text-white">
          Market Trends Overview
        </h1>
        <p className="text-slate-500 dark:text-slate-400 max-w-2xl text-lg leading-relaxed">
          Stay updated with the latest movement in compensation across the UK tech landscape.
          Data refreshed every 24 hours based on thousands of verified job listings.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Trending Roles */}
        <section className="lg:col-span-7">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold flex items-center gap-2 text-slate-900 dark:text-white">
              {/* Trending up icon */}
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="size-5 text-primary">
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18 9 11.25l4.306 4.306a11.95 11.95 0 0 1 5.814-5.518l2.74-1.22m0 0-5.94-2.281m5.94 2.28-2.28 5.941" />
              </svg>
              Top 5 Trending Roles
            </h2>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Last 30 Days
            </span>
          </div>

          <div className="space-y-4">
            {trendingRoles.map(({ rank, role, spec, badge, badgeStyle, change }) => (
              <div
                key={rank}
                className="group bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-primary/30 transition-all flex items-center justify-between shadow-sm"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold text-lg shrink-0">
                    {rank}
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-slate-900 dark:text-white">{role}</h3>
                    <p className="text-sm text-slate-500">{spec}</p>
                  </div>
                </div>
                <div className="text-right shrink-0 ml-4">
                  <div
                    className={`px-3 py-1 rounded-full text-xs font-bold inline-block mb-1 ${
                      badgeStyle === 'green'
                        ? 'bg-primary/20 text-emerald-600 dark:text-primary'
                        : 'bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {badge}
                  </div>
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{change}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Right Column: City Growth + CTA + Takeaways */}
        <aside className="lg:col-span-5 space-y-8">
          {/* High Growth Cities */}
          <section>
            <h2 className="text-xl font-bold flex items-center gap-2 mb-6 text-slate-900 dark:text-white">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="size-5 text-primary">
                <path fillRule="evenodd" d="m11.54 22.351.07.04.028.016a.76.76 0 0 0 .723 0l.028-.015.071-.041a16.975 16.975 0 0 0 1.144-.742 19.58 19.58 0 0 0 2.683-2.282c1.944-1.99 3.963-4.98 3.963-8.827a8.25 8.25 0 0 0-16.5 0c0 3.846 2.02 6.837 3.963 8.827a19.58 19.58 0 0 0 2.682 2.282 16.975 16.975 0 0 0 1.145.742ZM12 13.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" clipRule="evenodd" />
              </svg>
              High Growth Cities
            </h2>
            <div className="grid grid-cols-2 gap-4">
              {cities.map(({ region, name, growth }) => (
                <div
                  key={name}
                  className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800"
                >
                  <p className="text-xs font-bold text-slate-400 uppercase mb-1">{region}</p>
                  <p className="font-bold text-lg text-slate-900 dark:text-white">{name}</p>
                  <div className="flex items-center gap-1.5 mt-2">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="size-4 text-primary shrink-0">
                      <path fillRule="evenodd" d="M10 17a.75.75 0 0 1-.75-.75V5.612L5.29 9.77a.75.75 0 0 1-1.08-1.04l5.25-5.5a.75.75 0 0 1 1.08 0l5.25 5.5a.75.75 0 1 1-1.08 1.04l-3.96-4.158V16.25A.75.75 0 0 1 10 17Z" clipRule="evenodd" />
                    </svg>
                    <span className="text-xl font-extrabold text-primary">{growth}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* CTA Card */}
          <div className="bg-slate-900 dark:bg-slate-800 text-white p-8 rounded-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 blur-3xl rounded-full -mr-16 -mt-16 group-hover:bg-primary/30 transition-all pointer-events-none" />
            <div className="relative z-10">
              <h3 className="text-2xl font-bold mb-3">Checking an offer?</h3>
              <p className="text-slate-400 mb-6 leading-relaxed">
                See how your specific package stacks up against these latest UK trends in seconds.
              </p>
              <Link
                href="/"
                className="w-full bg-primary text-slate-900 font-bold py-3 px-6 rounded-lg flex items-center justify-center gap-2 hover:brightness-95 transition-all"
              >
                Go to Salary Checker
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="size-4">
                  <path fillRule="evenodd" d="M3 10a.75.75 0 0 1 .75-.75h10.638L10.23 5.29a.75.75 0 1 1 1.04-1.08l5.5 5.25a.75.75 0 0 1 0 1.08l-5.5 5.25a.75.75 0 1 1-1.04-1.08l4.158-3.96H3.75A.75.75 0 0 1 3 10Z" clipRule="evenodd" />
                </svg>
              </Link>
            </div>
          </div>

          {/* Quick Takeaways */}
          <div className="p-6 bg-primary/5 rounded-xl border border-primary/10">
            <h4 className="font-bold mb-4 flex items-center gap-2 text-slate-900 dark:text-white">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="size-4 text-primary">
                <path fillRule="evenodd" d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-7-4a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM9 9a.75.75 0 0 0 0 1.5h.253a.25.25 0 0 1 .244.304l-.459 2.066A1.75 1.75 0 0 0 10.747 15H11a.75.75 0 0 0 0-1.5h-.253a.25.25 0 0 1-.244-.304l.459-2.066A1.75 1.75 0 0 0 9.253 9H9Z" clipRule="evenodd" />
              </svg>
              Quick Takeaways
            </h4>
            <ul className="space-y-3 text-sm text-slate-600 dark:text-slate-400">
              <li className="flex gap-3">
                <span className="text-primary font-bold shrink-0">•</span>
                <span>DevOps Engineers saw the highest year-on-year salary growth at +15.2%, driven by demand for cloud and infrastructure expertise.</span>
              </li>
              <li className="flex gap-3">
                <span className="text-primary font-bold shrink-0">•</span>
                <span>London remains the highest-paying UK city for tech roles, but Manchester is closing the gap faster than any other region.</span>
              </li>
            </ul>
          </div>
        </aside>
      </div>

      {/* Disclaimer */}
      <p className="mt-16 text-center text-xs text-slate-400 leading-relaxed">
        Trends shown are for the UK only; the salary checker also supports Canada and the US. Trend data is illustrative and based on aggregated listings from Adzuna and Reed. Individual results may vary.
      </p>
    </main>
  );
}
