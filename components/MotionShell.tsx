'use client';

import React from 'react';
import type { Locale } from '@/lib/portfolio-data';
import { LanguageProvider } from './LanguageProvider';
import { TooltipProvider } from './Tooltip';

export default function MotionShell({
  initialLocale = 'en',
  children,
}: {
  initialLocale?: Locale;
  children: React.ReactNode;
}) {
  return (
    <LanguageProvider initialLocale={initialLocale}>
      <TooltipProvider delayDuration={320} skipDelayDuration={450}>
        {children}
      </TooltipProvider>
    </LanguageProvider>
  );
}
