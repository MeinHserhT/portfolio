'use client';

import React, { useEffect, useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { motion, useScroll, useSpring } from 'motion/react';
import { CONTACT_DETAILS } from '@/lib/portfolio-data';
import { toggleThemeInstant } from '@/lib/motion';
import { Tooltip } from './Tooltip';
import { buttonVariants } from './ui/button';

const NAV_LINKS = [
  { href: '#projects', label: 'Projects' },
  { href: '#capabilities', label: 'Capabilities' },
  { href: '#archive', label: 'Archive' },
  { href: '#experience', label: 'Experience' },
  { href: '#contact', label: 'Contact' },
];

export default function TopNav() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeHref, setActiveHref] = useState('');

  // Hack #9 + #6: Velocity-spring reading progress driven purely by GPU scaleX transform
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
    NAV_LINKS.forEach(({ href }) => {
      const section = document.querySelector(href);
      if (section) observer.observe(section);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-[var(--nav-bg)] backdrop-blur-sm border-b border-[var(--border)]">
      <motion.div
        aria-hidden="true"
        style={{ scaleX }}
        className="origin-left absolute left-0 right-0 -bottom-px h-0.5 bg-[var(--accent)] pointer-events-none"
      />
      <div className="max-w-[1120px] mx-auto h-14 px-4 sm:px-8 flex items-center justify-between gap-4 sm:gap-8">
        <a
          href="#top"
          onClick={() => setMobileMenuOpen(false)}
          className="font-serif text-base sm:text-lg font-medium tracking-tight text-[var(--ink)] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
        >
          Vo Ngoc Minh
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm text-[var(--ink-muted)]"
        >
          {NAV_LINKS.slice(0, 4).map((link) => (
            <a
              key={link.href}
              href={link.href}
              aria-current={activeHref === link.href ? 'true' : undefined}
              className="draw-line py-1 hover:text-[var(--ink)] aria-[current]:text-[var(--ink)] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <Tooltip content="Switch light or dark theme" side="bottom">
            <button
              type="button"
              onClick={() => toggleThemeInstant()}
              aria-label="Toggle light or dark theme"
              className={buttonVariants({ variant: 'secondary', size: 'icon' })}
            >
              <Sun strokeWidth={1.75} className="hidden dark:block" aria-hidden="true" />
              <Moon strokeWidth={1.75} className="block dark:hidden" aria-hidden="true" />
            </button>
          </Tooltip>

          <Tooltip content={CONTACT_DETAILS.email} side="bottom" align="end">
            <a
              href={CONTACT_DETAILS.emailHref}
              className={buttonVariants({ variant: 'primary', size: 'sm' })}
            >
              Email Minh
            </a>
          </Tooltip>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className={buttonVariants({ variant: 'secondary', size: 'icon', className: 'md:hidden' })}
          >
            {mobileMenuOpen ? (
              <X strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Menu strokeWidth={1.75} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Hack #5: Smooth height: auto via CSS Grid row transition */}
      <div
        id="mobile-nav-drawer"
        data-open={mobileMenuOpen}
        inert={!mobileMenuOpen}
        className="collapsible md:hidden"
      >
        <div className="collapsible-inner">
          <nav
            aria-label="Mobile navigation"
            className="border-t border-[var(--border)] bg-[var(--bg)] px-4 py-2 divide-y divide-[var(--border)]"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center py-3 min-h-11 text-sm font-medium text-[var(--ink)] hover:text-[var(--accent-text)] transition-colors focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
}
