'use client';

import React from 'react';
import { MotionConfig } from 'motion/react';
import { TooltipProvider } from './Tooltip';

export default function MotionShell({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <TooltipProvider delayDuration={320} skipDelayDuration={450}>
        {children}
      </TooltipProvider>
    </MotionConfig>
  );
}
