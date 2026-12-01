import React from 'react';
import { EXPERIENCE_ITEMS, EDUCATION_ITEM } from '@/lib/portfolio-data';

export default function ExperienceSection() {
  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="py-16 sm:py-24 border-b border-[#E5E5E0]"
    >
      <div className="reveal flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
        <div>
          <p className="text-xs font-mono text-[#575754] mb-2">
            04 · Career & Academic Timeline
          </p>
          <h2
            id="experience-heading"
            className="font-serif text-2xl sm:text-3xl font-normal tracking-tight text-[#141413]"
          >
            Experience & Education
          </h2>
        </div>
        <p className="text-sm text-[#575754] max-w-md">
          Roles in technical consulting, enterprise systems, and web application development across Malaysia and Viet Nam.
        </p>
      </div>

      <div className="divide-y divide-[#E5E5E0] border-t border-b border-[#E5E5E0]">
        {EXPERIENCE_ITEMS.map((role) => (
          <article
            key={role.id}
            className="reveal py-8 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8"
          >
            <div className="lg:col-span-4">
              <p className="text-xs font-mono text-[#575754] tabular-nums mb-1.5">
                {role.period}
              </p>
              <h3 className="font-serif text-xl font-normal text-[#141413]">
                {role.organization}
              </h3>
              <p className="text-sm font-medium text-[#141413] mt-0.5">
                {role.role}
              </p>
              <p className="text-xs font-mono text-[#575754] mt-1">
                {role.location}
              </p>
            </div>

            <div className="lg:col-span-8">
              <p className="text-[15px] text-[#141413] leading-relaxed mb-4">
                {role.summary}
              </p>
              <ul className="space-y-2">
                {role.highlights.map((point) => (
                  <li
                    key={point}
                    className="text-sm text-[#575754] leading-relaxed flex items-start gap-2.5"
                  >
                    <span
                      aria-hidden="true"
                      className="font-mono text-[#141413] select-none"
                    >
                      /
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}

        <article className="py-8 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 bg-white/60">
          <div className="lg:col-span-4">
            <p className="text-xs font-mono text-[#575754] tabular-nums mb-1.5">
              {EDUCATION_ITEM.period}
            </p>
            <h3 className="font-serif text-xl font-normal text-[#141413]">
              Education
            </h3>
            <p className="text-xs font-mono text-[#575754] mt-1">
              {EDUCATION_ITEM.location}
            </p>
          </div>

          <div className="lg:col-span-8">
            <h4 className="text-base font-semibold text-[#141413]">
              {EDUCATION_ITEM.institution}
            </h4>
            <p className="text-sm text-[#575754] mt-1">
              {EDUCATION_ITEM.degree}
            </p>
          </div>
        </article>
      </div>
    </section>
  );
}
