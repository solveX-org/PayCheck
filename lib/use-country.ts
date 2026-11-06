'use client';

import { useRouter } from 'next/navigation';
import { useSyncExternalStore } from 'react';
import { DEFAULT_COUNTRY, isCountry, type CountryCode } from './countries';

const EVENT = 'countrychange';

function read(): CountryCode {
  const m = document.cookie.match(/(?:^|; )country=([^;]+)/);
  return m && isCountry(m[1]) ? m[1] : DEFAULT_COUNTRY;
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
}

// Cookie (not state) so server components, e.g. the trends page, can read it too.
export function useCountry() {
  const router = useRouter();
  const country = useSyncExternalStore(subscribe, read, () => DEFAULT_COUNTRY);
  const setCountry = (c: CountryCode) => {
    document.cookie = `country=${c}; path=/; max-age=31536000; samesite=lax`;
    window.dispatchEvent(new Event(EVENT));
    router.refresh(); // re-render server components (market trends) with the new cookie
  };
  return [country, setCountry] as const;
}
