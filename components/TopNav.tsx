'use client';

import React, { useEffect, useState } from 'react';
import { Mail, Menu, Moon, Sun, X } from 'lucide-react';
import { motion, useScroll, useSpring } from 'motion/react';
import { CONTACT_DETAILS, type Locale } from '@/lib/portfolio-data';
import { SPRING_SNAPPY, toggleThemeInstant } from '@/lib/motion';
import { cn } from '@/lib/utils';
import { useLanguage } from './LanguageProvider';
import { Tooltip } from './Tooltip';
import { buttonVariants } from './ui/button';

const NAV_HREFS = [
  { href: '#projects', key: 'projects' },
  { href: '#capabilities', key: 'capabilities' },
  { href: '#archive', key: 'archive' },
  { href: '#experience', key: 'experience' },
  { href: '#contact', key: 'contact' },
] as const;

const LOCALES: readonly Locale[] = ['en', 'vi'];

export default function TopNav() {
  const { locale, toggleLocale, copy } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeHref, setActiveHref] = useState('');

  // Velocity-spring reading progress driven purely by GPU scaleX transform
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 280,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    // A thin band across the middle of the viewport decides which section is current
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          const href = `#${entry.target.id}`;
          if (entry.isIntersecting) setActiveHref(href);
          else setActiveHref((current) => (current === href ? '' : current));
        }),
      { rootMargin: '-45% 0px -50% 0px' }
    );
    NAV_HREFS.forEach(({ href }) => {
      const section = document.querySelector(href);
      if (section) observer.observe(section);
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  return (
    <header className="sticky top-0 z-40 bg-[var(--nav-bg)] backdrop-blur-sm border-b border-[var(--border)]">
      <motion.div
        aria-hidden="true"
        style={{ scaleX }}
        className="origin-left absolute left-0 right-0 -bottom-px h-0.5 bg-[var(--accent)] pointer-events-none"
      />
      <div className="max-w-[1120px] mx-auto h-14 px-4 sm:px-8 flex items-center justify-between gap-3 sm:gap-6">
        <a
          href="#top"
          onClick={() => setMobileMenuOpen(false)}
          className="font-serif text-base sm:text-lg font-medium tracking-tight text-[var(--ink)] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
        >
          {copy.hero.name}
        </a>

        <nav
          aria-label={copy.nav.primaryLabel}
          className="hidden md:flex items-center gap-7 text-sm text-[var(--ink-muted)]"
        >
          {NAV_HREFS.slice(0, 4).map((link) => (
            <a
              key={link.href}
              href={link.href}
              aria-current={activeHref === link.href ? 'true' : undefined}
              className="draw-line py-1 hover:text-[var(--ink)] aria-[current]:text-[var(--ink)] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
            >
              {copy.nav.links[link.key]}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <Tooltip content={copy.nav.languageTooltip} side="bottom">
            <button
              type="button"
              onClick={toggleLocale}
              aria-label={copy.nav.languageAriaLabel}
              className="press relative inline-flex items-center h-11 sm:h-9 p-[3px] rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--ink)] text-xs font-medium cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              {LOCALES.map((code) => {
                const active = locale === code;
                return (
                  <span
                    key={code}
                    aria-hidden="true"
                    className={`relative z-10 inline-flex items-center justify-center h-full px-2 rounded-[calc(var(--radius-control)-3px)] transition-colors ${
                      active
                        ? 'text-[var(--accent-fg)] font-semibold'
                        : 'text-[var(--ink-muted)]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="nav-lang-pill"
                        transition={SPRING_SNAPPY}
                        className="absolute inset-0 -z-10 rounded-[calc(var(--radius-control)-3px)] bg-[var(--accent)]"
                      />
                    )}
                    {code.toUpperCase()}
                  </span>
                );
              })}
            </button>
          </Tooltip>

          <Tooltip content={copy.nav.themeTooltip} side="bottom">
            <button
              type="button"
              onClick={() => toggleThemeInstant()}
              aria-label={copy.nav.themeAriaLabel}
              className={cn(
                buttonVariants({ variant: 'secondary', size: 'icon' }),
                'size-11 sm:size-9'
              )}
            >
              <Sun strokeWidth={1.75} className="hidden dark:block" aria-hidden="true" />
              <Moon strokeWidth={1.75} className="block dark:hidden" aria-hidden="true" />
            </button>
          </Tooltip>

          <div className="hidden sm:inline-flex">
            <Tooltip content={CONTACT_DETAILS.email} side="bottom" align="end">
              <a
                href={CONTACT_DETAILS.emailHref}
                className={buttonVariants({ variant: 'primary', size: 'sm' })}
              >
                {copy.nav.emailCta}
              </a>
            </Tooltip>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? copy.nav.closeMenuLabel : copy.nav.openMenuLabel}
            className={cn(
              buttonVariants({ variant: 'secondary', size: 'icon' }),
              'size-11 sm:size-9 md:hidden'
            )}
          >
            {mobileMenuOpen ? (
              <X strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Menu strokeWidth={1.75} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Smooth height: auto via CSS Grid row transition */}
      <div
        id="mobile-nav-drawer"
        data-open={mobileMenuOpen}
        inert={!mobileMenuOpen}
        className="collapsible md:hidden"
      >
        <div className="collapsible-inner">
          <nav
            aria-label={copy.nav.mobileLabel}
            className="border-t border-[var(--border)] bg-[var(--bg)] px-4 pt-2 pb-4 divide-y divide-[var(--border)]"
          >
            {NAV_HREFS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center py-3 min-h-11 text-sm font-medium text-[var(--ink)] hover:text-[var(--accent-text)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
              >
                {copy.nav.links[link.key]}
              </a>
            ))}
            <div className="pt-3 sm:hidden">
              <a
                href={CONTACT_DETAILS.emailHref}
                onClick={() => setMobileMenuOpen(false)}
                className={buttonVariants({
                  variant: 'primary',
                  size: 'md',
                  className: 'w-full',
                })}
              >
                <Mail strokeWidth={1.75} aria-hidden="true" />
                <span>{copy.nav.emailCta}</span>
              </a>
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}
