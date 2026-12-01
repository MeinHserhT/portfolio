'use client';

import React, { useState } from 'react';
import { ARCHIVE_ITEMS, filterArchiveItems } from '@/lib/portfolio-data';

const CATEGORIES = [
  'All',
  'Automation & AI',
  'Tracking & Web',
  'Data & Cloud',
  'Computer Vision & Web',
] as const;

export default function ArchiveSection() {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const filteredItems = filterArchiveItems(ARCHIVE_ITEMS, selectedCategory);

  return (
    <section
      id="archive"
      aria-labelledby="archive-heading"
      className="py-12 sm:py-24 border-b border-[#E5E5E0]"
    >
      <div className="reveal flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-6 mb-8 sm:mb-10">
        <div>
          <p className="text-xs font-mono text-[#575754] mb-2">
            03 · Secondary Engineering Archive
          </p>
          <h2
            id="archive-heading"
            className="font-serif text-2xl sm:text-3xl font-normal tracking-tight text-[#141413]"
          >
            Earlier Engineering Work
          </h2>
        </div>

        <div
          role="group"
          aria-label="Filter earlier engineering work by domain"
          className="grid grid-cols-2 sm:inline-flex sm:flex-wrap items-center gap-1.5 border border-[#E5E5E0] bg-white p-1 w-full sm:w-auto"
        >
          {CATEGORIES.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                aria-pressed={isActive}
                className={`${category === 'All' ? 'col-span-2' : ''} px-2.5 sm:px-3 py-2 sm:py-1.5 min-h-[40px] sm:min-h-0 text-[11px] sm:text-xs font-mono text-center transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#1F4E3D] ${
                  isActive
                    ? 'bg-[#141413] text-[#FAFAF8]'
                    : 'text-[#575754] hover:text-[#141413]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-[#E5E5E0]">
        {filteredItems.map((item) => (
          <article
            key={item.id}
            className="reveal row group py-7 border-b border-[#E5E5E0] grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-start"
          >
            <div className="lg:col-span-4">
              <div className="flex items-center gap-2 text-xs font-mono text-[#575754] tabular-nums mb-1.5">
                <span className="text-[#141413] font-semibold transition group-hover:translate-x-1 group-hover:text-[#1F4E3D]">{item.index}</span>
                <span aria-hidden="true">·</span>
                <span>{item.period}</span>
              </div>
              <h3 className="font-serif text-lg sm:text-xl font-normal text-[#141413] leading-snug">
                {item.title}
              </h3>
              <p className="mt-1 text-xs font-mono text-[#575754]">
                {item.organization}
              </p>
            </div>

            <div className="lg:col-span-5">
              <p className="text-sm text-[#575754] leading-relaxed">
                {item.summary}
              </p>
            </div>

            <div className="lg:col-span-3 lg:text-right">
              <p className="text-xs font-mono text-[#141413] leading-relaxed">
                {item.technologies.join(' · ')}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
