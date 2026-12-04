'use client';

import { useRef } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { SAKUGA_HERO_SCROLL_DELAY_MS } from '@/lib/sakuga-vfx';
import { useLanguage } from './LanguageProvider';
import { SakugaPrimaryAnchor } from './SakugaButton';

const HeroFlutedGlass = dynamic(() => import('./HeroFlutedGlass'), {
  ssr: false,
});

export default function HeroSection() {
  const { copy } = useLanguage();
  const { hero } = copy;
  const sectionRef = useRef<HTMLElement>(null);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="hero-heading"
      className="relative isolate w-full overflow-x-clip bg-[var(--bg)] border-b border-[var(--border)]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 -z-10 overflow-hidden"
      >
        {/* Instant-LCP static architectural base layer and no-JS fallback */}
        <Image
          src="/assets/hero-studio.webp"
          alt=""
          width={1376}
          height={768}
          priority
          fetchPriority="high"
          sizes="100vw"
          className="w-full h-full object-cover object-[86%_center] sm:object-right opacity-[0.22] dark:opacity-100"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,var(--bg)_0%,color-mix(in_srgb,var(--bg)_95%,transparent)_56%,color-mix(in_srgb,var(--bg)_62%,transparent)_100%)] dark:bg-[linear-gradient(90deg,color-mix(in_srgb,var(--bg)_94%,transparent)_0%,color-mix(in_srgb,var(--bg)_86%,transparent)_68%,color-mix(in_srgb,var(--bg)_70%,transparent)_100%)] sm:dark:bg-[linear-gradient(90deg,color-mix(in_srgb,var(--bg)_88%,transparent)_0%,color-mix(in_srgb,var(--bg)_56%,transparent)_48%,transparent_88%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,color-mix(in_srgb,var(--bg)_92%,transparent)_0%,transparent_22%,transparent_76%,var(--bg)_100%)] dark:bg-[linear-gradient(180deg,color-mix(in_srgb,var(--bg)_72%,transparent)_0%,color-mix(in_srgb,var(--bg)_68%,transparent)_42%,color-mix(in_srgb,var(--bg)_86%,transparent)_76%,var(--bg)_100%)] sm:dark:bg-[linear-gradient(180deg,color-mix(in_srgb,var(--bg)_72%,transparent)_0%,transparent_20%,transparent_76%,var(--bg)_100%)]" />

        <HeroFlutedGlass sectionRef={sectionRef} />
      </div>

      <div className="max-w-[1160px] mx-auto px-4 sm:px-8 pt-28 sm:pt-36 pb-16 sm:pb-24 min-h-dvh flex flex-col justify-end">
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
            <div className="min-w-0 max-w-[52ch]">
              <p className="text-[length:var(--text-body)] text-[var(--ink-secondary)] leading-[1.65]">
                {hero.subheadline}
              </p>
              <p className="mt-4 text-[length:var(--text-sm)] text-[var(--ink-muted)] leading-[1.5]">
                {hero.location} · {hero.currentFocus}
              </p>
            </div>

            <div className="shrink-0">
              <SakugaPrimaryAnchor
                href="#projects"
                scrollDelayMs={SAKUGA_HERO_SCROLL_DELAY_MS}
                wrapperClassName="w-full sm:w-auto"
                className="inline-flex items-center justify-center min-h-12 px-7 rounded-[var(--radius-control)] bg-[var(--accent)] text-[var(--accent-fg)] font-medium text-[length:var(--text-body)] whitespace-nowrap hover:bg-[var(--accent-hover)] transition-[background-color,color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)] w-full sm:w-auto"
              >
                {hero.primaryCta}
              </SakugaPrimaryAnchor>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
