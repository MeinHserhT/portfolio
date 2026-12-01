'use client';

import React, { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;

function cueArrival(target: HTMLElement) {
  target.removeAttribute('data-arrived');
  void target.offsetWidth; // restart the CSS animation when the same section is chosen twice
  target.setAttribute('data-arrived', '');
  setTimeout(() => target.removeAttribute('data-arrived'), 1800);
}

export default function SmoothScroll() {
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
    // .sweep forces position: relative, so the fixed positioning lives on this wrapper
    <div
      inert={!showTop}
      className={`fixed right-4 bottom-4 sm:right-6 sm:bottom-6 z-30 transition-[opacity,translate] duration-300 ${
        showTop ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
      }`}
    >
      <a
        href="#top"
        aria-label="Back to top"
        className="sweep [--sweep:#141413] inline-flex items-center justify-center w-11 h-11 border border-[#E5E5E0] bg-white text-[#141413] hover:text-white hover:border-[#141413] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F4E3D]"
      >
        <ArrowUp className="w-4 h-4" aria-hidden="true" />
      </a>
    </div>
  );
}
