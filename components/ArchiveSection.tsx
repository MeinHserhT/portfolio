'use client';

import React, { useRef, useState } from 'react';
import { filterArchiveItems, type ArchiveFilter } from '@/lib/portfolio-data';
import { useLanguage } from './LanguageProvider';
import { useSakugaButton } from './SakugaButton';
import SectionHeader from './SectionHeader';

const CATEGORIES: readonly ArchiveFilter[] = [
  'All',
  'Automation & AI',
  'Tracking & Web',
  'Data & Cloud',
  'Computer Vision & Web',
];

export default function ArchiveSection() {
  const { copy } = useLanguage();
  const {
    title,
    filterGroupLabel,
    categoryLabels,
    showingPrefix,
    showingConnector,
    emptyStateTitle,
    emptyStateDescription,
    resetFilterLabel,
    expandLabel,
    collapseLabel,
    items,
  } = copy.archiveSection;

  const [selectedCategory, setSelectedCategory] = useState<ArchiveFilter>('All');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const resetFilterSakugaRef = useSakugaButton<HTMLButtonElement>({
    variant: 'secondary',
  });

  const filteredItems = filterArchiveItems(items, selectedCategory);
  const activeTabIndex = Math.max(0, CATEGORIES.indexOf(selectedCategory));

  const handleSelectCategory = (category: ArchiveFilter) => {
    setSelectedCategory(category);
  };

  const handleTabKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null;

    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIndex = (index + 1) % CATEGORIES.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIndex = (index - 1 + CATEGORIES.length) % CATEGORIES.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = CATEGORIES.length - 1;
    }

    if (nextIndex === null) return;

    event.preventDefault();
    setSelectedCategory(CATEGORIES[nextIndex]);
    tabRefs.current[nextIndex]?.focus();
  };

  const toggleRow = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      id="archive"
      aria-labelledby="archive-heading"
      className="py-16 sm:py-24 border-b border-[var(--border)]"
    >
      <SectionHeader id="archive-heading" title={title} />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div className="max-w-full overflow-x-auto pb-1 md:pb-0">
          <div
            role="tablist"
            aria-label={filterGroupLabel}
            className="inline-flex items-stretch rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--surface)] divide-x divide-[var(--border)] overflow-hidden"
          >
            {CATEGORIES.map((category, index) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  ref={(el) => {
                    tabRefs.current[index] = el;
                  }}
                  id={`archive-tab-${index}`}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls="archive-ledger-panel"
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => handleSelectCategory(category)}
                  onKeyDown={(event) => handleTabKeyDown(event, index)}
                  className={`min-h-[44px] px-4 py-2 text-[length:var(--text-sm)] whitespace-nowrap shrink-0 ui-ease transition-[color,background-color] duration-300 ease-[var(--ease-out-smooth)] focus-visible:outline-2 focus-visible:-outline-offset-2 ${
                    isActive
                      ? 'bg-[var(--accent)] text-[var(--accent-fg)] font-semibold focus-visible:outline-current'
                      : 'bg-transparent text-[var(--ink-secondary)] font-medium hover:bg-[var(--surface-hover)] hover:text-[var(--ink)] active:bg-[var(--surface-subtle)] focus-visible:outline-[var(--accent-text)]'
                  }`}
                >
                  {categoryLabels[category]}
                </button>
              );
            })}
          </div>
        </div>

        <p
          aria-live="polite"
          className="text-[length:var(--text-sm)] text-[var(--ink-muted)] tabular-nums shrink-0"
        >
          {showingPrefix}{' '}
          <span className="font-semibold text-[var(--ink)]">{filteredItems.length}</span>{' '}
          {showingConnector} {items.length}
        </p>
      </div>

      <div
        id="archive-ledger-panel"
        role="tabpanel"
        aria-labelledby={`archive-tab-${activeTabIndex}`}
      >
        {filteredItems.length === 0 ? (
          <div className="py-10 px-6 border-y border-[var(--border)] bg-[var(--surface)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1 max-w-[55ch]">
              <h3 className="font-display font-semibold text-[length:var(--text-body)] text-[var(--ink)]">
                {emptyStateTitle}
              </h3>
              <p className="text-[length:var(--text-body)] text-[var(--ink-secondary)]">
                {emptyStateDescription}
              </p>
            </div>
            <button
              ref={resetFilterSakugaRef}
              type="button"
              onClick={() => handleSelectCategory('All')}
              className="min-h-[44px] px-4 py-2 rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg)] text-[length:var(--text-sm)] font-medium text-[var(--ink)] hover:bg-[var(--surface-hover)] active:bg-[var(--surface-subtle)] touch-manipulation select-none will-change-transform transition-[background-color,border-color,color] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)]"
            >
              {resetFilterLabel}
            </button>
          </div>
        ) : (
          <div className="border-t border-[var(--border)]">
            {filteredItems.map((item) => {
              const isOpen = Boolean(expandedIds[item.id]);
              const buttonId = `archive-trigger-${item.id}`;
              const panelId = `archive-panel-${item.id}`;

              return (
                <article key={item.id} className="border-b border-[var(--border)]">
                  <h3 className="m-0">
                    <button
                      id={buttonId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggleRow(item.id)}
                      className="group w-full min-h-[56px] py-4 sm:py-5 px-2 sm:px-4 grid grid-cols-[1fr_auto] md:grid-cols-12 gap-x-4 gap-y-1 items-center text-left bg-transparent hover:bg-[var(--surface-hover)] active:bg-[var(--surface-subtle)] transition-[background-color,color] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--accent-text)]"
                    >
                      <span className="md:col-span-6 min-w-0 font-display font-semibold text-[length:var(--text-body)] text-[var(--ink)] group-hover:text-[var(--accent-text)] transition-[color] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]">
                        {item.title}
                      </span>

                      <span className="col-start-1 md:col-start-auto md:col-span-3 min-w-0 text-[length:var(--text-sm)] text-[var(--ink-secondary)]">
                        {item.organization}
                      </span>

                      <span className="col-start-1 md:col-start-auto md:col-span-2 min-w-0 text-[length:var(--text-sm)] text-[var(--ink-muted)] tabular-nums md:text-right">
                        {item.period}
                      </span>

                      <span className="sr-only">
                        , {isOpen ? collapseLabel : expandLabel}
                      </span>

                      <span
                        aria-hidden="true"
                        className="row-start-1 col-start-2 md:row-start-auto md:col-start-auto md:col-span-1 justify-self-end inline-flex items-center justify-center size-8 rounded-[var(--radius-control)] border border-[var(--border-strong)] text-[var(--ink-secondary)] group-hover:border-[var(--accent-text)] group-hover:text-[var(--accent-text)] ui-ease transition-[color,border-color] duration-200 ease-[var(--ease-out-smooth)]"
                      >
                        <svg
                          viewBox="0 0 16 16"
                          width="14"
                          height="14"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="square"
                        >
                          <path d="M3 8h10" />
                          <path
                            d="M8 3v10"
                            className={`origin-center ui-ease transition-[transform,opacity] duration-300 ease-[var(--ease-out-smooth)] ${
                              isOpen ? 'scale-y-0 opacity-0' : 'scale-y-100 opacity-100'
                            }`}
                          />
                        </svg>
                      </span>
                    </button>
                  </h3>

                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    className="collapsible ui-ease"
                    data-open={isOpen}
                  >
                    <div className="collapsible-inner ui-ease">
                      <div className="px-2 sm:px-4 pb-6 pt-1">
                        <ul className="space-y-2 list-disc pl-5 marker:text-[var(--accent-text)] text-[length:var(--text-body)] text-[var(--ink-secondary)] leading-relaxed max-w-[65ch]">
                          {item.highlights.map((point) => (
                            <li key={point} className="pl-1">
                              {point}
                            </li>
                          ))}
                        </ul>

                        <p className="mt-4 text-[length:var(--text-sm)] text-[var(--ink-muted)]">
                          {item.technologies.join(' · ')}
                        </p>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
