'use client';

import React, { useCallback, useEffect, useRef } from 'react';
import {
  attachSakugaButton,
  type SakugaButtonVariant,
} from '@/lib/sakuga-vfx';

interface UseSakugaButtonOptions {
  variant?: SakugaButtonVariant;
  fixed?: boolean;
}

/**
 * Callback ref that attaches Sakuga VFX spring physics and drawn Canvas 2D
 * effects directly to an existing <button> or <a> without extra wrapper DOM.
 */
export function useSakugaButton<T extends HTMLElement>({
  variant = 'secondary',
  fixed = false,
}: UseSakugaButtonOptions = {}) {
  const cleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      cleanupRef.current?.();
      cleanupRef.current = null;
    };
  }, []);

  return useCallback(
    (node: T | null) => {
      cleanupRef.current?.();
      cleanupRef.current = null;
      if (node) {
        cleanupRef.current = attachSakugaButton(node, { variant, fixed });
      }
    },
    [variant, fixed]
  );
}

export interface SakugaPrimaryAnchorProps
  extends React.ComponentPropsWithoutRef<'a'> {
  wrapperClassName?: string;
  /** Optional delay (ms) read by SmoothScroll so the impact hit lands before scrolling. */
  scrollDelayMs?: number;
}

/**
 * Primary CTA link enhanced with the full Sakuga VFX impact sequence
 * (behind-the-button burst canvas + front-overlay shards, puffs, ticks, and smoke rings).
 */
export function SakugaPrimaryAnchor({
  wrapperClassName,
  scrollDelayMs,
  className,
  children,
  ...rest
}: SakugaPrimaryAnchorProps) {
  const anchorRef = useRef<HTMLAnchorElement>(null);
  const backCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = anchorRef.current;
    if (!el) return;
    return attachSakugaButton(el, {
      variant: 'primary',
      backCanvas: backCanvasRef.current,
    });
  }, []);

  return (
    <span className={`relative isolate inline-flex${wrapperClassName ? ` ${wrapperClassName}` : ''}`}>
      <canvas
        ref={backCanvasRef}
        aria-hidden="true"
        className="sakuga-back-canvas"
      />
      <a
        ref={anchorRef}
        data-sakuga-scroll-delay={scrollDelayMs ? String(scrollDelayMs) : undefined}
        className={`relative z-10 touch-manipulation select-none will-change-transform${
          className ? ` ${className}` : ''
        }`}
        {...rest}
      >
        {children}
      </a>
    </span>
  );
}
