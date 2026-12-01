import React from 'react';
import { ArrowUpRight, Code2 } from 'lucide-react';
import { FEATURED_PROJECTS } from '@/lib/portfolio-data';
import ProjectPreviewFrame from './ProjectPreviewFrame';

export default function FeaturedProjectsSection() {
  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="py-12 sm:py-24 border-b border-[#E5E5E0]"
    >
      <div className="reveal flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 mb-8 sm:mb-12">
        <div>
          <p className="text-xs font-mono text-[#575754] mb-2">
            01 · Selected Production Builds
          </p>
          <h2
            id="projects-heading"
            className="font-serif text-2xl sm:text-3xl font-normal tracking-tight text-[#141413]"
          >
            Recent Projects
          </h2>
        </div>
        <p className="text-sm text-[#575754] max-w-md">
          Two full-stack web applications built and deployed with Next.js and React.
        </p>
      </div>

      <div className="space-y-10 sm:space-y-20">
        {FEATURED_PROJECTS.map((project) => (
          <article
            key={project.id}
            className="reveal border border-[#E5E5E0] bg-white p-4 sm:p-8 lg:p-10"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-start">
              <div className="lg:col-span-5 min-w-0 flex flex-col justify-between h-full">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#575754] mb-2.5 sm:mb-3">
                    <span className="text-[#141413] font-semibold">
                      {project.index}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{project.stack.join(' / ')}</span>
                  </div>

                  <h3 className="font-serif text-xl sm:text-[28px] font-normal tracking-tight text-[#141413] leading-snug mb-3 sm:mb-4">
                    {project.title}
                  </h3>

                  <p className="text-sm sm:text-[15px] text-[#575754] leading-relaxed mb-5 sm:mb-6">
                    {project.summary}
                  </p>

                  <ul className="space-y-2.5 mb-6 sm:mb-8 border-t border-[#E5E5E0] pt-4 sm:pt-5">
                    {project.highlights.map((item) => (
                      <li
                        key={item}
                        className="text-xs sm:text-[13px] text-[#575754] leading-relaxed flex items-start gap-2.5"
                      >
                        <span
                          aria-hidden="true"
                          className="font-mono text-[#141413] select-none"
                        >
                          /
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="sweep group flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-xs font-medium text-white bg-[#1F4E3D] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F4E3D]"
                  >
                    <span>{project.liveCta}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                  </a>

                  {project.repoUrl && project.repoCta && (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="sweep [--sweep:#141413] flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-xs font-medium text-[#141413] hover:text-white bg-[#FAFAF8] border border-[#E5E5E0] hover:border-[#141413] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F4E3D]"
                    >
                      <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{project.repoCta}</span>
                    </a>
                  )}
                </div>
              </div>

              <div className="lg:col-span-7 min-w-0">
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${project.liveCta} (opens in new tab)`}
                  className="group relative block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F4E3D]"
                >
                  <ProjectPreviewFrame projectId={project.id} />
                  <span
                    aria-hidden="true"
                    className="peek absolute left-3 bottom-3 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#1F4E3D]"
                  >
                    Open live
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
