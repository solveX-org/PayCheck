'use client';

import { useState } from 'react';
import { UK_CITIES } from '@/lib/cities';

interface SalaryFormProps {
  onSubmit: (role: string, city: string, salary: number) => void;
  isLoading: boolean;
}

export default function SalaryForm({ onSubmit, isLoading }: SalaryFormProps) {
  const [role, setRole] = useState('');
  const [city, setCity] = useState('');
  const [salary, setSalary] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  function validate(): boolean {
    const next: Record<string, string> = {};
    if (!role.trim()) next.role = 'Please enter a job role';
    if (!city) next.city = 'Please select a city';
    const parsed = Number(salary);
    if (!salary || isNaN(parsed) || parsed <= 0) {
      next.salary = 'Please enter a valid salary';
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
    onSubmit(role.trim(), city, Number(salary));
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
              {UK_CITIES.map((c) => (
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
              £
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
              placeholder="65,000"
              min="1"
              disabled={isLoading}
              className={`${inputClass} [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none`}
              aria-invalid={!!errors.salary}
            />
          </div>
          {errors.salary && <p className="mt-1.5 text-xs text-red-500">{errors.salary}</p>}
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
