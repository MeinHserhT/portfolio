'use client';

import type React from 'react';
import { useEffect, useRef } from 'react';
import {
  BADMINTON_FIELD_ASPECT,
  sampleBadmintonField,
} from '@/lib/hero-badminton-field';
import {
  ASCII_WAKE_CONFIG,
  CLASSIC_RAMP,
  DEFAULT_TOP_NAV_HEIGHT_PX,
  MIN_DOT_RADIUS_PX,
  MOBILE_BREAKPOINT_PX,
  RING_CREST_ACCENT_THRESHOLD,
  RING_CREST_CORE_THRESHOLD,
  buildAsciiGrid,
  computeMaxPullPx,
  computeMaxRingRadius,
  computePullOffset,
  computeRingBandWidth,
  computeShimmerGlyphIndex,
  computeWakeRadius,
  coolHeatField,
  evalPreparedRingWave,
  isAsciiWakeSettled,
  isInteractiveTarget,
  isPointWithinBoxMargin,
  prepareRingWave,
  retoneAsciiGrid,
  stampPointerTrail,
  type AsciiWakeGrid,
  type AsciiWakeRing,
  type PreparedRingWave,
  type PullOffset,
} from '@/lib/hero-ascii-wake';

export interface HeroBadmintonAsciiProps {
  sectionRef: React.RefObject<HTMLElement | null>;
}

interface ThemePalette {
  ink: string;
  accent: string;
  accentGlyph: string;
  ringShoulder: string;
  ringCore: string;
}

interface FrameScratch {
  accentDotX: Float32Array;
  accentDotY: Float32Array;
  accentDotR: Float32Array;
  inkGlyphX: Float32Array;
  inkGlyphY: Float32Array;
  inkGlyphIdx: Uint8Array;
  accentGlyphX: Float32Array;
  accentGlyphY: Float32Array;
  accentGlyphIdx: Uint8Array;
  ringShoulderX: Float32Array;
  ringShoulderY: Float32Array;
  ringShoulderIdx: Uint8Array;
  ringCoreX: Float32Array;
  ringCoreY: Float32Array;
  ringCoreIdx: Uint8Array;
}

const TWO_PI = Math.PI * 2;
const MAX_ACTIVE_RINGS = 8;
const MONO_FONT_FAMILY =
  'ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas, monospace';

function createFrameScratch(capacity: number): FrameScratch {
  return {
    accentDotX: new Float32Array(capacity),
    accentDotY: new Float32Array(capacity),
    accentDotR: new Float32Array(capacity),
    inkGlyphX: new Float32Array(capacity),
    inkGlyphY: new Float32Array(capacity),
    inkGlyphIdx: new Uint8Array(capacity),
    accentGlyphX: new Float32Array(capacity),
    accentGlyphY: new Float32Array(capacity),
    accentGlyphIdx: new Uint8Array(capacity),
    ringShoulderX: new Float32Array(capacity),
    ringShoulderY: new Float32Array(capacity),
    ringShoulderIdx: new Uint8Array(capacity),
    ringCoreX: new Float32Array(capacity),
    ringCoreY: new Float32Array(capacity),
    ringCoreIdx: new Uint8Array(capacity),
  };
}

function readThemePalette(isDark: boolean): ThemePalette {
  const styles = getComputedStyle(document.documentElement);
  const ink =
    styles.getPropertyValue('--ink').trim() || (isDark ? '#F2F4F7' : '#0E1318');
  const accent =
    styles.getPropertyValue('--accent').trim() || (isDark ? '#E84A27' : '#C43414');
  const accentGlyph = isDark
    ? styles.getPropertyValue('--accent-hover').trim() ||
      styles.getPropertyValue('--accent-text').trim() ||
      '#FF613D'
    : accent;
  // Lift dark-mode shockwave crest luminance into incandescent vermilion-coral so strokes illuminate obsidian cleanly.
  const ringShoulder = isDark ? '#FF835E' : accent;
  const ringCore = isDark ? '#FFA07A' : accent;
  return { ink, accent, accentGlyph, ringShoulder, ringCore };
}

export default function HeroBadmintonAscii({
  sectionRef,
}: HeroBadmintonAsciiProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = motionQuery.matches;
    let isDark = document.documentElement.classList.contains('dark');
    let palette = readThemePalette(isDark);

    let disposed = false;
    let isSectionVisible = true;
    let rafId = 0;
    let prevTime = 0;

    let cssWidth = 0;
    let cssHeight = 0;
    let dpr = 1;
    let lastMobileMaxBottomPx: number | undefined;
    let lastDesktopMaxBottomPx: number | undefined;
    let grid: AsciiWakeGrid | null = null;
    let scratch: FrameScratch = createFrameScratch(0);

    let wakeRadius = 60;
    let maxRingRadius = 260;
    let ringBandWidth = 22;
    let maxPullPx = 0.9;
    let cellPitch = 5.0;
    let wakeFont = `700 6.84px ${MONO_FONT_FAMILY}`;
    let ringCrestFont = `800 7.30px ${MONO_FONT_FAMILY}`;

    let inside = false;
    let near = 0;
    let hx = 0;
    let hy = 0;
    let lastX = 0;
    let lastY = 0;
    let hasLastPointer = false;
    let hasWarmHeat = false;
    let shimmerClock = 0;
    let deal = 0;

    const rings: AsciiWakeRing[] = [];
    const preparedRings: PreparedRingWave[] = [];
    const pullOut: PullOffset = { dx: 0, dy: 0 };

    canvas.dataset.theme = isDark ? 'dark' : 'light';
    canvas.dataset.reducedMotion = reducedMotion ? 'true' : 'false';
    canvas.dataset.rafActive = 'false';

    const drawFrame = () => {
      if (!grid || cssWidth <= 0 || cssHeight <= 0) return;

      ctx.clearRect(0, 0, cssWidth + 1, cssHeight + 1);

      const { count, xs, ys, cellKeys, masks, accents, heat, dotBase } = grid;
      if (count === 0) return;

      preparedRings.length = 0;
      if (!reducedMotion && rings.length > 0) {
        for (let r = 0; r < rings.length; r++) {
          const wave = prepareRingWave(rings[r], maxRingRadius, ringBandWidth);
          if (wave) preparedRings.push(wave);
        }
      }

      const ringCount = preparedRings.length;
      const useStaticFastPath =
        reducedMotion || (near <= 0.002 && !hasWarmHeat && ringCount === 0);

      let inkDotCount = 0;
      let accentDotCount = 0;
      let inkGlyphCount = 0;
      let accentGlyphCount = 0;
      let ringShoulderCount = 0;
      let ringCoreCount = 0;

      ctx.beginPath();

      if (useStaticFastPath) {
        for (let i = 0; i < count; i++) {
          const cx = xs[i];
          const cy = ys[i];
          const r = Math.max(MIN_DOT_RADIUS_PX, dotBase * Math.sqrt(masks[i]));
          if (accents[i] === 1) {
            scratch.accentDotX[accentDotCount] = cx;
            scratch.accentDotY[accentDotCount] = cy;
            scratch.accentDotR[accentDotCount] = r;
            accentDotCount++;
          } else {
            ctx.moveTo(cx + r, cy);
            ctx.arc(cx, cy, r, 0, TWO_PI);
            inkDotCount++;
          }
        }
      } else {
        const radSq = wakeRadius * wakeRadius;
        const invRadSq = radSq > 0 ? 1 / radSq : 0;
        const hasLiveHover = near > 0.002 && radSq > 0;
        const coldThreshold = ASCII_WAKE_CONFIG.coldThreshold;
        const pullStrength = ASCII_WAKE_CONFIG.pull;

        for (let i = 0; i < count; i++) {
          const cx = xs[i];
          const cy = ys[i];
          const m = masks[i];

          let h = heat[i];

          if (hasLiveHover) {
            const dx = cx - hx;
            const dy = cy - hy;
            const distSq = dx * dx + dy * dy;
            if (distSq < radSq) {
              const oneMinusQ = 1 - distSq * invRadSq;
              const liveHeat = 0.95 * near * oneMinusQ * oneMinusQ;
              if (liveHeat > h) h = liveHeat;
            }
          }

          let ringEnergy = 0;
          if (ringCount > 0) {
            for (let r = 0; r < ringCount; r++) {
              ringEnergy += evalPreparedRingWave(cx, cy, preparedRings[r]);
            }
            h += ringEnergy;
          }

          computePullOffset(
            cx,
            cy,
            hx,
            hy,
            near,
            pullStrength,
            wakeRadius,
            maxPullPx,
            pullOut,
            cellPitch
          );
          const px = cx + pullOut.dx;
          const py = cy + pullOut.dy;

          const isShuttle = accents[i] === 1;
          const isRingCrest = ringEnergy >= RING_CREST_ACCENT_THRESHOLD;
          const isAccentCell = isShuttle || isRingCrest;

          let glyphIdx = 0;
          if (h > coldThreshold) {
            glyphIdx = computeShimmerGlyphIndex(
              h,
              cellKeys[i],
              deal,
              m,
              isShuttle,
              isRingCrest
            );
          }

          if (glyphIdx <= 1) {
            const radius = Math.max(MIN_DOT_RADIUS_PX, dotBase * Math.sqrt(m));
            if (isAccentCell) {
              scratch.accentDotX[accentDotCount] = px;
              scratch.accentDotY[accentDotCount] = py;
              scratch.accentDotR[accentDotCount] = radius;
              accentDotCount++;
            } else {
              ctx.moveTo(px + radius, py);
              ctx.arc(px, py, radius, 0, TWO_PI);
              inkDotCount++;
            }
          } else if (isRingCrest) {
            if (ringEnergy >= RING_CREST_CORE_THRESHOLD) {
              scratch.ringCoreX[ringCoreCount] = px;
              scratch.ringCoreY[ringCoreCount] = py;
              scratch.ringCoreIdx[ringCoreCount] = glyphIdx;
              ringCoreCount++;
            } else {
              scratch.ringShoulderX[ringShoulderCount] = px;
              scratch.ringShoulderY[ringShoulderCount] = py;
              scratch.ringShoulderIdx[ringShoulderCount] = glyphIdx;
              ringShoulderCount++;
            }
          } else if (isShuttle) {
            scratch.accentGlyphX[accentGlyphCount] = px;
            scratch.accentGlyphY[accentGlyphCount] = py;
            scratch.accentGlyphIdx[accentGlyphCount] = glyphIdx;
            accentGlyphCount++;
          } else {
            scratch.inkGlyphX[inkGlyphCount] = px;
            scratch.inkGlyphY[inkGlyphCount] = py;
            scratch.inkGlyphIdx[inkGlyphCount] = glyphIdx;
            inkGlyphCount++;
          }
        }
      }

      if (inkDotCount > 0) {
        ctx.fillStyle = palette.ink;
        ctx.fill();
      }

      if (inkGlyphCount > 0) {
        ctx.fillStyle = palette.ink;
        for (let i = 0; i < inkGlyphCount; i++) {
          ctx.fillText(
            CLASSIC_RAMP[scratch.inkGlyphIdx[i]],
            scratch.inkGlyphX[i],
            scratch.inkGlyphY[i]
          );
        }
      }

      if (accentDotCount > 0) {
        ctx.beginPath();
        for (let i = 0; i < accentDotCount; i++) {
          const x = scratch.accentDotX[i];
          const y = scratch.accentDotY[i];
          const r = scratch.accentDotR[i];
          ctx.moveTo(x + r, y);
          ctx.arc(x, y, r, 0, TWO_PI);
        }
        ctx.fillStyle = palette.accent;
        ctx.fill();
      }

      if (accentGlyphCount > 0) {
        ctx.fillStyle = palette.accentGlyph;
        for (let i = 0; i < accentGlyphCount; i++) {
          ctx.fillText(
            CLASSIC_RAMP[scratch.accentGlyphIdx[i]],
            scratch.accentGlyphX[i],
            scratch.accentGlyphY[i]
          );
        }
      }

      if (ringShoulderCount > 0 || ringCoreCount > 0) {
        ctx.font = ringCrestFont;
        if (ringShoulderCount > 0) {
          ctx.fillStyle = palette.ringShoulder;
          for (let i = 0; i < ringShoulderCount; i++) {
            ctx.fillText(
              CLASSIC_RAMP[scratch.ringShoulderIdx[i]],
              scratch.ringShoulderX[i],
              scratch.ringShoulderY[i]
            );
          }
        }
        if (ringCoreCount > 0) {
          ctx.fillStyle = palette.ringCore;
          for (let i = 0; i < ringCoreCount; i++) {
            ctx.fillText(
              CLASSIC_RAMP[scratch.ringCoreIdx[i]],
              scratch.ringCoreX[i],
              scratch.ringCoreY[i]
            );
          }
        }
        ctx.font = wakeFont;
      }

      if (canvas.dataset.asciiWake !== 'ready') {
        canvas.dataset.asciiWake = 'ready';
      }
    };

    const stopLoop = () => {
      if (rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      prevTime = 0;
      canvas.dataset.rafActive = 'false';
    };

    const tick = (now: number) => {
      rafId = 0;
      if (disposed || reducedMotion || !isSectionVisible || document.hidden || !grid) {
        prevTime = 0;
        canvas.dataset.rafActive = 'false';
        return;
      }

      const dt =
        prevTime > 0 ? Math.min(0.05, Math.max(0, (now - prevTime) / 1000)) : 0.016;
      prevTime = now;

      shimmerClock += dt;
      while (shimmerClock >= ASCII_WAKE_CONFIG.shimmerIntervalS) {
        shimmerClock -= ASCII_WAKE_CONFIG.shimmerIntervalS;
        deal = (deal + 1) | 0;
      }

      const targetNear = inside ? 1 : 0;
      near += (targetNear - near) * (1 - Math.pow(0.004, dt));

      hasWarmHeat = coolHeatField(grid.heat, dt, ASCII_WAKE_CONFIG.trail);

      let writeIdx = 0;
      for (let i = 0; i < rings.length; i++) {
        const ring = rings[i];
        ring.t += dt;
        if (ring.t < ASCII_WAKE_CONFIG.ringDurationS) {
          rings[writeIdx++] = ring;
        }
      }
      rings.length = writeIdx;

      const settled = isAsciiWakeSettled(hasWarmHeat, rings.length, near, inside);
      if (settled) {
        near = targetNear;
      }

      drawFrame();

      if (settled) {
        prevTime = 0;
        canvas.dataset.rafActive = 'false';
      } else {
        canvas.dataset.rafActive = 'true';
        rafId = requestAnimationFrame(tick);
      }
    };

    const wakeLoop = () => {
      if (
        disposed ||
        reducedMotion ||
        !isSectionVisible ||
        document.hidden ||
        !grid ||
        rafId !== 0
      ) {
        return;
      }
      prevTime = 0;
      canvas.dataset.rafActive = 'true';
      rafId = requestAnimationFrame(tick);
    };

    const syncCanvasSize = (): boolean => {
      const rect = section.getBoundingClientRect();
      const nextW = Math.max(0, Math.round(rect.width));
      const nextH = Math.max(0, Math.round(rect.height));
      const nextDpr = Math.min(2, window.devicePixelRatio || 1);

      if (nextW <= 0 || nextH <= 0) {
        return false;
      }

      const mobile = nextW < MOBILE_BREAKPOINT_PX;
      let nextMobileMaxBottomPx: number | undefined;
      let nextDesktopMaxBottomPx: number | undefined;

      if (mobile) {
        const headingEl = section.querySelector<HTMLElement>('#hero-heading');
        if (headingEl) {
          const headingTop = headingEl.getBoundingClientRect().top - rect.top;
          if (Number.isFinite(headingTop) && headingTop > 0) {
            nextMobileMaxBottomPx = Math.round(headingTop - 32);
          }
        }
      } else if (nextW >= 1024) {
        const ctaEl = section.querySelector<HTMLElement>('a[href="#projects"]');
        if (ctaEl) {
          const ctaTop = ctaEl.getBoundingClientRect().top - rect.top;
          if (Number.isFinite(ctaTop) && ctaTop > 0) {
            nextDesktopMaxBottomPx = Math.round(ctaTop - 48);
          }
        }
      }

      if (
        nextW === cssWidth &&
        nextH === cssHeight &&
        nextDpr === dpr &&
        nextMobileMaxBottomPx === lastMobileMaxBottomPx &&
        nextDesktopMaxBottomPx === lastDesktopMaxBottomPx &&
        grid !== null
      ) {
        return false;
      }

      cssWidth = nextW;
      cssHeight = nextH;
      dpr = nextDpr;
      lastMobileMaxBottomPx = nextMobileMaxBottomPx;
      lastDesktopMaxBottomPx = nextDesktopMaxBottomPx;

      canvas.width = Math.round(cssWidth * dpr);
      canvas.height = Math.round(cssHeight * dpr);

      const nextGrid = buildAsciiGrid(
        cssWidth,
        cssHeight,
        mobile,
        isDark,
        sampleBadmintonField,
        BADMINTON_FIELD_ASPECT,
        nextMobileMaxBottomPx,
        nextDesktopMaxBottomPx
      );

      grid = nextGrid;
      scratch = createFrameScratch(nextGrid.count);
      hasWarmHeat = false;

      wakeRadius = computeWakeRadius(nextGrid.stageBox, ASCII_WAKE_CONFIG.reach);
      maxRingRadius = computeMaxRingRadius(nextGrid.stageBox);
      ringBandWidth = computeRingBandWidth(nextGrid.stageBox);
      cellPitch = Math.min(nextGrid.cw, nextGrid.ch);
      maxPullPx = computeMaxPullPx(nextGrid.cw, nextGrid.ch);

      wakeFont = `700 ${(nextGrid.cellSize * 0.9).toFixed(2)}px ${MONO_FONT_FAMILY}`;
      ringCrestFont = `800 ${(nextGrid.cellSize * 0.96).toFixed(2)}px ${MONO_FONT_FAMILY}`;

      // Resizing the canvas backing store resets Canvas 2D context state.
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = wakeFont;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      canvas.dataset.activeCells = String(nextGrid.count);
      return true;
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (reducedMotion || !grid) return;

      const rect = section.getBoundingClientRect();
      const localX = e.clientX - rect.left;
      const localY = e.clientY - rect.top;

      if (isInteractiveTarget(e.target) || localY < DEFAULT_TOP_NAV_HEIGHT_PX) {
        const wasInside = inside;
        inside = false;
        hasLastPointer = false;
        if (wasInside || !isAsciiWakeSettled(hasWarmHeat, rings.length, near, inside)) {
          wakeLoop();
        }
        return;
      }

      const prevX = hasLastPointer ? lastX : localX;
      const prevY = hasLastPointer ? lastY : localY;
      lastX = localX;
      lastY = localY;
      hasLastPointer = true;

      const wasInside = inside;
      const nearStage = isPointWithinBoxMargin(
        localX,
        localY,
        grid.stageBox,
        wakeRadius * 2
      );

      hx = localX;
      hy = localY;
      inside = nearStage;

      const stamped = stampPointerTrail(grid, prevX, prevY, localX, localY, wakeRadius);
      if (stamped) {
        hasWarmHeat = true;
      }

      if (
        stamped ||
        nearStage ||
        wasInside ||
        !isAsciiWakeSettled(hasWarmHeat, rings.length, near, inside)
      ) {
        wakeLoop();
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (reducedMotion || !grid) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (isInteractiveTarget(e.target)) return;

      const rect = section.getBoundingClientRect();
      const localX = e.clientX - rect.left;
      const localY = e.clientY - rect.top;

      if (localY < DEFAULT_TOP_NAV_HEIGHT_PX) return;

      let shouldWake = false;

      if (
        e.pointerType === 'touch' &&
        isPointWithinBoxMargin(localX, localY, grid.stageBox, wakeRadius)
      ) {
        hx = localX;
        hy = localY;
        lastX = localX;
        lastY = localY;
        hasLastPointer = true;
        if (stampPointerTrail(grid, localX, localY, localX, localY, wakeRadius)) {
          hasWarmHeat = true;
          shouldWake = true;
        }
      }

      const ringReach = maxRingRadius + ringBandWidth * 2.5;
      if (isPointWithinBoxMargin(localX, localY, grid.stageBox, ringReach)) {
        if (rings.length >= MAX_ACTIVE_RINGS) {
          rings.shift();
        }
        rings.push({ x: localX, y: localY, t: 0 });
        shouldWake = true;
      }

      if (shouldWake) {
        wakeLoop();
      }
    };

    const releasePointer = () => {
      inside = false;
      hasLastPointer = false;
      if (!reducedMotion && grid && !isAsciiWakeSettled(hasWarmHeat, rings.length, near, inside)) {
        wakeLoop();
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        releasePointer();
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else if (
        isSectionVisible &&
        !reducedMotion &&
        grid &&
        !isAsciiWakeSettled(hasWarmHeat, rings.length, near, inside)
      ) {
        wakeLoop();
      }
    };

    const handleMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      canvas.dataset.reducedMotion = reducedMotion ? 'true' : 'false';

      if (reducedMotion) {
        stopLoop();
        rings.length = 0;
        inside = false;
        near = 0;
        hasLastPointer = false;
        hasWarmHeat = false;
        if (grid) {
          grid.heat.fill(0);
          drawFrame();
        }
      }
    };

    const handleResize = () => {
      if (syncCanvasSize()) {
        drawFrame();
        if (
          !reducedMotion &&
          grid &&
          !isAsciiWakeSettled(hasWarmHeat, rings.length, near, inside)
        ) {
          wakeLoop();
        }
      }
    };

    const themeObserver = new MutationObserver(() => {
      const nextDark = document.documentElement.classList.contains('dark');
      if (nextDark === isDark) return;
      isDark = nextDark;
      palette = readThemePalette(isDark);
      canvas.dataset.theme = isDark ? 'dark' : 'light';
      if (grid) {
        retoneAsciiGrid(grid, isDark);
        drawFrame();
      }
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(section);
      const headingEl = section.querySelector<HTMLElement>('#hero-heading');
      if (headingEl) {
        resizeObserver.observe(headingEl);
        if (headingEl.parentElement && headingEl.parentElement !== section) {
          resizeObserver.observe(headingEl.parentElement);
        }
      }
      const ctaEl = section.querySelector<HTMLElement>('a[href="#projects"]');
      if (ctaEl) {
        resizeObserver.observe(ctaEl);
      }
    }

    let intersectionObserver: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          isSectionVisible = entry.isIntersecting;
          if (!isSectionVisible) {
            stopLoop();
          } else if (
            !reducedMotion &&
            !document.hidden &&
            grid &&
            !isAsciiWakeSettled(hasWarmHeat, rings.length, near, inside)
          ) {
            wakeLoop();
          }
        },
        { threshold: 0.01 }
      );
      intersectionObserver.observe(section);
    }

    section.addEventListener('pointermove', handlePointerMove, { passive: true });
    section.addEventListener('pointerdown', handlePointerDown, { passive: true });
    section.addEventListener('pointerup', handlePointerUp, { passive: true });
    section.addEventListener('pointerleave', releasePointer, { passive: true });
    section.addEventListener('pointercancel', releasePointer, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);
    motionQuery.addEventListener('change', handleMotionChange);

    if (syncCanvasSize()) {
      drawFrame();
    }

    return () => {
      disposed = true;
      stopLoop();
      themeObserver.disconnect();
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      section.removeEventListener('pointermove', handlePointerMove);
      section.removeEventListener('pointerdown', handlePointerDown);
      section.removeEventListener('pointerup', handlePointerUp);
      section.removeEventListener('pointerleave', releasePointer);
      section.removeEventListener('pointercancel', releasePointer);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      motionQuery.removeEventListener('change', handleMotionChange);
    };
  }, [sectionRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 w-full h-full opacity-0 data-[ascii-wake=ready]:opacity-100 transition-opacity duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
    />
  );
}
