'use client';

import type React from 'react';
import { useEffect, useState } from 'react';
import type { HeroXRayCopy, HeroXRayTargetKey } from '@/lib/portfolio-data';

export type XRayEventType = 'toggle' | 'pointerenter' | 'focus' | 'tap';

export interface XRayInspectedNode {
  element: HTMLElement;
  key: HeroXRayTargetKey;
  tag: string;
}

export interface XRayInteractionEvent {
  type: XRayEventType;
  count: number;
  targetTag?: string;
}

export interface HeroXRayLensProps {
  active: boolean;
  sectionRef: React.RefObject<HTMLElement | null>;
  containerRef: React.RefObject<HTMLDivElement | null>;
  inspectedNode: XRayInspectedNode | null;
  lastEvent: XRayInteractionEvent | null;
  copy: HeroXRayCopy;
}

interface GuideMetrics {
  left: number;
  right: number;
  width: number;
  top: number;
  bottom: number;
}

interface BoxMetrics {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface ThemeTokenMetrics {
  bg: string;
  accent: string;
}

type ActiveLensProps = Omit<HeroXRayLensProps, 'active'>;

function HeroXRayLensActive({
  sectionRef,
  containerRef,
  inspectedNode,
  lastEvent,
  copy,
}: ActiveLensProps) {
  const [guides, setGuides] = useState<GuideMetrics | null>(null);
  const [box, setBox] = useState<BoxMetrics | null>(null);
  const [themeTokens, setThemeTokens] = useState<ThemeTokenMetrics | null>(null);

  useEffect(() => {
    let rafId: number | null = null;

    const measure = () => {
      const section = sectionRef.current;
      const container = containerRef.current;
      if (!section || !container) return;

      const secRect = section.getBoundingClientRect();
      const conRect = container.getBoundingClientRect();
      const conStyle = window.getComputedStyle(container);
      const padLeft = Number.parseFloat(conStyle.paddingLeft) || 0;
      const padRight = Number.parseFloat(conStyle.paddingRight) || 0;
      const padBottom = Number.parseFloat(conStyle.paddingBottom) || 0;

      const left = conRect.left - secRect.left + padLeft;
      const right = conRect.right - secRect.left - padRight;
      const width = Math.max(0, right - left);
      const top = conRect.top - secRect.top;
      const bottom = conRect.bottom - secRect.top - padBottom;

      setGuides({ left, right, width, top, bottom });

      if (inspectedNode?.element && inspectedNode.element.isConnected) {
        const elRect = inspectedNode.element.getBoundingClientRect();
        setBox({
          left: elRect.left - secRect.left,
          top: elRect.top - secRect.top,
          width: elRect.width,
          height: elRect.height,
        });
      } else {
        setBox(null);
      }
    };

    const scheduleMeasure = () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        measure();
      });
    };

    scheduleMeasure();

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(scheduleMeasure);
      if (sectionRef.current) resizeObserver.observe(sectionRef.current);
      if (containerRef.current) resizeObserver.observe(containerRef.current);
      if (inspectedNode?.element && inspectedNode.element.isConnected) {
        resizeObserver.observe(inspectedNode.element);
      }
    }

    window.addEventListener('resize', scheduleMeasure, { passive: true });
    window.addEventListener('scroll', scheduleMeasure, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', scheduleMeasure);
      window.removeEventListener('scroll', scheduleMeasure);
    };
  }, [sectionRef, containerRef, inspectedNode]);

  useEffect(() => {
    const readTokens = () => {
      const styles = window.getComputedStyle(document.documentElement);
      const bg = styles.getPropertyValue('--bg').trim().toUpperCase();
      const accent = styles.getPropertyValue('--accent').trim().toUpperCase();
      if (bg && accent) {
        setThemeTokens({ bg, accent });
      }
    };

    const initialRaf = window.requestAnimationFrame(readTokens);
    const observer = new MutationObserver(readTokens);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    return () => {
      window.cancelAnimationFrame(initialRaf);
      observer.disconnect();
    };
  }, []);

  const activeBox = inspectedNode ? box : null;
  const inspectedLabel = inspectedNode ? copy.targets[inspectedNode.key] : null;

  return (
    <>
      <div
        aria-hidden="true"
        data-xray-overlay="true"
        className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
      >
        {guides && (
          <>
            <div
              data-xray-guide="left"
              style={{ left: `${guides.left}px` }}
              className="absolute top-0 bottom-0 border-l border-dashed border-[var(--border-strong)] opacity-70"
            />
            <div
              data-xray-guide="right"
              style={{ left: `${Math.max(0, guides.right - 1)}px` }}
              className="absolute top-0 bottom-0 border-l border-dashed border-[var(--border-strong)] opacity-70"
            />
            <div
              data-xray-guide="baseline"
              style={{
                top: `${guides.bottom}px`,
                left: `${guides.left}px`,
                width: `${guides.width}px`,
              }}
              className="absolute border-t border-dashed border-[var(--border-strong)] opacity-60"
            />
          </>
        )}

        {activeBox && (
          <div
            data-xray-box="true"
            style={{
              transform: `translate3d(${activeBox.left}px, ${activeBox.top}px, 0)`,
              width: `${activeBox.width}px`,
              height: `${activeBox.height}px`,
            }}
            className="absolute top-0 left-0 border border-[var(--accent-text)] bg-[var(--row-tint)] transition-[opacity,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
          >
            <span className="absolute -top-px -left-px h-[6px] w-[6px] border-t-2 border-l-2 border-[var(--accent-text)]" />
            <span className="absolute -top-px -right-px h-[6px] w-[6px] border-t-2 border-r-2 border-[var(--accent-text)]" />
            <span className="absolute -bottom-px -left-px h-[6px] w-[6px] border-b-2 border-l-2 border-[var(--accent-text)]" />
            <span className="absolute -bottom-px -right-px h-[6px] w-[6px] border-b-2 border-r-2 border-[var(--accent-text)]" />
          </div>
        )}
      </div>

      <div className="relative z-30 max-w-[1160px] mx-auto px-4 sm:px-8 -mt-8 sm:-mt-14 pb-6 sm:pb-8">
        <div
          role="region"
          aria-label={copy.regionAriaLabel}
          aria-live="polite"
          data-xray-readout="true"
          className="rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-3 text-[length:var(--text-sm)] leading-[1.5] text-[var(--ink)] transition-[opacity,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        >
          <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 min-w-0">
              {inspectedNode && inspectedLabel ? (
                <>
                  <span className="inline-flex flex-wrap items-baseline gap-1.5 min-w-0">
                    <span className="text-[var(--ink-muted)]">{copy.nodeLabel}:</span>
                    <span className="font-semibold text-[var(--accent-text)] break-words">
                      {inspectedNode.tag}
                    </span>
                    <span className="text-[var(--ink-secondary)]">({inspectedLabel})</span>
                  </span>

                  {activeBox && (
                    <span className="inline-flex items-baseline gap-1.5 tabular-nums whitespace-nowrap">
                      <span className="text-[var(--ink-muted)]">{copy.sizeLabel}:</span>
                      <span className="font-medium text-[var(--ink)]">
                        {Math.round(activeBox.width)} × {Math.round(activeBox.height)} px
                      </span>
                    </span>
                  )}
                </>
              ) : (
                <p className="text-[var(--ink-secondary)]">{copy.emptyPrompt}</p>
              )}
            </div>

            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 min-w-0 lg:justify-end">
              {themeTokens && (
                <span className="inline-flex items-baseline gap-1.5 tabular-nums whitespace-nowrap">
                  <span className="text-[var(--ink-muted)]">{copy.tokensLabel}:</span>
                  <span className="font-medium text-[var(--ink)]">
                    {themeTokens.bg} · {themeTokens.accent}
                  </span>
                </span>
              )}

              {lastEvent && (
                <span className="inline-flex items-baseline gap-1.5 tabular-nums whitespace-nowrap">
                  <span className="text-[var(--ink-muted)]">{copy.eventLabel}:</span>
                  <span className="font-medium text-[var(--ink)]">
                    {lastEvent.type} #{lastEvent.count}
                  </span>
                </span>
              )}

              <span className="text-[var(--ink-muted)] whitespace-nowrap hidden sm:inline">
                {copy.closeHint}
              </span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

// Gate observers and DOM nodes behind a thin wrapper so OFF state leaves zero overhead at rest
export default function HeroXRayLens(props: HeroXRayLensProps) {
  if (!props.active) return null;

  return (
    <HeroXRayLensActive
      sectionRef={props.sectionRef}
      containerRef={props.containerRef}
      inspectedNode={props.inspectedNode}
      lastEvent={props.lastEvent}
      copy={props.copy}
    />
  );
}
