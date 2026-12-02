import React from 'react';
import { cn } from '@/lib/utils';

interface SectionHeaderProps {
  id: string;
  title: string;
  description?: string;
  /** Keep title and description stacked even on wide screens (for half-width columns) */
  stacked?: boolean;
}

export default function SectionHeader({ id, title, description, stacked = false }: SectionHeaderProps) {
  return (
    <div
      className={cn(
        'reveal flex flex-col gap-3 mb-8 sm:mb-12',
        !stacked && 'lg:flex-row lg:items-end justify-between lg:gap-12'
      )}
    >
      <h2
        id={id}
        className="font-serif text-2xl sm:text-[34px] leading-[1.15] font-normal tracking-tight text-[var(--ink)] max-w-[24ch]"
      >
        {title}
      </h2>
      {description && (
        <p className="text-sm sm:text-[15px] leading-relaxed text-[var(--ink-muted)] max-w-md">
          {description}
        </p>
      )}
    </div>
  );
}
