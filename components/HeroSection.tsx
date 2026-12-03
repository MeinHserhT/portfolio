'use client';

import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import type { HeroXRayTargetKey } from '@/lib/portfolio-data';
import { useLanguage } from './LanguageProvider';
import HeroXRayLens, {
  type XRayEventType,
  type XRayInspectedNode,
  type XRayInteractionEvent,
} from './HeroXRayLens';

const VALID_XRAY_KEYS: ReadonlySet<HeroXRayTargetKey> = new Set([
  'headline',
  'subheadline',
  'meta',
  'cta',
  'switch',
]);

function isXRayTargetKey(value: string | undefined): value is HeroXRayTargetKey {
  return Boolean(value && VALID_XRAY_KEYS.has(value as HeroXRayTargetKey));
}

function formatElementTag(element: HTMLElement): string {
  const tag = element.tagName.toLowerCase();
  if (tag === 'a') {
    const href = element.getAttribute('href');
    return href ? `<a href="${href}">` : '<a>';
  }
  if (tag === 'button') {
    const role = element.getAttribute('role');
    return role ? `<button role="${role}">` : '<button>';
  }
  return `<${tag}>`;
}

export default function HeroSection() {
  const { copy } = useLanguage();
  const { hero } = copy;

  const sectionRef = useRef<HTMLElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const switchRef = useRef<HTMLButtonElement>(null);
  const eventCountRef = useRef(0);
  const justActivatedRef = useRef(false);

  const [xrayActive, setXrayActive] = useState(false);
  const [inspectedNode, setInspectedNode] = useState<XRayInspectedNode | null>(null);
  const [lastEvent, setLastEvent] = useState<XRayInteractionEvent | null>(null);

  useEffect(() => {
    if (!xrayActive) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      const activeElement = document.activeElement;
      const focusInsideHero = Boolean(
        activeElement && sectionRef.current && sectionRef.current.contains(activeElement)
      );
      justActivatedRef.current = false;
      setXrayActive(false);
      setInspectedNode(null);
      setLastEvent(null);
      if (focusInsideHero) {
        switchRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [xrayActive]);

  const inspectElement = (target: HTMLElement, type: XRayEventType) => {
    const key = target.dataset.xrayNode;
    if (!isXRayTargetKey(key)) return;

    const tag = formatElementTag(target);
    eventCountRef.current += 1;
    setInspectedNode({ element: target, key, tag });
    setLastEvent({
      type,
      count: eventCountRef.current,
      targetTag: tag,
    });
  };

  const handleToggleXray = () => {
    if (!xrayActive) {
      justActivatedRef.current = true;
      eventCountRef.current += 1;
      setXrayActive(true);
      setInspectedNode(null);
      setLastEvent({
        type: 'toggle',
        count: eventCountRef.current,
        targetTag: '<button role="switch">',
      });
      return;
    }

    justActivatedRef.current = false;
    setXrayActive(false);
    setInspectedNode(null);
    setLastEvent(null);
  };

  const handlePointerOver = (event: React.PointerEvent<HTMLElement>) => {
    if (!xrayActive || event.pointerType === 'touch') return;
    const rawTarget = event.target instanceof HTMLElement ? event.target : null;
    const target = rawTarget?.closest<HTMLElement>('[data-xray-node]');
    if (!target) return;

    // Keep the honest emptyPrompt visible right after activating the switch
    if (justActivatedRef.current && target === switchRef.current) return;
    justActivatedRef.current = false;

    if (inspectedNode?.element === target && lastEvent?.type === 'pointerenter') return;
    inspectElement(target, 'pointerenter');
  };

  const handleFocus = (event: React.FocusEvent<HTMLElement>) => {
    if (!xrayActive) return;
    const rawTarget = event.target instanceof HTMLElement ? event.target : null;
    const target = rawTarget?.closest<HTMLElement>('[data-xray-node]');
    if (!target) return;

    if (justActivatedRef.current && target === switchRef.current) return;
    justActivatedRef.current = false;

    if (inspectedNode?.element === target && lastEvent?.type === 'focus') return;
    inspectElement(target, 'focus');
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLElement>) => {
    if (!xrayActive || event.pointerType !== 'touch') return;
    const rawTarget = event.target instanceof HTMLElement ? event.target : null;
    const target = rawTarget?.closest<HTMLElement>('[data-xray-node]');
    if (!target || target === switchRef.current) return;

    // Never call preventDefault/stopPropagation so tapping <a href="#projects"> navigates normally
    justActivatedRef.current = false;
    inspectElement(target, 'tap');
  };

  return (
    <section
      ref={sectionRef}
      aria-labelledby="hero-heading"
      onPointerOver={handlePointerOver}
      onFocus={handleFocus}
      onPointerDown={handlePointerDown}
      className="relative isolate w-full overflow-x-clip bg-[var(--bg)] border-b border-[var(--border)]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 -z-10 overflow-hidden"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/hero-studio.png"
          alt=""
          width={1376}
          height={768}
          fetchPriority="high"
          decoding="async"
          className="w-full h-full object-cover object-[86%_center] sm:object-right opacity-[0.22] dark:opacity-100"
        />
        {/* Directional scrims keep hero copy and top nav above WCAG AA in both themes while revealing the sculpted slate and vermilion edge light on the right */}
        <div className="absolute inset-0 bg-[linear-gradient(90deg,var(--bg)_0%,color-mix(in_srgb,var(--bg)_95%,transparent)_56%,color-mix(in_srgb,var(--bg)_62%,transparent)_100%)] dark:bg-[linear-gradient(90deg,color-mix(in_srgb,var(--bg)_94%,transparent)_0%,color-mix(in_srgb,var(--bg)_86%,transparent)_68%,color-mix(in_srgb,var(--bg)_70%,transparent)_100%)] sm:dark:bg-[linear-gradient(90deg,color-mix(in_srgb,var(--bg)_88%,transparent)_0%,color-mix(in_srgb,var(--bg)_56%,transparent)_48%,transparent_88%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,color-mix(in_srgb,var(--bg)_92%,transparent)_0%,transparent_22%,transparent_76%,var(--bg)_100%)] dark:bg-[linear-gradient(180deg,color-mix(in_srgb,var(--bg)_72%,transparent)_0%,color-mix(in_srgb,var(--bg)_68%,transparent)_42%,color-mix(in_srgb,var(--bg)_86%,transparent)_76%,var(--bg)_100%)] sm:dark:bg-[linear-gradient(180deg,color-mix(in_srgb,var(--bg)_72%,transparent)_0%,transparent_20%,transparent_76%,var(--bg)_100%)]" />
      </div>

      <div
        ref={containerRef}
        className="max-w-[1160px] mx-auto px-4 sm:px-8 pt-28 sm:pt-36 pb-16 sm:pb-24 min-h-[min(86dvh,780px)] flex flex-col justify-end"
      >
        <div className="w-full">
          <h1
            id="hero-heading"
            data-xray-node="headline"
            data-xray-label={hero.xray.targets.headline}
            className="rise font-display font-bold tracking-[-0.035em] leading-[0.95] text-[clamp(2.75rem,6.8vw,5.75rem)] text-[var(--ink)] max-w-[14ch]"
          >
            {hero.headline}
          </h1>

          <div
            aria-hidden="true"
            className="rise [animation-delay:80ms] mt-7 sm:mt-9 flex items-center"
          >
            <span className="h-[2px] w-16 sm:w-20 bg-[var(--accent)] shrink-0" />
            <span className="h-px flex-1 max-w-[260px] bg-[var(--border)]" />
          </div>

          <div className="rise [animation-delay:140ms] mt-7 sm:mt-9 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
            <div className="min-w-0 max-w-[52ch]">
              <p
                data-xray-node="subheadline"
                data-xray-label={hero.xray.targets.subheadline}
                className="text-[length:var(--text-body)] text-[var(--ink-secondary)] leading-[1.65]"
              >
                {hero.subheadline}
              </p>
              <p
                data-xray-node="meta"
                data-xray-label={hero.xray.targets.meta}
                className="mt-4 text-[length:var(--text-sm)] text-[var(--ink-muted)] leading-[1.5]"
              >
                {hero.location} · {hero.currentFocus}
              </p>

              <div className="mt-5">
                <button
                  ref={switchRef}
                  type="button"
                  role="switch"
                  aria-checked={xrayActive}
                  aria-label={hero.xray.switchAriaLabel}
                  data-xray-node="switch"
                  data-xray-label={hero.xray.targets.switch}
                  onClick={handleToggleXray}
                  onPointerLeave={() => {
                    justActivatedRef.current = false;
                  }}
                  className={`inline-flex items-center gap-2.5 min-h-11 px-3.5 rounded-[var(--radius-control)] border text-[length:var(--text-sm)] font-medium text-[var(--ink)] active:scale-[0.98] transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)] ${
                    xrayActive
                      ? 'border-[var(--accent-text)] bg-[var(--surface)] hover:bg-[var(--surface-hover)]'
                      : 'border-[var(--border-strong)] bg-[var(--surface)] hover:bg-[var(--surface-hover)] hover:border-[var(--ink)]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-[var(--radius-control)] border p-0.5 transition-[background-color,border-color] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                      xrayActive
                        ? 'bg-[var(--accent)] border-[var(--accent)]'
                        : 'bg-[var(--surface-subtle)] border-[var(--border-strong)]'
                    }`}
                  >
                    <span
                      className={`block h-3.5 w-3.5 rounded-[2px] transition-[transform,background-color] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                        xrayActive
                          ? 'translate-x-4 bg-[var(--accent-fg)]'
                          : 'translate-x-0 bg-[var(--ink)]'
                      }`}
                    />
                  </span>
                  <span>{hero.xray.switchLabel}</span>
                  <span
                    className={
                      xrayActive
                        ? 'text-[var(--accent-text)] font-semibold'
                        : 'text-[var(--ink-muted)]'
                    }
                  >
                    {xrayActive ? hero.xray.statusOn : hero.xray.statusOff}
                  </span>
                </button>
              </div>
            </div>

            <div className="shrink-0">
              <a
                href="#projects"
                data-xray-node="cta"
                data-xray-label={hero.xray.targets.cta}
                className="inline-flex items-center justify-center min-h-12 px-7 rounded-[var(--radius-control)] bg-[var(--accent)] text-[var(--accent-fg)] font-medium text-[length:var(--text-body)] whitespace-nowrap hover:bg-[var(--accent-hover)] active:scale-[0.98] transition-[background-color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)] w-full sm:w-auto"
              >
                {hero.primaryCta}
              </a>
            </div>
          </div>
        </div>
      </div>

      <HeroXRayLens
        active={xrayActive}
        sectionRef={sectionRef}
        containerRef={containerRef}
        inspectedNode={inspectedNode}
        lastEvent={lastEvent}
        copy={hero.xray}
      />
    </section>
  );
}
