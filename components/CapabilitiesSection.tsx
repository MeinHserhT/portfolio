import React from 'react';
import { CAPABILITY_GROUPS } from '@/lib/portfolio-data';
import SectionHeader from './SectionHeader';

export default function CapabilitiesSection() {
  return (
    <section
      id="capabilities"
      aria-labelledby="capabilities-heading"
      className="py-14 sm:py-24 border-b border-[var(--border)]"
    >
      <SectionHeader
        id="capabilities-heading"
        title="Front-end builds, conversion tracking, and browser automation"
        description="The three kinds of work I do most, from shipping React apps to debugging tags on a client's live site."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 overflow-hidden rounded-[var(--radius-card)] border border-[var(--border)] divide-y lg:divide-y-0 lg:divide-x divide-[var(--border)]">
        {CAPABILITY_GROUPS.map((group) => (
          <div
            key={group.id}
            className="reveal bg-[var(--surface)] hover:bg-[var(--surface-hover)] transition-colors p-6 sm:p-8 flex flex-col gap-6"
          >
            <div>
              <h3 className="font-serif text-xl font-normal text-[var(--ink)] mb-3">
                {group.category}
              </h3>
              <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
                {group.description}
              </p>
            </div>

            <ul className="mt-auto flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-[var(--ink-secondary)]">
              {group.skills.map((skill) => (
                <li key={skill}>{skill}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
