'use client';

import { useState } from 'react';
import { COUNTRIES, DEFAULT_COUNTRY, isCountry, type CountryCode } from '@/lib/countries';

interface SalaryFormProps {
  onSubmit: (
    country: CountryCode,
    role: string,
    city: string,
    salary: number,
    jobDescription?: string,
    equity?: number,
    bonus?: number,
    benefits?: number
  ) => void;
  isLoading: boolean;
}

export default function SalaryForm({ onSubmit, isLoading }: SalaryFormProps) {
  const [role, setRole] = useState('');
  const [country, setCountry] = useState<CountryCode>(DEFAULT_COUNTRY);
  const [city, setCity] = useState('');
  const cfg = COUNTRIES[country];
  const [salary, setSalary] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [showTotalComp, setShowTotalComp] = useState(false);
  const [equity, setEquity] = useState('');
  const [bonus, setBonus] = useState('');
  const [benefits, setBenefits] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  function validate(): boolean {
    const next: Record<string, string> = {};
    if (!role.trim()) next.role = 'Please enter a job role';
    if (!city) next.city = 'Please select a city';
    const parsed = Number(salary);
    if (!salary || isNaN(parsed) || parsed <= 0) {
      next.salary = 'Please enter a valid salary';
    }

    // Validate total comp fields if expanded
    if (showTotalComp) {
      if (equity) {
        const equityVal = Number(equity);
        if (isNaN(equityVal) || equityVal < 0) {
          next.equity = 'Equity must be 0 or greater';
        }
      }
      if (bonus) {
        const bonusVal = Number(bonus);
        if (isNaN(bonusVal) || bonusVal < 0 || bonusVal > 100) {
          next.bonus = 'Bonus must be between 0 and 100';
        }
      }
      if (benefits) {
        const benefitsVal = Number(benefits);
        if (isNaN(benefitsVal) || benefitsVal < 0) {
          next.benefits = 'Benefits must be 0 or greater';
        }
      }
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function fireEvent(name: string, params?: Record<string, unknown>) {
    const w = window as Window & { gtag?: (cmd: string, event: string, params?: Record<string, unknown>) => void };
    w.gtag?.('event', name, params);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    onSubmit(
      country,
      role.trim(),
      city,
      Number(salary),
      jobDescription.trim() || undefined,
      equity ? Number(equity) : undefined,
      bonus ? Number(bonus) : undefined,
      benefits ? Number(benefits) : undefined
    );
  }

  const inputClass =
    'w-full pl-11 pr-4 py-4 bg-slate-50 dark:bg-slate-800 border-none rounded-lg focus:ring-2 focus:ring-primary/50 focus:outline-none text-slate-900 dark:text-white placeholder:text-slate-400 font-medium transition-all';

  const labelClass =
    'block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider px-1 mb-2';

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Job Role */}
        <div className="text-left">
          <label htmlFor="role" className={labelClass}>Job Role</label>
          <div className="relative">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="absolute left-3.5 top-1/2 -translate-y-1/2 size-5 text-slate-400"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 0 0 .75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 0 0-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0 1 12 15.75c-2.648 0-5.195-.429-7.577-1.22a2.016 2.016 0 0 1-.673-.38m0 0A2.18 2.18 0 0 1 3 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 0 1 3.413-.387m7.5 0V5.25A2.25 2.25 0 0 0 13.5 3h-3a2.25 2.25 0 0 0-2.25 2.25v.894m7.5 0a48.667 48.667 0 0 0-7.5 0M12 12.75h.008v.008H12v-.008Z" />
            </svg>
            <input
              id="role"
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="e.g. Product Designer"
              disabled={isLoading}
              className={inputClass}
              aria-invalid={!!errors.role}
            />
          </div>
          {errors.role && <p className="mt-1.5 text-xs text-red-500">{errors.role}</p>}
        </div>

        {/* Country */}
        <div className="text-left">
          <label htmlFor="country" className={labelClass}>Country</label>
          <select
            id="country"
            value={country}
            onChange={(e) => {
              if (isCountry(e.target.value)) {
                setCountry(e.target.value);
                setCity('');
              }
            }}
            disabled={isLoading}
            className={`${inputClass} pl-4 appearance-none`}
          >
            {Object.entries(COUNTRIES).map(([code, c]) => (
              <option key={code} value={code}>{c.name}</option>
            ))}
          </select>
        </div>

        {/* City */}
        <div className="text-left">
          <label htmlFor="city" className={labelClass}>Location</label>
          <div className="relative">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="absolute left-3.5 top-1/2 -translate-y-1/2 size-5 text-slate-400 pointer-events-none"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
            </svg>
            <select
              id="city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              disabled={isLoading}
              className={`${inputClass} appearance-none`}
              aria-invalid={!!errors.city}
            >
              <option value="">Select City</option>
              {cfg.cities.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="absolute right-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400 pointer-events-none"
            >
              <path fillRule="evenodd" d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z" clipRule="evenodd" />
            </svg>
          </div>
          {errors.city && <p className="mt-1.5 text-xs text-red-500">{errors.city}</p>}
        </div>

        {/* Salary */}
        <div className="text-left">
          <label htmlFor="salary" className={labelClass}>Annual Salary</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-base pointer-events-none">
              {cfg.symbol}
            </span>
            <input
              id="salary"
              type="number"
              value={salary}
              onChange={(e) => setSalary(e.target.value)}
              onBlur={() => {
                const val = Number(salary);
                if (val > 0) fireEvent('salary_inputted', { value: val });
              }}
              placeholder={cfg.salaryPlaceholder}
              min="1"
              disabled={isLoading}
              className={`${inputClass} [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none`}
              aria-invalid={!!errors.salary}
            />
          </div>
          {errors.salary && <p className="mt-1.5 text-xs text-red-500">{errors.salary}</p>}
        </div>
      </div>

      {/* Job Description (Optional) */}
      <div className="mb-8 text-left">
        <label htmlFor="jobDescription" className={labelClass}>
          Job Description (Optional)
        </label>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
          Paste the job description to get more accurate salary benchmarks based
          on role requirements.
        </p>
        <textarea
          id="jobDescription"
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          placeholder="Paste the full job description here..."
          disabled={isLoading}
          rows={6}
          className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-lg focus:ring-2 focus:ring-primary/50 focus:outline-none text-slate-900 dark:text-white placeholder:text-slate-400 font-normal text-sm resize-y min-h-[120px] transition-all"
        />
      </div>

      {/* Total Compensation (Collapsible) */}
      <div className="mb-8">
        <button
          type="button"
          onClick={() => setShowTotalComp(!showTotalComp)}
          disabled={isLoading}
          className="flex items-center gap-2 text-sm font-bold text-slate-700 dark:text-slate-300 hover:text-primary dark:hover:text-primary transition-colors mb-4"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            className={`size-4 transition-transform ${showTotalComp ? 'rotate-90' : ''}`}
          >
            <path
              fillRule="evenodd"
              d="M8.22 5.22a.75.75 0 0 1 1.06 0l4.25 4.25a.75.75 0 0 1 0 1.06l-4.25 4.25a.75.75 0 0 1-1.06-1.06L11.94 10 8.22 6.28a.75.75 0 0 1 0-1.06Z"
              clipRule="evenodd"
            />
          </svg>
          Include Total Compensation (Optional)
        </button>

        <div
          className={`overflow-hidden transition-all duration-300 ease-in-out ${
            showTotalComp ? 'max-h-[600px] opacity-100' : 'max-h-0 opacity-0'
          }`}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700">
            {/* Equity */}
            <div className="text-left">
              <label htmlFor="equity" className={labelClass}>
                Annual Equity Value
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-base pointer-events-none">
                  {cfg.symbol}
                </span>
                <input
                  id="equity"
                  type="number"
                  value={equity}
                  onChange={(e) => setEquity(e.target.value)}
                  placeholder="10,000"
                  min="0"
                  disabled={isLoading}
                  className={`${inputClass} [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none`}
                  aria-invalid={!!errors.equity}
                />
              </div>
              {errors.equity && (
                <p className="mt-1.5 text-xs text-red-500">{errors.equity}</p>
              )}
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                RSUs, stock options, or shares
              </p>
            </div>

            {/* Bonus */}
            <div className="text-left">
              <label htmlFor="bonus" className={labelClass}>
                Bonus Percentage
              </label>
              <div className="relative">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 size-5 text-slate-400 pointer-events-none"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.798 7.45c.512-.67 1.135-.95 1.702-.95s1.19.28 1.702.95a.75.75 0 001.192-.91C12.637 5.55 11.596 5 10.5 5s-2.137.55-2.894 1.54A5.205 5.205 0 006.83 8H5.75a.75.75 0 000 1.5h.77a6.333 6.333 0 000 1h-.77a.75.75 0 000 1.5h1.08c.183.528.442 1.023.776 1.46.757.99 1.798 1.54 2.894 1.54s2.137-.55 2.894-1.54a.75.75 0 00-1.192-.91c-.512.67-1.135.95-1.702.95s-1.19-.28-1.702-.95a3.505 3.505 0 01-.343-.55h1.795a.75.75 0 000-1.5H8.026a4.835 4.835 0 010-1h2.224a.75.75 0 000-1.5H8.455c.098-.195.212-.38.343-.55z"
                    clipRule="evenodd"
                  />
                </svg>
                <input
                  id="bonus"
                  type="number"
                  value={bonus}
                  onChange={(e) => setBonus(e.target.value)}
                  placeholder="15"
                  min="0"
                  max="100"
                  disabled={isLoading}
                  className={`${inputClass} [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none`}
                  aria-invalid={!!errors.bonus}
                />
              </div>
              {errors.bonus && (
                <p className="mt-1.5 text-xs text-red-500">{errors.bonus}</p>
              )}
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                Percentage of base salary (0-100)
              </p>
            </div>

            {/* Benefits */}
            <div className="text-left">
              <label htmlFor="benefits" className={labelClass}>
                Annual Benefits Value
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-base pointer-events-none">
                  {cfg.symbol}
                </span>
                <input
                  id="benefits"
                  type="number"
                  value={benefits}
                  onChange={(e) => setBenefits(e.target.value)}
                  placeholder="5,000"
                  min="0"
                  disabled={isLoading}
                  className={`${inputClass} [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none`}
                  aria-invalid={!!errors.benefits}
                />
              </div>
              {errors.benefits && (
                <p className="mt-1.5 text-xs text-red-500">{errors.benefits}</p>
              )}
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                Pension, healthcare, gym, etc.
              </p>
            </div>
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        onClick={() => fireEvent('check_clicked')}
        className="group w-full md:w-auto md:px-12 py-4 bg-primary hover:brightness-95 text-slate-900 font-extrabold text-base rounded-xl transition-all flex items-center justify-center gap-3 shadow-lg shadow-primary/30 mx-auto disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {isLoading ? 'Checking…' : 'Check Salary Benchmark'}
        {!isLoading && (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.5}
            className="size-5 group-hover:translate-x-1 transition-transform"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18 9 11.25l4.306 4.306a11.95 11.95 0 0 1 5.814-5.518l2.74-1.22m0 0-5.94-2.281m5.94 2.28-2.28 5.941" />
          </svg>
        )}
      </button>
    </form>
  );
}
