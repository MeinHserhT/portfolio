'use client';

import React from 'react';
import { ArrowUpRight, Code2 } from 'lucide-react';
import { useLanguage } from './LanguageProvider';
import ProjectPreviewFrame from './ProjectPreviewFrame';
import SectionHeader from './SectionHeader';
import { buttonVariants } from './ui/button';

export default function FeaturedProjectsSection() {
  const { copy } = useLanguage();
  const { title, description, opensInNewTab, items } = copy.projectsSection;

  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="py-14 sm:py-24 border-b border-[var(--border)]"
    >
      <SectionHeader
        id="projects-heading"
        title={title}
        description={description}
      />

      <div className="space-y-12 sm:space-y-16">
        {items.map((project) => (
          <article
            key={project.id}
            className="reveal overflow-hidden rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)]"
          >
            {/* Flush image: zero padding, so it shares the card's outer radius via overflow clipping */}
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${project.liveCta} (${opensInNewTab})`}
              className="group block border-b border-[var(--border)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              <ProjectPreviewFrame projectId={project.id} alt={project.imageAlt} />
            </a>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 p-5 sm:p-8 lg:p-10">
              <div className="lg:col-span-7 min-w-0">
                <p className="text-sm text-[var(--accent-text)] tabular-nums mb-2">
                  {project.period}
                </p>
                <h3 className="font-serif text-2xl sm:text-[30px] font-normal tracking-tight text-[var(--ink)] leading-tight mb-4">
                  {project.title}
                </h3>
                <p className="text-[15px] text-[var(--ink-muted)] leading-relaxed">
                  {project.summary}
                </p>
              </div>

              <div className="lg:col-span-5 min-w-0 flex flex-col gap-6">
                <ul className="space-y-2.5 list-disc pl-4 marker:text-[var(--ink-muted)]">
                  {project.highlights.map((item) => (
                    <li key={item} className="text-sm text-[var(--ink-secondary)] leading-relaxed pl-1">
                      {item}
                    </li>
                  ))}
                </ul>

                <p className="font-mono text-xs text-[var(--ink-muted)]">
                  {project.stack.join(' / ')}
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonVariants({ variant: 'primary', size: 'md', className: 'group flex-1 sm:flex-initial' })}
                  >
                    <span>{project.liveCta}</span>
                    <ArrowUpRight
                      strokeWidth={1.75}
                      className="-mr-0.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </a>

                  {project.repoUrl && project.repoCta && (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={buttonVariants({ variant: 'secondary', size: 'md', className: 'flex-1 sm:flex-initial' })}
                    >
                      <Code2 strokeWidth={1.75} aria-hidden="true" />
                      <span>{project.repoCta}</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
