import { NextRequest, NextResponse } from 'next/server';
import { getSalaryBand as getAdzunaBand } from '@/lib/adzuna';
import { getSalaryBand as getReedBand } from '@/lib/reed';
import { mergeBands, getVerdict } from '@/lib/salary';
import { UK_CITIES } from '@/lib/cities';
import type { PaycheckRequest } from '@/types';

export async function POST(req: NextRequest) {
  let body: PaycheckRequest;

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const { role, city, salary } = body;

  if (!role || typeof role !== 'string' || role.trim().length === 0) {
    return NextResponse.json({ error: 'Job role is required' }, { status: 400 });
  }

  if (!city || !(UK_CITIES as readonly string[]).includes(city)) {
    return NextResponse.json(
      { error: 'Please select a valid UK city' },
      { status: 400 }
    );
  }

  if (typeof salary !== 'number' || salary <= 0 || !isFinite(salary)) {
    return NextResponse.json(
      { error: 'Please enter a valid salary greater than 0' },
      { status: 400 }
    );
  }

  const trimmedRole = role.trim();

  try {
    const [adzunaResult, reedResult] = await Promise.allSettled([
      getAdzunaBand(trimmedRole, city),
      getReedBand(trimmedRole, city),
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

    const result = getVerdict(salary, merged, trimmedRole, city, adzunaBand, reedBand);
    return NextResponse.json(result);
  } catch (err) {
    console.error('Salary data error:', err);
    return NextResponse.json(
      { error: 'Failed to fetch salary data. Please try again.' },
      { status: 500 }
    );
  }
}
