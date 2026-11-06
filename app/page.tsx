'use client';

import { useState } from 'react';
import SalaryForm from '@/components/SalaryForm';
import { COUNTRIES, type CountryCode } from '@/lib/countries';
import SalaryResult from '@/components/SalaryResult';
import SalaryResultSkeleton from '@/components/SalaryResultSkeleton';
import type { PaycheckResponse } from '@/types';

type State =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: PaycheckResponse; salary: number; role: string; city: string }
  | { status: 'error'; message: string };

export default function Home() {
  const [state, setState] = useState<State>({ status: 'idle' });

  async function handleSubmit(
    country: CountryCode,
    role: string,
    city: string,
    salary: number,
    jobDescription?: string,
    equity?: number,
    bonus?: number,
    benefits?: number
  ) {
    setState({ status: 'loading' });
    try {
      const res = await fetch('/api/paycheck', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ country, role, city, salary, jobDescription, equity, bonus, benefits }),
      });
      const data = await res.json();
      if (!res.ok) {
        setState({ status: 'error', message: data.error ?? 'Something went wrong.' });
        return;
      }
      setState({ status: 'success', data, salary, role, city });
      const w = window as Window & { gtag?: (cmd: string, event: string, params?: Record<string, unknown>) => void };
      w.gtag?.('event', 'salary_analyzed', { country, role, city, salary });
    } catch {
      setState({ status: 'error', message: 'Network error. Please try again.' });
    }
  }

  function handleReset() {
    setState({ status: 'idle' });
  }

  if (state.status === 'success') {
    return (
      <main className="max-w-3xl mx-auto px-4 py-12">
        <div className="text-center mb-10">
          <p className="text-xs font-bold uppercase tracking-widest text-primary/80 mb-2">
            Verdict for {state.role}
          </p>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Location: {state.city}, {COUNTRIES[state.data.country].name}
          </p>
        </div>
        <SalaryResult result={state.data} salary={state.salary} onReset={handleReset} />
      </main>
    );
  }

  if (state.status === 'loading') {
    return (
      <main className="max-w-3xl mx-auto px-4 py-12">
        <div className="text-center mb-10">
          <p className="text-xs font-bold uppercase tracking-widest text-primary/80 mb-2">
            Analyzing Your Salary...
          </p>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Comparing against live market data
          </p>
        </div>
        <SalaryResultSkeleton />
      </main>
    );
  }

  return (
    <main className="bg-mesh flex-grow flex items-center justify-center px-6 py-16 relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute top-1/4 -left-20 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-20 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-4xl w-full text-center relative z-10">
        {/* Hero */}
        <div className="mb-12 space-y-4">
          <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-bold tracking-widest uppercase">
            Updated for 2026 Market Data
          </span>
          <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
            Are you being paid{' '}
            <span className="text-primary italic">fairly?</span>
          </h1>
          <p className="text-lg md:text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Compare your job offer against real-time salary benchmarks from thousands of
            validated data points across the UK, Canada and the US.
          </p>
        </div>

        {/* Form card */}
        <div className="bg-white dark:bg-slate-900/50 backdrop-blur-sm border border-slate-200 dark:border-slate-800 p-8 md:p-10 rounded-xl shadow-xl shadow-slate-200/50 dark:shadow-none">
          <SalaryForm
            onSubmit={handleSubmit}
            isLoading={false}
          />
          {state.status === 'error' && (
            <div
              role="alert"
              className="mt-5 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 px-4 py-3 text-sm text-red-700 dark:text-red-400"
            >
              {state.message}
            </div>
          )}
        </div>

        {/* Features */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              icon: (
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" />
              ),
              title: 'Verified Data',
              desc: 'Salary data pulled live from Adzuna (UK, Canada, US) and Reed (UK).',
            },
            {
              icon: (
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
              ),
              title: 'Live Listings',
              desc: 'Results based on current active job postings, refreshed continuously.',
            },
            {
              icon: (
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" />
              ),
              title: 'Instant Verdict',
              desc: 'Know in seconds whether your offer is below, aligned, or above market.',
            },
          ].map(({ icon, title, desc }) => (
            <div key={title} className="flex flex-col items-center gap-3 text-center">
              <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                  {icon}
                </svg>
              </div>
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white">{title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
