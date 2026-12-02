'use client';

import React, { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { useLanguage } from './LanguageProvider';
import { Tooltip } from './Tooltip';
import { buttonVariants } from './ui/button';

const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;

function cueArrival(target: HTMLElement) {
  target.removeAttribute('data-arrived');
  void target.offsetWidth; // restart the CSS animation when the same section is chosen twice
  target.setAttribute('data-arrived', '');
  setTimeout(() => target.removeAttribute('data-arrived'), 1800);
}

export default function SmoothScroll() {
  const { copy } = useLanguage();
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    let frame = 0;
    const cancel = () => cancelAnimationFrame(frame);

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
      const hash = link?.getAttribute('href');
      const target = hash && hash.length > 1 ? document.getElementById(hash.slice(1)) : null;
      if (!target) return;

      event.preventDefault();
      cancel();
      const from = window.scrollY;
      // Re-read the destination every frame so layout shifts (e.g. the mobile menu closing) don't throw it off
      const destination = () => target.getBoundingClientRect().top + window.scrollY;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const duration = reduced ? 0 : Math.min(1400, 900 + Math.abs(destination() - from) * 0.15);
      const start = performance.now();

      const land = () => {
        history.pushState(null, '', hash);
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
        if (hash !== '#top') cueArrival(target);
      };

      const step = (now: number) => {
        const t = duration ? Math.min(1, (now - start) / duration) : 1;
        window.scrollTo({ top: from + (destination() - from) * easeInOutCubic(t), behavior: 'instant' });
        if (t < 1) frame = requestAnimationFrame(step);
        else land();
      };
      frame = requestAnimationFrame(step);
    };

    const onScroll = () => setShowTop(window.scrollY > window.innerHeight * 0.8);

    document.addEventListener('click', onClick);
    window.addEventListener('scroll', onScroll, { passive: true });
    // Any manual scroll input hands control back to the user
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
    // Enters from scale 0.97 using transform only
    <div
      inert={!showTop}
      className={`fixed right-4 bottom-4 sm:right-6 sm:bottom-6 z-30 transition-[opacity,transform] duration-300 ${
        showTop ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-2 scale-[0.97]'
      }`}
    >
      <Tooltip content={copy.backToTopLabel} side="left">
        <a
          href="#top"
          aria-label={copy.backToTopLabel}
          className={buttonVariants({ variant: 'secondary', size: 'iconLg' })}
        >
          <ArrowUp strokeWidth={1.75} aria-hidden="true" />
        </a>
      </Tooltip>
    </div>
  );
}
