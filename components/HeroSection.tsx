'use client';

import { useRef } from 'react';
import dynamic from 'next/dynamic';
import { SAKUGA_HERO_SCROLL_DELAY_MS } from '@/lib/sakuga-vfx';
import CanvasErrorBoundary from './CanvasErrorBoundary';
import { useLanguage } from './LanguageProvider';
import { SakugaPrimaryAnchor } from './SakugaButton';

const ASCIIWake = dynamic(() => import('./ASCIIWake'), {
  ssr: false,
});

export default function HeroSection() {
  const { copy } = useLanguage();
  const { hero } = copy;
  const sectionRef = useRef<HTMLElement>(null);
  const focusParts = hero.currentFocus.split(' · ');
  const primaryMetaLine =
    focusParts.length > 1
      ? `${hero.location} · ${focusParts[0]}`
      : hero.location;
  const secondaryMetaLine =
    focusParts.length > 1
      ? focusParts.slice(1).join(' · ')
      : hero.currentFocus;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="hero-heading"
      className="hero-section relative isolate w-full overflow-x-clip bg-[var(--bg)] border-b border-[var(--border)]"
    >
      <div
        aria-hidden="true"
        className="print:hidden pointer-events-none select-none absolute inset-0 -z-10 overflow-hidden"
      >
        <CanvasErrorBoundary>
          <ASCIIWake sectionRef={sectionRef} />
        </CanvasErrorBoundary>
      </div>

      <div className="hero-inner max-w-[1160px] mx-auto px-4 sm:px-8 pt-28 sm:pt-36 pb-16 sm:pb-24 lg:pt-36 lg:pb-10 min-h-svh flex flex-col justify-end lg:justify-center">
        <div className="w-full">
          <h1
            id="hero-heading"
            className="rise font-display font-bold tracking-[-0.035em] leading-[0.95] text-[clamp(2.75rem,6.8vw,5.75rem)] text-[var(--ink)] max-w-[14ch]"
          >
            {hero.headline}
          </h1>

          <div
            aria-hidden="true"
            className="rise [animation-delay:80ms] mt-7 sm:mt-9 flex items-center"
          >
            <span className="h-[2px] w-16 sm:w-20 bg-[var(--accent)] shrink-0" />
            <span className="h-px flex-1 max-w-[260px] bg-[var(--border)]" />
          </div>

          <div className="rise [animation-delay:140ms] mt-7 sm:mt-9 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
            <div className="min-w-0">
              <p className="max-w-[52ch] text-[length:var(--text-body)] text-[var(--ink-secondary)] leading-[1.65]">
                {hero.subheadline}
              </p>
              <p className="mt-4 text-[length:var(--text-sm)] text-[var(--ink-muted)] leading-[1.5]">
                <span className="block sm:inline">{primaryMetaLine}</span>
                <span className="hidden sm:inline" aria-hidden="true">
                  {' · '}
                </span>
                <span className="block sm:inline">{secondaryMetaLine}</span>
              </p>
            </div>

            <div className="print:hidden shrink-0 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <SakugaPrimaryAnchor
                href="#projects"
                scrollDelayMs={SAKUGA_HERO_SCROLL_DELAY_MS}
                wrapperClassName="w-full sm:w-auto"
                className="inline-flex items-center justify-center min-h-12 px-7 rounded-[var(--radius-control)] bg-[var(--accent)] text-[var(--accent-fg)] font-medium text-[length:var(--text-body)] whitespace-nowrap hover:bg-[var(--accent-hover)] transition-[background-color,color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)] w-full sm:w-auto"
              >
                {hero.primaryCta}
              </SakugaPrimaryAnchor>

              <a
                href="#contact"
                className="inline-flex items-center justify-center min-h-12 px-6 rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg)]/85 text-[var(--ink)] font-medium text-[length:var(--text-body)] whitespace-nowrap hover:bg-[var(--surface-hover)] hover:border-[var(--ink)] transition-[background-color,border-color,color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)] w-full sm:w-auto"
              >
                {hero.secondaryCta}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
