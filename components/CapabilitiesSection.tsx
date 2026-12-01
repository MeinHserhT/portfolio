import React from 'react';
import { CAPABILITY_GROUPS } from '@/lib/portfolio-data';

export default function CapabilitiesSection() {
  return (
    <section
      id="capabilities"
      aria-labelledby="capabilities-heading"
      className="py-16 sm:py-24 border-b border-[#E5E5E0]"
    >
      <div className="reveal flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
        <div>
          <p className="text-xs font-mono text-[#575754] mb-2">
            02 · Core Capabilities & Skills
          </p>
          <h2
            id="capabilities-heading"
            className="font-serif text-2xl sm:text-3xl font-normal tracking-tight text-[#141413]"
          >
            What I&apos;m Good At
          </h2>
        </div>
        <p className="text-sm text-[#575754] max-w-md">
          Practical engineering stack across front-end web applications, conversion tracking diagnostics, and AI-assisted workflow automation.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 border-t border-l border-[#E5E5E0]">
        {CAPABILITY_GROUPS.map((group) => (
          <div
            key={group.id}
            className="reveal group border-r border-b border-[#E5E5E0] bg-white hover:bg-[#F4F6F2] transition-colors p-6 sm:p-8 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2 text-xs font-mono text-[#575754] mb-3">
                <span className="transition group-hover:translate-x-1 group-hover:text-[#1F4E3D]">{group.index}</span>
                <span>{group.skills.length} areas</span>
              </div>

              <h3 className="font-serif text-xl font-normal text-[#141413] mb-3">
                {group.category}
              </h3>

              <p className="text-sm text-[#575754] leading-relaxed mb-6">
                {group.description}
              </p>
            </div>

            <div className="pt-4 border-t border-[#E5E5E0]">
              <p className="text-xs font-mono text-[#141413] leading-relaxed flex flex-wrap items-center gap-x-2 gap-y-1">
                {group.skills.map((skill, idx) => (
                  <React.Fragment key={skill}>
                    <span>{skill}</span>
                    {idx < group.skills.length - 1 && (
                      <span aria-hidden="true" className="text-[#575754]">
                        ·
                      </span>
                    )}
                  </React.Fragment>
                ))}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
