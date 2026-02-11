'use client';

import { useEffect, useState } from 'react';

const sections = [
  { id: 'sourcing', label: 'Data Sourcing' },
  { id: 'calculation', label: 'How we calculate bands' },
  { id: 'verdict', label: 'The Verdict Engine' },
  { id: 'updates', label: 'Data Freshness' },
  { id: 'disclaimer', label: 'Legal Disclaimer' },
];

export default function MethodologyToc() {
  const [active, setActive] = useState('sourcing');

  useEffect(() => {
    const observers: IntersectionObserver[] = [];

    sections.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (!el) return;

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActive(id);
        },
        { rootMargin: '-20% 0px -60% 0px', threshold: 0 }
      );
      observer.observe(el);
      observers.push(observer);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, []);

  return (
    <div className="sticky top-24 space-y-4">
      <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider">On this page</h4>
      <nav className="flex flex-col gap-3">
        {sections.map(({ id, label }) => (
          <a
            key={id}
            href={`#${id}`}
            className={`text-sm transition-colors flex items-center gap-2 ${
              active === id
                ? 'text-primary font-semibold'
                : 'text-slate-500 dark:text-slate-400 hover:text-primary'
            }`}
          >
            {active === id && (
              <span className="w-1.5 h-1.5 bg-primary rounded-full shrink-0" />
            )}
            {label}
          </a>
        ))}
      </nav>

      <div className="mt-8 p-5 bg-primary/5 border border-primary/10 rounded-xl">
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          Questions about our methodology?{' '}
          <a
            href="https://github.com/anthropics/claude-code/issues"
            className="text-primary underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            Open an issue on GitHub
          </a>
        </p>
      </div>
    </div>
  );
}
