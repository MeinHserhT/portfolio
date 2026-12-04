'use client';

import React from 'react';
import { LanguageProvider } from './LanguageProvider';
import { TooltipProvider } from './Tooltip';

export default function MotionShell({ children }: { children: React.ReactNode }) {
  return (
    <LanguageProvider>
      <TooltipProvider delayDuration={320} skipDelayDuration={450}>
        {children}
      </TooltipProvider>
    </LanguageProvider>
  );
}
