# Contributing to PayCheck

Thanks for helping. Bug reports, fixes, new countries and docs are all welcome.

## Setup

```bash
git clone https://github.com/solveX-org/PayCheck.git
cd PayCheck
npm install
cp .env.example .env.local   # add your own Adzuna and Reed keys
npm run dev
```

You need your own API keys: [Adzuna](https://developer.adzuna.com) (all countries) and [Reed](https://www.reed.co.uk/developers/jobseeker) (UK only). Check their terms before running a public instance.

## Before you open a pull request

```bash
npm run lint
npm test      # needs Node 22.6 or later
npm run build
```

All three should pass. Add a test in `tests/` when you change calculation logic. Keep changes focused: one fix or feature per PR, with a short description of what and why. If you change how results are calculated, update the methodology page (`app/methodology/page.tsx`) too.

## Sign off your commits

We use the [Developer Certificate of Origin](https://developercertificate.org/). Add a sign-off to each commit:

```bash
git commit -s -m "your message"
```

## Adding a country

Countries are config, in `lib/countries.ts`. Add an entry to `COUNTRIES` and to the `CountryCode` type:

```ts
xx: {
  name: 'Country Name',
  currency: 'XXX',          // ISO 4217 code
  locale: 'en-XX',
  symbol: '$',
  salaryPlaceholder: '50,000',
  adzunaSlug: 'xx',         // must be a country Adzuna supports
  reed: false,              // Reed covers the UK only
  cities: ['City A', 'City B'],
},
```

Then also add:
- an entry to `CITIES` in `lib/trends.ts` (four cities for the trends page);
- the country name to the copy in `app/page.tsx` and `app/methodology/page.tsx`.

Check by running a salary search and opening Market Trends for the new country. Countries Adzuna doesn't cover need a new data source, which is a bigger change. Please open an issue to discuss it first.

## Reporting bugs

Open an issue with the role, city and country you searched, what you expected and what you got. Please don't include API keys.

## License

By contributing, you agree your work is released under the [MIT License](LICENSE).
