'use client';

import React, { createContext, useCallback, useContext, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  getHomePath,
  getLocaleFromPathname,
  switchLocalePath,
} from '@/lib/i18n-routes';
import { PORTFOLIO_COPY, type Locale, type PortfolioContent } from '@/lib/portfolio-data';

interface LanguageContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
  copy: PortfolioContent;
}

const LanguageContext = createContext<LanguageContextValue>({
  locale: 'en',
  setLocale: () => {},
  toggleLocale: () => {},
  copy: PORTFOLIO_COPY.en,
});

export function LanguageProvider({
  initialLocale = 'en',
  children,
}: {
  initialLocale?: Locale;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const locale: Locale = pathname ? getLocaleFromPathname(pathname) : initialLocale;

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback(
    (next: Locale) => {
      if (next === locale) return;
      const currentPath = pathname || getHomePath(locale);
      const nextPath = switchLocalePath(currentPath, next);
      const hash = typeof window !== 'undefined' ? window.location.hash : '';
      router.push(`${nextPath}${hash}`, { scroll: false });
    },
    [locale, pathname, router]
  );

  const toggleLocale = useCallback(() => {
    setLocale(locale === 'en' ? 'vi' : 'en');
  }, [locale, setLocale]);

  return (
    <LanguageContext.Provider
      value={{
        locale,
        setLocale,
        toggleLocale,
        copy: PORTFOLIO_COPY[locale],
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
