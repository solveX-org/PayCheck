import { NextRequest, NextResponse } from 'next/server';
import { getSalaryBand as getAdzunaBand } from '@/lib/adzuna';
import { getSalaryBand as getReedBand } from '@/lib/reed';
import { mergeBands, getVerdict } from '@/lib/salary';
import { COUNTRIES, DEFAULT_COUNTRY, isCountry } from '@/lib/countries';
import type { PaycheckRequest } from '@/types';

export async function POST(req: NextRequest) {
  let body: PaycheckRequest;

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const { country: rawCountry = DEFAULT_COUNTRY, role, city, salary, jobDescription, equity, bonus, benefits } = body;

  if (!role || typeof role !== 'string' || role.trim().length === 0) {
    return NextResponse.json({ error: 'Job role is required' }, { status: 400 });
  }

  if (!isCountry(rawCountry)) {
    return NextResponse.json({ error: 'Unsupported country' }, { status: 400 });
  }
  const country = rawCountry;

  if (!city || !COUNTRIES[country].cities.includes(city)) {
    return NextResponse.json(
      { error: `Please select a valid city in ${COUNTRIES[country].name}` },
      { status: 400 }
    );
  }

  if (typeof salary !== 'number' || salary <= 0 || !isFinite(salary)) {
    return NextResponse.json(
      { error: 'Please enter a valid salary greater than 0' },
      { status: 400 }
    );
  }

  if (jobDescription !== undefined && typeof jobDescription !== 'string') {
    return NextResponse.json(
      { error: 'Job description must be a string' },
      { status: 400 }
    );
  }

  if (jobDescription && jobDescription.length > 10000) {
    return NextResponse.json(
      { error: 'Job description is too long (max 10,000 characters)' },
      { status: 400 }
    );
  }

  // Validate total compensation fields
  if (equity !== undefined) {
    if (typeof equity !== 'number' || equity < 0 || !isFinite(equity)) {
      return NextResponse.json(
        { error: 'Equity must be a positive number' },
        { status: 400 }
      );
    }
  }

  if (bonus !== undefined) {
    if (typeof bonus !== 'number' || bonus < 0 || bonus > 100 || !isFinite(bonus)) {
      return NextResponse.json(
        { error: 'Bonus must be a percentage between 0 and 100' },
        { status: 400 }
      );
    }
  }

  if (benefits !== undefined) {
    if (typeof benefits !== 'number' || benefits < 0 || !isFinite(benefits)) {
      return NextResponse.json(
        { error: 'Benefits must be a positive number' },
        { status: 400 }
      );
    }
  }

  const trimmedRole = role.trim();

  try {
    const [adzunaResult, reedResult] = await Promise.allSettled([
      getAdzunaBand(country, trimmedRole, city, jobDescription),
      COUNTRIES[country].reed
        ? getReedBand(trimmedRole, city, jobDescription)
        : Promise.resolve(null),
    ]);

    const adzunaBand =
      adzunaResult.status === 'fulfilled' ? adzunaResult.value : null;
    const reedBand =
      reedResult.status === 'fulfilled' ? reedResult.value : null;

    const merged = mergeBands(adzunaBand, reedBand);

    if (!merged) {
      return NextResponse.json(
        {
          error:
            'No salary data found for this role and city. Try a different combination.',
        },
        { status: 404 }
      );
    }

    const result = getVerdict(
      country,
      salary,
      merged,
      trimmedRole,
      `${city}, ${COUNTRIES[country].name}`, // country disambiguates e.g. London, UK vs London, Canada
      adzunaBand,
      reedBand,
      jobDescription,
      equity,
      bonus,
      benefits
    );
    return NextResponse.json(result);
  } catch (err) {
    console.error('Salary data error:', err);
    return NextResponse.json(
      { error: 'Failed to fetch salary data. Please try again.' },
      { status: 500 }
    );
  }
}
