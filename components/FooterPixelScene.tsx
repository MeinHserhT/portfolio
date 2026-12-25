'use client';

import type React from 'react';
import { useEffect, useRef } from 'react';
import {
  STATIC_SCENE_TIME,
  ensureFooterSceneAssets,
  renderFooterPixelScene,
  type FooterSceneMetrics,
} from '@/lib/footer-pixel-scene';

const REDUCED_MOTION_TIME_SCALE = 0.45;

export interface FooterPixelSceneProps {
  footerRef: React.RefObject<HTMLElement | null>;
  contactGridRef: React.RefObject<HTMLDivElement | null>;
  colophonRef: React.RefObject<HTMLDivElement | null>;
  paused: boolean;
}

export default function FooterPixelScene({
  footerRef,
  contactGridRef,
  colophonRef,
  paused,
}: FooterPixelSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  const controlsRef = useRef<{ syncPlayback: () => void } | null>(null);

  useEffect(() => {
    pausedRef.current = paused;
    controlsRef.current?.syncPlayback();
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const footer = footerRef.current;
    if (!canvas || !footer) return;

    const displayCtx = canvas.getContext('2d');
    if (!displayCtx) return;

    const bufferCanvas = document.createElement('canvas');
    const bufferCtx = bufferCanvas.getContext('2d');
    if (!bufferCtx) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = motionQuery.matches;
    let disposed = false;
    let rafId = 0;
    let lastTimestamp = 0;
    let elapsed = STATIC_SCENE_TIME;
    let isDark = document.documentElement.classList.contains('dark');
    let isVisible = true;
    let metrics: FooterSceneMetrics = {
      width: 0,
      height: 0,
      contactBottom: 0,
      colophonTop: 0,
    };

    const measure = (): boolean => {
      const footerRect = footer.getBoundingClientRect();
      const width = Math.max(0, Math.round(footerRect.width));
      const height = Math.max(0, Math.round(footerRect.height));
      if (width === 0 || height === 0) return false;

      const contactRect = contactGridRef.current?.getBoundingClientRect();
      const colophonRect = colophonRef.current?.getBoundingClientRect();

      const contactBottom = contactRect
        ? Math.max(0, Math.round(contactRect.bottom - footerRect.top))
        : Math.round(height * 0.56);
      const colophonTop = colophonRect
        ? Math.max(0, Math.round(colophonRect.top - footerRect.top))
        : Math.round(height - 88);

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(width * dpr);
      const targetH = Math.round(height * dpr);

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      displayCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      metrics = {
        width,
        height,
        contactBottom,
        colophonTop,
      };
      return true;
    };

    const paint = () => {
      if (metrics.width <= 0 || metrics.height <= 0) return;
      renderFooterPixelScene(
        displayCtx,
        bufferCanvas,
        bufferCtx,
        metrics,
        isDark,
        elapsed
      );
      if (canvas.dataset.pixelScene !== 'ready') {
        canvas.dataset.pixelScene = 'ready';
      }
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastTimestamp = 0;
    };

    const tick = (now: number) => {
      rafId = 0;
      if (disposed || pausedRef.current || !isVisible || document.hidden) return;
      if (lastTimestamp === 0) lastTimestamp = now;
      const dt = Math.min(0.05, Math.max(0, (now - lastTimestamp) / 1000));
      lastTimestamp = now;
      elapsed += dt * (reducedMotion ? REDUCED_MOTION_TIME_SCALE : 1);
      paint();
      rafId = requestAnimationFrame(tick);
    };

    const syncPlayback = () => {
      if (disposed) return;
      if (pausedRef.current || !isVisible || document.hidden) {
        stopLoop();
        paint();
        return;
      }
      if (!rafId) {
        lastTimestamp = 0;
        rafId = requestAnimationFrame(tick);
      }
    };

    controlsRef.current = { syncPlayback };

    const onResize = () => {
      if (measure()) {
        paint();
      }
    };

    const onVisibilityChange = () => {
      syncPlayback();
    };

    const onMotionChange = (event: MediaQueryListEvent) => {
      reducedMotion = event.matches;
      syncPlayback();
    };

    const themeObserver = new MutationObserver(() => {
      const nextDark = document.documentElement.classList.contains('dark');
      if (nextDark === isDark) return;
      isDark = nextDark;
      paint();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(onResize);
      resizeObserver.observe(footer);
      if (contactGridRef.current) resizeObserver.observe(contactGridRef.current);
      if (colophonRef.current) resizeObserver.observe(colophonRef.current);
    }

    let intersectionObserver: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[entries.length - 1];
          if (!entry) return;
          isVisible = entry.isIntersecting;
          syncPlayback();
        },
        { threshold: 0.01 }
      );
      intersectionObserver.observe(footer);
    }

    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    motionQuery.addEventListener('change', onMotionChange);

    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!disposed) onResize();
      });
    }

    const measured = measure();
    const detachAssetListener = ensureFooterSceneAssets(() => {
      if (!disposed) {
        paint();
      }
    });

    if (measured) {
      paint();
    }
    syncPlayback();

    return () => {
      disposed = true;
      controlsRef.current = null;
      detachAssetListener();
      stopLoop();
      themeObserver.disconnect();
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      motionQuery.removeEventListener('change', onMotionChange);
    };
  }, [footerRef, contactGridRef, colophonRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="footer-pixel-canvas pointer-events-none select-none absolute inset-0 w-full h-full z-0 opacity-0 data-[pixel-scene=ready]:opacity-100 transition-opacity duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
    />
  );
}
