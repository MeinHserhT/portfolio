import React from 'react';
import { cn } from '@/lib/utils';

interface SectionHeaderProps {
  id: string;
  title: string;
  description?: string;
  stacked?: boolean;
  className?: string;
}

export default function SectionHeader({
  id,
  title,
  description,
  stacked = false,
  className,
}: SectionHeaderProps) {
  return (
    <div
      className={cn(
        'reveal flex flex-col gap-4 mb-10 sm:mb-14',
        !stacked && 'lg:flex-row lg:items-end lg:justify-between lg:gap-12',
        className
      )}
    >
      <div className="min-w-0 max-w-[34ch]">
        <h2
          id={id}
          className="font-display font-bold tracking-[-0.025em] leading-[1.1] text-[length:var(--text-heading)] text-[var(--ink)]"
        >
          {title}
        </h2>
        <span
          aria-hidden="true"
          className="block w-8 h-[2px] bg-[var(--accent)] mt-4"
        />
      </div>

      {description && (
        <p
          className={cn(
            'text-[length:var(--text-body)] leading-[1.6] text-[var(--ink-secondary)] max-w-[58ch]',
            !stacked && 'lg:max-w-[44ch]'
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}
