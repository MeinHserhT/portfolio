'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { getHomePath } from '@/lib/i18n-routes';
import { type Locale } from '@/lib/portfolio-data';
import { toggleThemeInstant } from '@/lib/motion';
import { useLanguage } from './LanguageProvider';
import { useSakugaButton } from './SakugaButton';
import { Tooltip } from './Tooltip';

const NAV_HREFS = [
  { href: '#projects', key: 'projects' },
  { href: '#tracking-lab', key: 'trackingLab' },
  { href: '#capabilities', key: 'capabilities' },
  { href: '#experience', key: 'experience' },
  { href: '#contact', key: 'contact' },
] as const;

const LOCALES: readonly Locale[] = ['en', 'vi'];

function SunIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="square"
      aria-hidden="true"
      className="absolute inset-0 ui-ease theme-icon transition-[opacity,transform] duration-300 ease-[var(--ease-out-smooth)] opacity-0 -rotate-45 scale-75 dark:opacity-100 dark:rotate-0 dark:scale-100"
    >
      <circle cx="9" cy="9" r="3.25" />
      <path d="M9 1.75V3.5M9 14.5V16.25M1.75 9H3.5M14.5 9H16.25M3.87 3.87L5.1 5.1M12.9 12.9L14.13 14.13M14.13 3.87L12.9 5.1M5.1 12.9L3.87 14.13" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      className="absolute inset-0 ui-ease theme-icon transition-[opacity,transform] duration-300 ease-[var(--ease-out-smooth)] opacity-100 rotate-0 scale-100 dark:opacity-0 dark:rotate-45 dark:scale-75"
    >
      <path d="M14.75 10.65A5.75 5.75 0 0 1 7.35 3.25a5.75 5.75 0 1 0 7.4 7.4Z" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="square"
      aria-hidden="true"
    >
      <path d="M2 4.5H14M2 8H14M2 11.5H14" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="square"
      aria-hidden="true"
    >
      <path d="M3.5 3.5L12.5 12.5M12.5 3.5L3.5 12.5" />
    </svg>
  );
}

export default function TopNav() {
  const { locale, toggleLocale, copy } = useLanguage();
  const pathname = usePathname() || '/';
  const homePath = getHomePath(locale);
  const isHomeRoute = pathname === '/' || pathname === '/vi';

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeHref, setActiveHref] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const [isDark, setIsDark] = useState(true);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const langSakugaRef = useSakugaButton<HTMLButtonElement>({
    variant: 'secondary',
    fixed: true,
  });
  const themeSakugaRef = useSakugaButton<HTMLButtonElement>({
    variant: 'secondary',
    fixed: true,
  });
  const menuSakugaRef = useSakugaButton<HTMLButtonElement>({
    variant: 'secondary',
    fixed: true,
  });

  const setMenuButtonRef = useCallback(
    (node: HTMLButtonElement | null) => {
      menuTriggerRef.current = node;
      menuSakugaRef(node);
    },
    [menuSakugaRef]
  );

  const closeMenu = useCallback((restoreFocus: boolean) => {
    setMobileMenuOpen(false);
    if (restoreFocus) {
      requestAnimationFrame(() => {
        menuTriggerRef.current?.focus();
      });
    }
  }, []);

  useEffect(() => {
    const syncTheme = () => {
      setIsDark(document.documentElement.classList.contains('dark'));
    };
    syncTheme();
    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let rafId = 0;

    const updateScrollState = () => {
      rafId = 0;
      const y = window.scrollY;
      setScrolled(y > 24);
      const bar = progressBarRef.current;
      if (bar) {
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        const progress = maxScroll > 0 ? Math.min(1, Math.max(0, y / maxScroll)) : 0;
        bar.style.transform = `scaleX(${progress})`;
      }
    };

    const scheduleUpdate = () => {
      if (rafId === 0) {
        rafId = requestAnimationFrame(updateScrollState);
      }
    };

    updateScrollState();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    return () => {
      if (rafId !== 0) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, [pathname]);

  useEffect(() => {
    if (!isHomeRoute) return;

    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          const href = `#${entry.target.id}`;
          if (entry.isIntersecting) setActiveHref(href);
          else setActiveHref((current) => (current === href ? '' : current));
        }),
      { rootMargin: '-40% 0px -50% 0px' }
    );
    NAV_HREFS.forEach(({ href }) => {
      const section = document.querySelector(href);
      if (section) observer.observe(section);
    });
    return () => observer.disconnect();
  }, [isHomeRoute, pathname]);

  const effectiveActiveHref = isHomeRoute ? activeHref : '';

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeMenu(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen, closeMenu]);

  const handleToggleTheme = () => {
    const nextDark = toggleThemeInstant();
    setIsDark(nextDark);
  };

  const menuText = copy.nav.menuButtonLabel || 'Menu';
  const closeText = copy.nav.closeButtonLabel || (locale === 'vi' ? 'Đóng' : 'Close');
  const headerElevated = scrolled || mobileMenuOpen || !isHomeRoute;

  const brandClass =
    'inline-flex items-center min-h-11 font-display font-bold text-[1.0625rem] sm:text-[1.125rem] tracking-[-0.02em] leading-none text-[var(--ink)] hover:text-[var(--accent-text)] whitespace-nowrap shrink-0 transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-text)]';

  return (
    <>
      <header
        className={`print:hidden fixed top-0 inset-x-0 z-40 ui-ease transition-[background-color,border-color] duration-300 ease-[var(--ease-out-smooth)] ${
          headerElevated
            ? 'bg-[var(--nav-scrolled)] border-b border-[var(--border)]'
            : 'bg-transparent border-b border-transparent'
        }`}
      >
        <div
          ref={progressBarRef}
          aria-hidden="true"
          style={{ transform: 'scaleX(0)' }}
          className={`origin-left absolute left-0 right-0 -bottom-px h-[2px] bg-[var(--accent)] pointer-events-none transition-[transform,opacity] duration-100 ease-out motion-reduce:transition-none ${
            scrolled ? 'opacity-100' : 'opacity-0'
          }`}
        />

        <div className="max-w-[1160px] mx-auto h-16 px-4 sm:px-8 flex items-center justify-between gap-2 sm:gap-6">
          {isHomeRoute ? (
            <a href="#top" onClick={() => setMobileMenuOpen(false)} className={brandClass}>
              {copy.hero.name}
            </a>
          ) : (
            <Link href={homePath} onClick={() => setMobileMenuOpen(false)} className={brandClass}>
              {copy.hero.name}
            </Link>
          )}

          <nav
            aria-label={copy.nav.primaryLabel}
            className="hidden md:flex items-center gap-6 lg:gap-7 text-[length:var(--text-sm)] font-medium text-[var(--ink-secondary)]"
          >
            {NAV_HREFS.map((link) => {
              const isActive = effectiveActiveHref === link.href;
              const navLinkClass = `relative py-2 whitespace-nowrap shrink-0 transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-text)] after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:origin-left after:transition-transform after:duration-200 after:ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isActive
                  ? 'text-[var(--ink)] after:bg-[var(--accent-text)] after:scale-x-100'
                  : 'after:bg-[var(--ink)] after:scale-x-0 hover:after:scale-x-100'
              }`;

              if (isHomeRoute || link.href === '#contact') {
                return (
                  <a
                    key={link.href}
                    href={link.href}
                    aria-current={isActive ? 'location' : undefined}
                    className={navLinkClass}
                  >
                    {copy.nav.links[link.key]}
                  </a>
                );
              }

              return (
                <Link key={link.href} href={`${homePath}${link.href}`} className={navLinkClass}>
                  {copy.nav.links[link.key]}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <Tooltip content={copy.nav.languageTooltip} side="bottom">
              <button
                ref={langSakugaRef}
                type="button"
                onClick={toggleLocale}
                aria-label={copy.nav.languageAriaLabel}
                aria-pressed={locale === 'vi'}
                className="group relative inline-grid grid-cols-2 items-center min-h-11 p-[3px] rounded-[var(--radius-control)] bg-transparent text-[length:var(--text-sm)] font-medium shrink-0 touch-manipulation select-none will-change-transform ui-ease transition-[background-color] duration-200 ease-[var(--ease-out-smooth)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)]"
              >
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute top-[3px] bottom-[3px] left-[3px] w-[calc(50%-3px)] rounded-[2px] bg-[var(--accent)] ui-ease transition-transform duration-300 ease-[var(--ease-out-smooth)] ${
                    locale === 'vi' ? 'translate-x-full' : 'translate-x-0'
                  }`}
                />
                {LOCALES.map((code) => {
                  const active = locale === code;
                  return (
                    <span
                      key={code}
                      aria-hidden="true"
                      className={`relative z-10 inline-flex items-center justify-center h-9 px-1.5 sm:px-2.5 rounded-[2px] ui-ease transition-colors duration-200 ease-[var(--ease-out-smooth)] ${
                        active
                          ? 'text-[var(--accent-fg)] font-semibold'
                          : 'text-[var(--ink-secondary)] group-hover:text-[var(--ink)]'
                      }`}
                    >
                      {code.toUpperCase()}
                    </span>
                  );
                })}
              </button>
            </Tooltip>

            <Tooltip content={copy.nav.themeTooltip} side="bottom" align="end">
              <button
                ref={themeSakugaRef}
                type="button"
                onClick={handleToggleTheme}
                aria-label={copy.nav.themeAriaLabel}
                aria-pressed={isDark}
                className="inline-flex items-center justify-center min-h-11 min-w-11 rounded-[var(--radius-control)] bg-transparent text-[var(--ink)] hover:bg-[var(--surface-hover)] touch-manipulation select-none will-change-transform ui-ease transition-[background-color,color] duration-200 ease-[var(--ease-out-smooth)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)]"
              >
                <span className="relative inline-flex items-center justify-center size-[18px]">
                  <SunIcon />
                  <MoonIcon />
                </span>
              </button>
            </Tooltip>

            <button
              ref={setMenuButtonRef}
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-panel"
              aria-label={mobileMenuOpen ? copy.nav.closeMenuLabel : copy.nav.openMenuLabel}
              className="md:hidden inline-flex items-center justify-center gap-1.5 min-h-11 px-2.5 rounded-[var(--radius-control)] bg-transparent text-[var(--ink)] text-[length:var(--text-sm)] font-medium hover:bg-[var(--surface-hover)] touch-manipulation select-none will-change-transform ui-ease transition-[background-color,color] duration-200 ease-[var(--ease-out-smooth)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)]"
            >
              {mobileMenuOpen ? <CloseIcon /> : <MenuIcon />}
              <span>{mobileMenuOpen ? closeText : menuText}</span>
            </button>
          </div>
        </div>

        <div
          id="mobile-nav-panel"
          data-open={mobileMenuOpen}
          inert={!mobileMenuOpen}
          className="collapsible ui-ease md:hidden"
        >
          <div className="collapsible-inner ui-ease">
            <nav
              aria-label={copy.nav.mobileLabel}
              className="border-t border-[var(--border)] bg-[var(--bg)] px-4 pt-2 pb-5 divide-y divide-[var(--border)]"
            >
              {NAV_HREFS.map((link) => {
                const isActive = effectiveActiveHref === link.href;
                const mobileLinkClass = `flex items-center justify-between py-3.5 min-h-12 text-[length:var(--text-body)] font-medium transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)] ${
                  isActive
                    ? 'text-[var(--ink)] pl-3 border-l-2 border-l-[var(--accent-text)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink)]'
                }`;

                if (isHomeRoute || link.href === '#contact') {
                  return (
                    <a
                      key={link.href}
                      href={link.href}
                      aria-current={isActive ? 'location' : undefined}
                      onClick={() => closeMenu(false)}
                      className={mobileLinkClass}
                    >
                      <span>{copy.nav.links[link.key]}</span>
                    </a>
                  );
                }

                return (
                  <Link
                    key={link.href}
                    href={`${homePath}${link.href}`}
                    onClick={() => closeMenu(false)}
                    className={mobileLinkClass}
                  >
                    <span>{copy.nav.links[link.key]}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      </header>

      <div
        aria-hidden="true"
        onClick={() => closeMenu(true)}
        className={`print:hidden fixed inset-x-0 top-16 bottom-0 z-30 bg-black/55 md:hidden ui-ease transition-opacity duration-300 ease-[var(--ease-out-smooth)] ${
          mobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />
    </>
  );
}
