'use client';

import React from 'react';
import Link from 'next/link';
import { getProjectPath } from '@/lib/i18n-routes';
import { useLanguage } from './LanguageProvider';
import SectionHeader from './SectionHeader';

export default function ToolingSection() {
  const { locale, copy } = useLanguage();
  const { title, description, items } = copy.toolingSection;
  const { opensInNewTab } = copy.projectsSection;

  return (
    <section
      id="tooling"
      aria-labelledby="tooling-heading"
      className="py-16 sm:py-24 border-b border-[var(--border)]"
    >
      <SectionHeader
        id="tooling-heading"
        title={title}
        description={description}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
        {items.map((item) => {
          const caseStudyHref = item.caseStudySlug
            ? getProjectPath(item.caseStudySlug, locale)
            : null;

          return (
            <article
              key={item.id}
              className="reveal print-avoid-break rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 flex flex-col justify-between gap-6"
            >
              <div className="space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-mono text-[length:var(--text-sm)] text-[var(--accent-text)] tabular-nums">
                    {item.index}
                  </span>
                  <span className="text-[length:var(--text-sm)] text-[var(--ink-muted)] tabular-nums">
                    {item.meta}
                  </span>
                </div>

                <h3 className="font-display font-semibold text-[length:var(--text-subheading)] tracking-[-0.015em] leading-snug text-[var(--ink)]">
                  {item.title}
                </h3>

                <p className="text-[length:var(--text-body)] leading-[1.6] text-[var(--ink-secondary)]">
                  {item.summary}
                </p>

                <ul className="space-y-2 list-disc pl-5 marker:text-[var(--ink-muted)]">
                  {item.highlights.map((point) => (
                    <li
                      key={point}
                      className="text-[length:var(--text-sm)] leading-[1.6] text-[var(--ink-secondary)] pl-0.5"
                    >
                      {point}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-4">
                <p className="text-[length:var(--text-sm)] text-[var(--ink-muted)]">
                  {item.technologies.join(' · ')}
                </p>

                {caseStudyHref ? (
                  <Link
                    href={caseStudyHref}
                    className="print:hidden inline-flex items-center gap-1.5 min-h-[44px] px-1 text-[length:var(--text-sm)] font-semibold text-[var(--ink)] underline decoration-[var(--border-strong)] underline-offset-4 hover:text-[var(--accent-text)] hover:decoration-[var(--accent-text)] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)]"
                  >
                    <span>{item.ctaLabel}</span>
                    <svg
                      viewBox="0 0 16 16"
                      width="14"
                      height="14"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      aria-hidden="true"
                    >
                      <path d="M3.5 8H12.5M9 4.5L12.5 8 9 11.5" />
                    </svg>
                  </Link>
                ) : item.repoUrl ? (
                  <a
                    href={item.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="print:hidden inline-flex items-center gap-1.5 min-h-[44px] px-1 text-[length:var(--text-sm)] font-semibold text-[var(--ink)] underline decoration-[var(--border-strong)] underline-offset-4 hover:text-[var(--accent-text)] hover:decoration-[var(--accent-text)] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)]"
                  >
                    <span>{item.ctaLabel}</span>
                    <svg
                      viewBox="0 0 16 16"
                      width="14"
                      height="14"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      aria-hidden="true"
                    >
                      <path d="M5 11L11 5M6 5h5v5" />
                    </svg>
                    <span className="sr-only"> ({opensInNewTab})</span>
                  </a>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
