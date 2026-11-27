export type CountryCode = 'gb' | 'ca' | 'us';

export interface CountryConfig {
  name: string;
  currency: string;
  locale: string;
  symbol: string;
  salaryPlaceholder: string;
  adzunaSlug: string; // path segment in api.adzuna.com/v1/api/jobs/<slug>
  reed: boolean; // Reed only covers the UK
  cities: string[];
}

export const COUNTRIES: Record<CountryCode, CountryConfig> = {
  gb: {
    name: 'United Kingdom',
    currency: 'GBP',
    locale: 'en-GB',
    symbol: '£',
    salaryPlaceholder: '65,000',
    adzunaSlug: 'gb',
    reed: true,
    cities: [
      'Aberdeen',
      'Belfast',
      'Birmingham',
      'Bradford',
      'Brighton',
      'Bristol',
      'Cambridge',
      'Cardiff',
      'Coventry',
      'Derby',
      'Dundee',
      'Edinburgh',
      'Glasgow',
      'Leeds',
      'Leicester',
      'Liverpool',
      'London',
      'Manchester',
      'Milton Keynes',
      'Newcastle',
      'Nottingham',
      'Oxford',
      'Plymouth',
      'Portsmouth',
      'Reading',
      'Sheffield',
      'Southampton',
      'Stoke-on-Trent',
      'Swansea',
      'Wolverhampton',
    ],
  },
  ca: {
    name: 'Canada',
    currency: 'CAD',
    locale: 'en-CA',
    symbol: '$',
    salaryPlaceholder: '90,000',
    adzunaSlug: 'ca',
    reed: false,
    cities: [
      'Barrie',
      'Brampton',
      'Calgary',
      'Charlottetown',
      'Edmonton',
      'Fredericton',
      'Halifax',
      'Hamilton',
      'Kelowna',
      'Kitchener',
      'London',
      'Markham',
      'Mississauga',
      'Moncton',
      'Montreal',
      'Oshawa',
      'Ottawa',
      'Quebec City',
      'Regina',
      'Saskatoon',
      "St. John's",
      'Surrey',
      'Toronto',
      'Vancouver',
      'Victoria',
      'Waterloo',
      'Windsor',
      'Winnipeg',
    ],
  },
  us: {
    name: 'United States',
    currency: 'USD',
    locale: 'en-US',
    symbol: '$',
    salaryPlaceholder: '110,000',
    adzunaSlug: 'us',
    reed: false,
    cities: [
      'Atlanta',
      'Austin',
      'Baltimore',
      'Boston',
      'Charlotte',
      'Chicago',
      'Cincinnati',
      'Cleveland',
      'Columbus',
      'Dallas',
      'Denver',
      'Detroit',
      'Fort Worth',
      'Houston',
      'Indianapolis',
      'Jacksonville',
      'Kansas City',
      'Las Vegas',
      'Los Angeles',
      'Miami',
      'Minneapolis',
      'Nashville',
      'New York',
      'Oakland',
      'Orlando',
      'Philadelphia',
      'Phoenix',
      'Pittsburgh',
      'Portland',
      'Raleigh',
      'Sacramento',
      'Salt Lake City',
      'San Antonio',
      'San Diego',
      'San Francisco',
      'San Jose',
      'Seattle',
      'St. Louis',
      'Tampa',
      'Washington',
    ],
  },
};

export const DEFAULT_COUNTRY: CountryCode = 'gb';

export function isCountry(c: unknown): c is CountryCode {
  return typeof c === 'string' && Object.hasOwn(COUNTRIES, c); // `in` would accept 'constructor', '__proto__'
}

export function formatMoney(amount: number, country: CountryCode = DEFAULT_COUNTRY): string {
  const { locale, currency } = COUNTRIES[country];
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}
