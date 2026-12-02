'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { filterArchiveItems, type ArchiveFilter } from '@/lib/portfolio-data';
import { SPRING_GENTLE, SPRING_SNAPPY } from '@/lib/motion';
import { useLanguage } from './LanguageProvider';
import SectionHeader from './SectionHeader';

const CATEGORIES: readonly ArchiveFilter[] = [
  'All',
  'Automation & AI',
  'Tracking & Web',
  'Data & Cloud',
  'Computer Vision & Web',
];

export default function ArchiveSection() {
  const { locale, copy } = useLanguage();
  const {
    title,
    filterGroupLabel,
    categoryLabels,
    showingPrefix,
    showingConnector,
    items,
  } = copy.archiveSection;

  const [selectedCategory, setSelectedCategory] = useState<ArchiveFilter>('All');
  const [direction, setDirection] = useState<number>(1);
  const contentRef = useRef<HTMLDivElement>(null);
  const [measuredHeight, setMeasuredHeight] = useState<number | 'auto'>('auto');

  const filteredItems = filterArchiveItems(items, selectedCategory);

  const handleSelectCategory = (category: ArchiveFilter) => {
    if (category === selectedCategory) return;
    const prevIdx = CATEGORIES.indexOf(selectedCategory);
    const nextIdx = CATEGORIES.indexOf(category);
    setDirection(nextIdx >= prevIdx ? 1 : -1);
    setSelectedCategory(category);
  };

  // Smooth height: auto when switching between 4 items, 1 item, or EN/VI copy length
  useEffect(() => {
    const el = contentRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setMeasuredHeight(entry.contentRect.height);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [selectedCategory, locale]);

  return (
    <section
      id="archive"
      aria-labelledby="archive-heading"
      className="py-14 sm:py-24 border-b border-[var(--border)]"
    >
      <SectionHeader id="archive-heading" title={title} />

      <div className="reveal flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        {/* Outer radius 8px with 4px padding, so each pill gets 8 - 4 = 4px */}
        <div
          role="group"
          aria-label={filterGroupLabel}
          style={{ '--outer': '8px', '--pad': '4px' } as React.CSSProperties}
          className="grid grid-cols-2 sm:inline-flex sm:flex-wrap items-center gap-1 p-[var(--pad)] rounded-[var(--outer)] border border-[var(--border)] bg-[var(--surface)] w-full sm:w-auto"
        >
          {CATEGORIES.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => handleSelectCategory(category)}
                aria-pressed={isActive}
                className={`press relative ${category === 'All' ? 'col-span-2' : ''} h-11 sm:h-8 px-3 rounded-[calc(var(--outer)-var(--pad))] text-xs font-medium text-center cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[var(--accent)] ${
                  isActive
                    ? 'text-[var(--accent-fg)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="archive-active-pill"
                    transition={SPRING_SNAPPY}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-[calc(var(--outer)-var(--pad))] bg-[var(--accent)]"
                  />
                )}
                <span className="relative z-10">{categoryLabels[category]}</span>
              </button>
            );
          })}
        </div>

        {/* Useful feedback: the count updates and animates when the filter changes */}
        <p aria-live="polite" className="text-sm text-[var(--ink-muted)] tabular-nums">
          {showingPrefix}{' '}
          <motion.span
            key={filteredItems.length}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={SPRING_SNAPPY}
            className="inline-block text-[var(--ink)] font-medium"
          >
            {filteredItems.length}
          </motion.span>{' '}
          {showingConnector} {items.length}
        </p>
      </div>

      <motion.div
        animate={{ height: measuredHeight }}
        transition={SPRING_GENTLE}
        className="border-t border-[var(--border)] overflow-hidden"
      >
        <div ref={contentRef}>
          <AnimatePresence mode="wait" initial={false} custom={direction}>
            <motion.div
              key={selectedCategory}
              custom={direction}
              initial={{ opacity: 0, x: direction * 22, scale: 0.97 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: direction * -16, scale: 0.97 }}
              transition={SPRING_SNAPPY}
            >
              {filteredItems.map((item) => (
                <article
                  key={item.id}
                  className="row py-6 sm:py-7 border-b border-[var(--border)] grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-start"
                >
                  <div className="lg:col-span-4 min-w-0">
                    <p className="text-sm text-[var(--ink-muted)] tabular-nums mb-1">
                      {item.period}
                    </p>
                    <h3 className="font-serif text-lg sm:text-xl font-normal text-[var(--ink)] leading-snug">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm text-[var(--ink-muted)]">
                      {item.organization}
                    </p>
                  </div>

                  <ul className="lg:col-span-5 min-w-0 space-y-1.5 list-disc pl-4 marker:text-[var(--ink-muted)] text-sm text-[var(--ink-secondary)] leading-relaxed">
                    {item.highlights.map((point) => (
                      <li key={point} className="pl-1">
                        {point}
                      </li>
                    ))}
                  </ul>

                  <p className="lg:col-span-3 min-w-0 text-sm text-[var(--ink-muted)] leading-relaxed">
                    {item.technologies.join(', ')}
                  </p>
                </article>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </section>
  );
}
