# PayCheck

**Is your salary offer fair?** PayCheck cross-references live job listings (UK, Canada, US) from Adzuna and Reed to tell you whether your offer is below market, market-aligned, or above market — in seconds.

---

## Features

- Real-time salary data pulled from two independent sources (Adzuna + Reed)
- Merged market band (p25 / median / p75) from both APIs
- Visual comparison bar with three states: below market, at market, above market (inversed)
- Contextual negotiation insight tailored to your position in the market
- Market Trends page with top UK tech roles and high-growth cities
- Methodology page explaining data sourcing, calculations, and the verdict engine
- Light / dark mode with class-based theming
- Fully responsive — mobile, tablet, desktop

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript 5 |
| Styling | Tailwind CSS v4 |
| Data sources | Adzuna Jobs API, Reed Jobs API |
| Runtime | Node.js 20+ |

---

## Project Structure

```
paycheck/
├── app/
│   ├── api/paycheck/route.ts   # API endpoint — fetches both APIs in parallel
│   ├── market-trends/page.tsx  # Market Trends page
│   ├── methodology/page.tsx    # Methodology page
│   ├── globals.css             # Tailwind v4 theme tokens
│   ├── layout.tsx              # Root layout + dark-mode anti-flash script
│   └── page.tsx                # Home page (salary checker)
├── components/
│   ├── Nav.tsx                 # Navigation + dark mode toggle
│   ├── Footer.tsx              # Footer with data-source links
│   ├── SalaryForm.tsx          # Role / city / salary input form
│   ├── SalaryResult.tsx        # Results card, comparison bar, contextual insight
│   └── MethodologyToc.tsx      # Scroll-tracking sidebar ToC (client component)
├── lib/
│   ├── adzuna.ts               # Adzuna API client + in-memory cache (24h TTL)
│   ├── reed.ts                 # Reed API client + in-memory cache (24h TTL)
│   ├── salary.ts               # Band merging, verdict logic, contextual insights
│   └── countries.ts            # Country config: currency, cities, data sources
├── types/
│   └── index.ts                # Shared TypeScript interfaces
├── .env.example                # Required environment variables (copy → .env.local)
└── DEPLOY.md                   # DigitalOcean deployment guide
```

---

## Local Development

### Prerequisites

- Node.js 20 or later
- npm 10 or later
- Adzuna API credentials — [register here](https://developer.adzuna.com)
- Reed API key — [register here](https://www.reed.co.uk/developers/jobseeker)

### Setup

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd paycheck

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env.local
# Edit .env.local and fill in your API keys

# 4. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

### Available Scripts

```bash
npm run dev      # Start development server with hot reload
npm run build    # Production build
npm run start    # Run production build locally
npm run lint     # ESLint check
```

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `ADZUNA_APP_ID` | Yes | Your Adzuna application ID |
| `ADZUNA_APP_KEY` | Yes | Your Adzuna application key |
| `REED_API_KEY` | Yes | Your Reed API key |

Copy `.env.example` to `.env.local` and populate the values. **Never commit `.env.local`** — it is git-ignored.

---

## How It Works

1. User submits a country, role, city, and salary figure
2. The `/api/paycheck` route fires parallel requests to Adzuna and Reed
3. Each source returns salary listings filtered for valid min/max values
4. Midpoints are computed per listing; p25 and p75 are derived from the distribution
5. Both bands are averaged into a merged band; the verdict is computed against that band
6. The response includes the verdict, p25/p75/median figures, explanation, contextual insight, and per-source ranges

---

## Deployment

See [DEPLOY.md](./DEPLOY.md) for the full DigitalOcean deployment guide.

---

## Data Sources

Salary data is sourced in real-time from:
- **[Adzuna](https://www.adzuna.co.uk)** — job listings API (UK, Canada, US)
- **[Reed](https://www.reed.co.uk)** — UK job listings API

Results are for informational purposes only and reflect current market listings, not guaranteed compensation ranges.

## License & contributing

MIT — see [LICENSE](LICENSE). You bring your own Adzuna/Reed API keys; check their terms before running a public instance. Contributions welcome, see [CONTRIBUTING.md](CONTRIBUTING.md). Sign off commits (`git commit -s`) to certify the [DCO](https://developercertificate.org/). Analytics are off unless you set `NEXT_PUBLIC_GA_ID`.

### Adding a country

Add an entry to `lib/countries.ts` (Adzuna slug, currency, locale, cities). Adzuna supports many countries; see their docs.
