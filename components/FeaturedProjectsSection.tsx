'use client';

import React from 'react';
import Link from 'next/link';
import { getProjectPath } from '@/lib/i18n-routes';
import { cn } from '@/lib/utils';
import { useLanguage } from './LanguageProvider';
import ProjectPreviewFrame from './ProjectPreviewFrame';
import { SakugaPrimaryAnchor } from './SakugaButton';
import SectionHeader from './SectionHeader';

export default function FeaturedProjectsSection() {
  const { locale, copy } = useLanguage();
  const {
    title,
    description,
    opensInNewTab,
    imageLoadingLabel,
    imageErrorLabel,
    readCaseStudy,
    openCaseStudyAriaPrefix,
    items,
  } = copy.projectsSection;

  const emptyMessage =
    locale === 'vi'
      ? 'Chưa có dự án nổi bật nào được hiển thị.'
      : 'No featured projects are listed yet.';

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="py-16 sm:py-24 border-b border-[var(--border)]"
    >
      <SectionHeader
        id="projects-heading"
        title={title}
        description={description}
      />

      {items.length === 0 ? (
        <p className="py-10 border-y border-[var(--border)] text-[length:var(--text-body)] text-[var(--ink-secondary)]">
          {emptyMessage}
        </p>
      ) : (
        <div className="space-y-14 sm:space-y-20">
          {items.map((project, idx) => {
            const isReversed = idx % 2 === 1;
            const caseStudyHref = getProjectPath(project.slug, locale);

            return (
              <article
                key={project.id}
                className={cn(
                  'reveal print-avoid-break grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start',
                  isReversed &&
                    'bg-[var(--surface)] border-y border-[var(--border)] py-8 px-5 sm:py-12 sm:px-8 lg:py-14 lg:px-10'
                )}
              >
                <figure
                  className={cn(
                    'lg:col-span-7 min-w-0',
                    isReversed && 'lg:order-2'
                  )}
                >
                  <Link
                    href={caseStudyHref}
                    aria-label={`${openCaseStudyAriaPrefix} ${project.title}`}
                    className="group block rounded-[var(--radius-card)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-text)]"
                  >
                    <ProjectPreviewFrame
                      projectId={project.id}
                      imagePath={project.imagePath}
                      alt={project.imageAlt}
                      title={project.title}
                      locale={locale}
                      loadingLabel={imageLoadingLabel}
                      errorLabel={imageErrorLabel}
                      className="transition-[border-color] duration-200 group-hover:border-[var(--accent-text)]"
                    />
                  </Link>
                  <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[length:var(--text-sm)] text-[var(--ink-muted)]">
                    <span className="tabular-nums">{project.period}</span>
                    <span>{project.stack.join(' · ')}</span>
                  </figcaption>
                </figure>

                <div
                  className={cn(
                    'lg:col-span-5 min-w-0 grid grid-cols-1 md:grid-cols-12 lg:grid-cols-1 gap-6 md:gap-8 lg:gap-5',
                    isReversed && 'lg:order-1'
                  )}
                >
                  <div className="md:col-span-5 lg:col-span-1 min-w-0 space-y-3">
                    <h3 className="font-display font-semibold text-[length:var(--text-subheading)] tracking-[-0.015em] leading-snug text-[var(--ink)]">
                      <Link
                        href={caseStudyHref}
                        className="hover:text-[var(--accent-text)] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)]"
                      >
                        {project.title}
                      </Link>
                    </h3>

                    <p className="text-[length:var(--text-body)] leading-[1.6] text-[var(--ink-secondary)] max-w-[58ch]">
                      {project.summary}
                    </p>
                  </div>

                  <div className="md:col-span-7 lg:col-span-1 min-w-0 flex flex-col justify-between gap-6">
                    <ul className="space-y-2.5 list-disc pl-5 marker:text-[var(--ink-muted)]">
                      {project.highlights.map((item) => (
                        <li
                          key={item}
                          className="text-[length:var(--text-body)] leading-[1.6] text-[var(--ink-secondary)]"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>

                    <div className="print:hidden pt-4 border-t border-[var(--border)] flex flex-wrap items-center gap-x-5 gap-y-3">
                      <SakugaPrimaryAnchor
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-[var(--radius-control)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] hover:underline hover:underline-offset-4 text-[var(--accent-fg)] font-medium text-[length:var(--text-body)] transition-[background-color,color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)]"
                      >
                        {project.liveCta}
                        <span className="sr-only"> ({opensInNewTab})</span>
                      </SakugaPrimaryAnchor>

                      <Link
                        href={caseStudyHref}
                        className="inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg)] text-[length:var(--text-sm)] font-medium text-[var(--ink)] hover:bg-[var(--surface-hover)] hover:border-[var(--accent-text)] transition-[background-color,border-color,color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)]"
                      >
                        {readCaseStudy}
                      </Link>

                      {project.repoUrl && project.repoCta && (
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center min-h-[44px] px-1 text-[length:var(--text-sm)] font-medium text-[var(--ink-secondary)] underline decoration-[var(--border-strong)] decoration-1 underline-offset-4 hover:text-[var(--accent-text)] hover:decoration-[var(--accent-text)] hover:decoration-2 active:opacity-80 transition-[color,text-decoration-color,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)]"
                        >
                          {project.repoCta}
                          <span className="sr-only"> ({opensInNewTab})</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
