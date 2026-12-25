'use client';

import React, { useEffect, useState } from 'react';
import {
  clampScrollDestination,
  computeScrollDuration,
  easeInOutCubic,
  parseAnchorScrollDelay,
} from '@/lib/motion';
import { useLanguage } from './LanguageProvider';
import { useSakugaButton } from './SakugaButton';
import { Tooltip } from './Tooltip';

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
  const backToTopSakugaRef = useSakugaButton<HTMLAnchorElement>({
    variant: 'secondary',
    fixed: true,
  });

  useEffect(() => {
    let frame = 0;
    let delayTimer = 0;
    let cueTimer = 0;
    let arrivedTarget: HTMLElement | null = null;
    const root = document.documentElement;

    const clearArrivalCue = () => {
      if (cueTimer) {
        window.clearTimeout(cueTimer);
        cueTimer = 0;
      }
      if (arrivedTarget) {
        arrivedTarget.removeAttribute('data-arrived');
        arrivedTarget = null;
      }
    };

    const cueArrival = (target: HTMLElement) => {
      clearArrivalCue();
      void target.offsetWidth;
      target.setAttribute('data-arrived', '');
      arrivedTarget = target;
      cueTimer = window.setTimeout(() => {
        target.removeAttribute('data-arrived');
        if (arrivedTarget === target) arrivedTarget = null;
        cueTimer = 0;
      }, 1800);
    };

    const stopScroll = () => {
      if (delayTimer) {
        window.clearTimeout(delayTimer);
        delayTimer = 0;
      }
      if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
      if (root.style.scrollBehavior === 'auto') {
        root.style.removeProperty('scroll-behavior');
      }
    };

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
      const targetEl = event.target instanceof Element ? event.target : null;
      const link = targetEl?.closest<HTMLAnchorElement>('a[href^="#"]');
      const hash = link?.getAttribute('href');
      const target = hash && hash.length > 1 ? document.getElementById(hash.slice(1)) : null;
      if (!link || !target) return;

      event.preventDefault();
      stopScroll();

      // Offset non-top anchors so section headings clear the fixed header, clamped to maxScroll.
      const destination = () => {
        if (hash === '#top') return 0;
        const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 72;
        return clampScrollDestination(
          target.getBoundingClientRect().top + window.scrollY - margin,
          root.scrollHeight,
          window.innerHeight
        );
      };

      const land = () => {
        stopScroll();
        if (window.location.hash !== hash) {
          history.pushState(null, '', hash);
        }
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
        if (hash !== '#top') cueArrival(target);
      };

      const beginScroll = () => {
        delayTimer = 0;
        const from = window.scrollY;
        const duration = computeScrollDuration(destination() - from);

        // Override html.scroll-smooth while rAF drives each frame so browsers never double-smooth.
        root.style.scrollBehavior = 'auto';

        if (duration === 0) {
          window.scrollTo(0, destination());
          land();
          return;
        }

        let start: number | null = null;

        const step = (now: number) => {
          if (start === null) start = now;
          const elapsed = Math.max(0, now - start);
          const t = Math.min(1, elapsed / duration);
          window.scrollTo(0, from + (destination() - from) * easeInOutCubic(t));
          if (t < 1) {
            frame = requestAnimationFrame(step);
          } else {
            land();
          }
        };
        frame = requestAnimationFrame(step);
      };

      const delayMs = parseAnchorScrollDelay(link.dataset.sakugaScrollDelay);
      if (delayMs > 0) {
        delayTimer = window.setTimeout(beginScroll, delayMs);
      } else {
        beginScroll();
      }
    };

    const onScroll = () => setShowTop(window.scrollY > window.innerHeight * 0.75);

    document.addEventListener('click', onClick);
    window.addEventListener('scroll', onScroll, { passive: true });
    const interrupts = ['wheel', 'touchstart', 'keydown'] as const;
    interrupts.forEach((type) => window.addEventListener(type, stopScroll, { passive: true }));
    onScroll();

    return () => {
      stopScroll();
      clearArrivalCue();
      document.removeEventListener('click', onClick);
      window.removeEventListener('scroll', onScroll);
      interrupts.forEach((type) => window.removeEventListener(type, stopScroll));
    };
  }, []);

  return (
    <div
      inert={!showTop}
      className={`print:hidden fixed right-4 sm:right-6 bottom-[max(1rem,env(safe-area-inset-bottom))] sm:bottom-6 z-30 ui-ease transition-[opacity,transform] duration-300 ease-[var(--ease-out-smooth)] ${
        showTop ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-2 scale-[0.96]'
      }`}
    >
      <Tooltip content={copy.backToTopLabel} side="left">
        <a
          ref={backToTopSakugaRef}
          href="#top"
          aria-label={copy.backToTopLabel}
          className="inline-flex items-center justify-center size-11 rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--surface-hover)] hover:border-[var(--ink)] touch-manipulation select-none will-change-transform transition-[background-color,border-color,color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)]"
        >
          <ArrowUpIcon />
        </a>
      </Tooltip>
    </div>
  );
}
