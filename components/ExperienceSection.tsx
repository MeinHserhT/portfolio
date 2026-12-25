'use client';

import React from 'react';
import { useLanguage } from './LanguageProvider';
import SectionHeader from './SectionHeader';

function PrintIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      width="15"
      height="15"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
    >
      <path d="M4.5 6V2.5h7V6" />
      <rect x="2.5" y="6" width="11" height="5.5" />
      <path d="M4.5 9.5h7v4h-7z" />
    </svg>
  );
}

export default function ExperienceSection() {
  const { copy } = useLanguage();
  const { title, description, educationHeading, printCvLabel, items, education } =
    copy.experienceSection;

  const handlePrint = () => {
    window.print();
  };

  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="my-14 sm:my-20 py-14 sm:py-20 px-5 sm:px-8 md:px-10 bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius-card)]"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 sm:mb-14">
        <SectionHeader
          id="experience-heading"
          title={title}
          description={description}
          stacked
          className="mb-0 sm:mb-0"
        />

        <div className="print:hidden shrink-0">
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg)] text-[length:var(--text-sm)] font-medium text-[var(--ink)] hover:bg-[var(--surface-hover)] hover:border-[var(--accent-text)] transition-[background-color,border-color,color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)]"
          >
            <PrintIcon />
            <span>{printCvLabel}</span>
          </button>
        </div>
      </div>

      <ol className="divide-y divide-[var(--border)] border-t border-[var(--border)]">
        {items.map((role, index) => {
          const isCurrent = index === 0;

          return (
            <li key={role.id} className="print-avoid-break">
              <article className="reveal py-8 sm:py-10 grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-10 items-start">
                {/* Vermilion rule marks the current active role along the timeline spine */}
                <div
                  className={`md:col-span-4 min-w-0 pl-4 border-l-2 ${
                    isCurrent ? 'border-[var(--accent)]' : 'border-[var(--border)]'
                  }`}
                >
                  <p
                    className={`text-[length:var(--text-sm)] font-medium tabular-nums ${
                      isCurrent ? 'text-[var(--accent-text)]' : 'text-[var(--ink-muted)]'
                    }`}
                  >
                    {role.period}
                  </p>
                  <p className="text-[length:var(--text-sm)] text-[var(--ink-muted)] mt-1">
                    {role.location}
                  </p>
                </div>

                <div className="md:col-span-8 min-w-0">
                  <h3 className="font-display font-semibold text-[length:var(--text-subheading)] tracking-[-0.015em] leading-snug text-[var(--ink)]">
                    {role.role}
                  </h3>
                  <p className="text-[length:var(--text-sm)] font-medium text-[var(--ink-secondary)] mt-1">
                    {role.organization}
                  </p>

                  <p className="text-[length:var(--text-body)] text-[var(--ink)] leading-relaxed mt-3 max-w-[65ch]">
                    {role.summary}
                  </p>

                  <ul className="mt-4 space-y-2 list-disc pl-5 marker:text-[var(--ink-muted)] max-w-[65ch]">
                    {role.highlights.map((point) => (
                      <li
                        key={point}
                        className="text-[length:var(--text-body)] text-[var(--ink-secondary)] leading-relaxed pl-1"
                      >
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            </li>
          );
        })}
      </ol>

      <div className="print-avoid-break border-t border-[var(--border-strong)] pt-8 sm:pt-10 mt-2 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-10 items-baseline">
        <div className="md:col-span-4 min-w-0">
          <h3 className="font-display font-semibold text-[length:var(--text-subheading)] tracking-[-0.015em] leading-snug text-[var(--ink)]">
            {educationHeading}
          </h3>
          <p className="text-[length:var(--text-sm)] text-[var(--ink-muted)] tabular-nums mt-1">
            {education.period} · {education.location}
          </p>
        </div>

        <div className="md:col-span-8 min-w-0">
          <p className="text-[length:var(--text-body)] font-semibold text-[var(--ink)]">
            {education.institution}
          </p>
          <p className="text-[length:var(--text-body)] text-[var(--ink-secondary)] mt-1">
            {education.degree}
          </p>
        </div>
      </div>
    </section>
  );
}
