'use client';

import React, { useEffect, useState } from 'react';
import { useLanguage } from './LanguageProvider';
import { Tooltip } from './Tooltip';

const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;

function cueArrival(target: HTMLElement) {
  target.removeAttribute('data-arrived');
  void target.offsetWidth;
  target.setAttribute('data-arrived', '');
  setTimeout(() => target.removeAttribute('data-arrived'), 1800);
}

function ArrowUpIcon() {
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
    >
      <path d="M9 14.5V3.5" />
      <path d="M4.25 8.25L9 3.5L13.75 8.25" />
    </svg>
  );
}

export default function SmoothScroll() {
  const { copy } = useLanguage();
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    let frame = 0;
    const cancel = () => cancelAnimationFrame(frame);

    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
      const hash = link?.getAttribute('href');
      const target = hash && hash.length > 1 ? document.getElementById(hash.slice(1)) : null;
      if (!target) return;

      event.preventDefault();
      cancel();
      const from = window.scrollY;
      // Offset non-top anchors so section headings clear the fixed header.
      const destination = () => {
        if (hash === '#top') return 0;
        const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 72;
        return Math.max(0, target.getBoundingClientRect().top + window.scrollY - margin);
      };
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const duration = reduced ? 0 : Math.min(820, 420 + Math.abs(destination() - from) * 0.12);
      const start = performance.now();

      const land = () => {
        history.pushState(null, '', hash);
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
        if (hash !== '#top') cueArrival(target);
      };

      const step = (now: number) => {
        const t = duration ? Math.min(1, (now - start) / duration) : 1;
        window.scrollTo({
          top: from + (destination() - from) * easeOutCubic(t),
          behavior: 'instant',
        });
        if (t < 1) frame = requestAnimationFrame(step);
        else land();
      };
      frame = requestAnimationFrame(step);
    };

    const onScroll = () => setShowTop(window.scrollY > window.innerHeight * 0.75);

    document.addEventListener('click', onClick);
    window.addEventListener('scroll', onScroll, { passive: true });
    const interrupts = ['wheel', 'touchstart', 'keydown'] as const;
    interrupts.forEach((type) => window.addEventListener(type, cancel, { passive: true }));
    onScroll();

    return () => {
      cancel();
      document.removeEventListener('click', onClick);
      window.removeEventListener('scroll', onScroll);
      interrupts.forEach((type) => window.removeEventListener(type, cancel));
    };
  }, []);

  return (
    <div
      inert={!showTop}
      className={`fixed right-4 sm:right-6 bottom-[max(1rem,env(safe-area-inset-bottom))] sm:bottom-6 z-30 transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        showTop ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-2 scale-[0.97]'
      }`}
    >
      <Tooltip content={copy.backToTopLabel} side="left">
        <a
          href="#top"
          aria-label={copy.backToTopLabel}
          className="inline-flex items-center justify-center size-11 rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--surface-hover)] hover:border-[var(--ink)] active:scale-[0.97] transition-[background-color,border-color,color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)]"
        >
          <ArrowUpIcon />
        </a>
      </Tooltip>
    </div>
  );
}
