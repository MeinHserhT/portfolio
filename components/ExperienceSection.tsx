import React from 'react';
import { EXPERIENCE_ITEMS, EDUCATION_ITEM } from '@/lib/portfolio-data';
import SectionHeader from './SectionHeader';

export default function ExperienceSection() {
  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="py-14 sm:py-24 border-b border-[var(--border)]"
    >
      <SectionHeader
        id="experience-heading"
        title="Three roles across Kuala Lumpur and Ho Chi Minh City"
        description="Technical consulting for Google Ads clients, enterprise data engineering, and an early web developer role."
      />

      <div className="divide-y divide-[var(--border)] border-t border-b border-[var(--border)]">
        {EXPERIENCE_ITEMS.map((role) => (
          <article
            key={role.id}
            className="reveal py-8 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-10"
          >
            <div className="lg:col-span-4">
              <p className="text-sm text-[var(--ink-muted)] tabular-nums mb-1.5">
                {role.period}
              </p>
              <h3 className="font-serif text-xl font-normal text-[var(--ink)]">
                {role.organization}
              </h3>
              <p className="text-sm font-medium text-[var(--ink)] mt-1">{role.role}</p>
              <p className="text-sm text-[var(--ink-muted)] mt-0.5">{role.location}</p>
            </div>

            <div className="lg:col-span-8">
              <p className="text-[15px] text-[var(--ink)] leading-relaxed mb-4">
                {role.summary}
              </p>
              <ul className="space-y-2 list-disc pl-4 marker:text-[var(--ink-muted)]">
                {role.highlights.map((point) => (
                  <li key={point} className="text-sm text-[var(--ink-muted)] leading-relaxed pl-1">
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}

        <article className="py-8 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-10">
          <div className="lg:col-span-4">
            <p className="text-sm text-[var(--ink-muted)] tabular-nums mb-1.5">
              {EDUCATION_ITEM.period}
            </p>
            <h3 className="font-serif text-xl font-normal text-[var(--ink)]">Education</h3>
            <p className="text-sm text-[var(--ink-muted)] mt-0.5">{EDUCATION_ITEM.location}</p>
          </div>

          <div className="lg:col-span-8">
            <h4 className="text-base font-semibold text-[var(--ink)]">
              {EDUCATION_ITEM.institution}
            </h4>
            <p className="text-sm text-[var(--ink-muted)] mt-1">{EDUCATION_ITEM.degree}</p>
          </div>
        </article>
      </div>
    </section>
  );
}
