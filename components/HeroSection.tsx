import React from 'react';
import { ArrowDown, Mail } from 'lucide-react';
import { CONTACT_DETAILS, HERO_CONTENT } from '@/lib/portfolio-data';
import { buttonVariants } from './ui/button';
import HeroCharacter from './HeroCharacter';

export default function HeroSection() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="pt-10 pb-14 sm:pt-20 sm:pb-24 border-b border-[var(--border)]"
    >
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_290px] xl:grid-cols-[minmax(0,1fr)_330px] gap-10 items-center lg:items-end">
        <div className="min-w-0 max-w-3xl">
          <p className="rise text-sm text-[var(--ink-muted)] mb-4 sm:mb-5">
            {HERO_CONTENT.location}
          </p>

          {/* Negative margin offsets Playfair's left side bearing so the V lines up with the copy below */}
          <h1
            id="hero-heading"
            className="rise [animation-delay:90ms] -ml-[0.045em] font-serif text-[40px] sm:text-6xl lg:text-[64px] font-normal tracking-tight text-[var(--ink)] leading-[1.05]"
          >
            {HERO_CONTENT.name}
          </h1>

          <p className="rise [animation-delay:180ms] font-serif text-xl sm:text-3xl font-normal tracking-tight text-[var(--ink-secondary)] leading-[1.25] mt-3 mb-6">
            {HERO_CONTENT.headline}
          </p>

          <p className="rise [animation-delay:270ms] text-base text-[var(--ink-muted)] leading-[1.7] max-w-[60ch] mb-8">
            {HERO_CONTENT.subheadline}
          </p>

          <div className="rise [animation-delay:360ms] flex flex-wrap items-center gap-x-6 gap-y-3">
            <a
              href={CONTACT_DETAILS.emailHref}
              className={buttonVariants({ variant: 'primary', size: 'md', className: 'w-full sm:w-auto' })}
            >
              <Mail strokeWidth={1.75} aria-hidden="true" />
              <span>{HERO_CONTENT.primaryCta}</span>
            </a>

            <a
              href="#projects"
              className={buttonVariants({ variant: 'link', size: 'inline' })}
            >
              <span>{HERO_CONTENT.secondaryCta}</span>
              <ArrowDown strokeWidth={1.75} aria-hidden="true" />
            </a>
          </div>
        </div>

        <HeroCharacter />
      </div>
    </section>
  );
}
