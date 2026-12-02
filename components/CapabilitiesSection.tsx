'use client';

import React from 'react';
import { useLanguage } from './LanguageProvider';
import SectionHeader from './SectionHeader';

export default function CapabilitiesSection() {
  const { copy } = useLanguage();
  const { title, description, items } = copy.capabilitiesSection;

  return (
    <section
      id="capabilities"
      aria-labelledby="capabilities-heading"
      className="py-14 sm:py-24 border-b border-[var(--border)]"
    >
      <SectionHeader
        id="capabilities-heading"
        title={title}
        description={description}
      />

      {/* CSS subgrid locks titles, descriptions, and skills onto shared horizontal rows across desktop columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 lg:grid-rows-[auto_1fr_auto] overflow-hidden rounded-[var(--radius-card)] border border-[var(--border)] divide-y lg:divide-y-0 lg:divide-x divide-[var(--border)]">
        {items.map((group) => (
          <article
            key={group.id}
            className="reveal bg-[var(--surface)] hover:bg-[var(--surface-hover)] transition-colors p-6 sm:p-7 flex flex-col gap-4 lg:row-span-3 lg:grid lg:grid-rows-subgrid lg:gap-0"
          >
            <h3 className="font-serif text-xl font-normal text-[var(--ink)] leading-snug lg:pb-3">
              {group.category}
            </h3>

            <p className="text-sm text-[var(--ink-muted)] leading-relaxed max-w-[52ch] lg:max-w-none lg:pb-6">
              {group.description}
            </p>

            <ul className="pt-4 border-t border-[var(--border)] flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] font-medium text-[var(--ink-secondary)]">
              {group.skills.map((skill) => (
                <li key={skill} className="whitespace-nowrap">
                  {skill}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
