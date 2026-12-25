'use client';

import React from 'react';
import { useLanguage } from './LanguageProvider';
import SectionHeader from './SectionHeader';

export default function CapabilitiesSection() {
  const { locale, copy } = useLanguage();
  const { title, description, items } = copy.capabilitiesSection;

  const emptyMessage =
    locale === 'vi'
      ? 'Chưa có nhóm năng lực nào được liệt kê.'
      : 'No capability areas are listed yet.';

  return (
    <section
      id="capabilities"
      aria-labelledby="capabilities-heading"
      className="py-16 sm:py-24 border-b border-[var(--border)]"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        <div className="lg:col-span-4 lg:sticky lg:top-28 min-w-0">
          <SectionHeader
            id="capabilities-heading"
            title={title}
            description={description}
            stacked
            className="mb-0"
          />
        </div>

        <div className="lg:col-span-8 min-w-0">
          {items.length === 0 ? (
            <p className="py-8 border-y border-[var(--border)] text-[length:var(--text-body)] text-[var(--ink-secondary)]">
              {emptyMessage}
            </p>
          ) : (
            <ul className="border-y border-[var(--border)] divide-y divide-[var(--border)]">
              {items.map((group) => (
                <li
                  key={group.id}
                  className="reveal print-avoid-break py-6 sm:py-8 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-8 items-baseline"
                >
                  <h3 className="md:col-span-4 min-w-0 font-display font-semibold text-[length:var(--text-subheading)] tracking-[-0.015em] leading-snug text-[var(--ink)]">
                    {group.category}
                  </h3>

                  <div className="md:col-span-8 min-w-0 space-y-3">
                    <p className="text-[length:var(--text-body)] leading-[1.6] text-[var(--ink-secondary)] max-w-[58ch]">
                      {group.description}
                    </p>

                    <p className="text-[length:var(--text-sm)] text-[var(--ink-muted)]">
                      {group.skills.join(' · ')}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
