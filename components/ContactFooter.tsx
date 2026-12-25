'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { CONTACT_DETAILS } from '@/lib/portfolio-data';
import CanvasErrorBoundary from './CanvasErrorBoundary';
import { useLanguage } from './LanguageProvider';
import SectionHeader from './SectionHeader';

const FooterPixelScene = dynamic(() => import('./FooterPixelScene'), {
  ssr: false,
});

const linkClass =
  'inline-flex items-center gap-1.5 min-h-[44px] text-[length:var(--text-sm)] text-[var(--ink)] underline decoration-[var(--border-strong)] underline-offset-4 hover:text-[var(--accent-text)] hover:decoration-[var(--accent-text)] active:opacity-80 transition-[color,text-decoration-color,opacity] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)]';

const colophonActionClass =
  'min-h-[44px] inline-flex items-center gap-1.5 text-[length:var(--text-sm)] text-[var(--ink-secondary)] hover:text-[var(--accent-text)] active:opacity-80 transition-[color,opacity] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)]';

function PauseIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      width="14"
      height="14"
      fill="currentColor"
      aria-hidden="true"
    >
      <rect x="3.5" y="3" width="3" height="10" />
      <rect x="9.5" y="3" width="3" height="10" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      width="14"
      height="14"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M4.5 3L12.5 8L4.5 13V3Z" />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="square"
      aria-hidden="true"
    >
      <rect x="5.5" y="5.5" width="8" height="8" />
      <path d="M10.5 5.5V2.5h-8v8h3" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="square"
      aria-hidden="true"
    >
      <path d="M3 8.5L6.5 12L13 4.5" />
    </svg>
  );
}

function PrintIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="square"
      aria-hidden="true"
    >
      <path d="M4.5 6V2.5h7V6" />
      <rect x="2.5" y="6" width="11" height="5.5" />
      <path d="M4.5 9.5h7v4h-7z" />
    </svg>
  );
}

async function copyTextSafe(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export default function ContactFooter() {
  const { copy } = useLanguage();
  const { contactSection, hero } = copy;
  const footerRef = useRef<HTMLElement | null>(null);
  const contactGridRef = useRef<HTMLDivElement | null>(null);
  const colophonRef = useRef<HTMLDivElement | null>(null);
  const copyTimerRef = useRef<number>(0);

  const [isPaused, setIsPaused] = useState(false);
  const [shouldLoadScene, setShouldLoadScene] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);

  // Lazy-load the 16-bit pixel skyline chunk only when the user scrolls near the footer.
  useEffect(() => {
    const footer = footerRef.current;
    if (!footer) return;

    if (typeof IntersectionObserver === 'undefined') {
      const rafId = window.requestAnimationFrame(() => setShouldLoadScene(true));
      return () => window.cancelAnimationFrame(rafId);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoadScene(true);
          observer.disconnect();
        }
      },
      { rootMargin: '320px 0px' }
    );

    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyEmail = async () => {
    const ok = await copyTextSafe(CONTACT_DETAILS.email);
    if (!ok) return;
    setEmailCopied(true);
    if (copyTimerRef.current) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setEmailCopied(false);
      copyTimerRef.current = 0;
    }, 2200);
  };

  const toggleSceneLabel = isPaused
    ? contactSection.playSceneLabel
    : contactSection.pauseSceneLabel;

  return (
    <footer
      ref={footerRef}
      id="contact"
      aria-labelledby="contact-heading"
      className="relative overflow-hidden border-t border-[var(--border)] bg-[var(--bg)]"
    >
      {shouldLoadScene && (
        <CanvasErrorBoundary>
          <FooterPixelScene
            footerRef={footerRef}
            contactGridRef={contactGridRef}
            colophonRef={colophonRef}
            paused={isPaused}
          />
        </CanvasErrorBoundary>
      )}

      <div className="relative z-10 max-w-[1160px] mx-auto px-4 sm:px-8 pt-16 sm:pt-24 pb-8">
        <div
          ref={contactGridRef}
          className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start"
        >
          <div className="lg:col-span-6 min-w-0">
            <SectionHeader
              id="contact-heading"
              stacked
              className="mb-0 sm:mb-0"
              title={contactSection.title}
              description={contactSection.description}
            />
            <p className="mt-4 inline-flex items-center gap-2 text-[length:var(--text-sm)] font-mono text-[var(--ink-muted)]">
              <span
                aria-hidden="true"
                className="inline-block size-2 rounded-full bg-[var(--success)] shrink-0"
              />
              <span>{contactSection.locationBadge}</span>
            </p>
          </div>

          <div className="lg:col-span-6 min-w-0">
            <dl className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
              <div className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <dt className="text-[length:var(--text-sm)] text-[var(--ink-muted)] shrink-0">
                  {contactSection.labels.email}
                </dt>
                <dd className="m-0 min-w-0 flex flex-wrap items-center gap-2 sm:justify-end">
                  <a
                    href={CONTACT_DETAILS.emailHref}
                    className={`${linkClass} break-all sm:break-normal`}
                  >
                    {CONTACT_DETAILS.email}
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label={contactSection.copyEmailAriaLabel}
                    className={`print:hidden inline-flex items-center gap-1.5 min-h-[36px] px-2.5 rounded-[var(--radius-control)] border text-[0.75rem] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)] ${
                      emailCopied
                        ? 'border-[var(--success)] text-[var(--success)] bg-[var(--surface)]'
                        : 'border-[var(--border-strong)] text-[var(--ink-secondary)] bg-[var(--surface)] hover:text-[var(--ink)] hover:border-[var(--accent-text)]'
                    }`}
                  >
                    {emailCopied ? <CheckIcon /> : <CopyIcon />}
                    <span>
                      {emailCopied
                        ? contactSection.emailCopiedLabel
                        : contactSection.copyEmailLabel}
                    </span>
                  </button>
                  <span className="sr-only" role="status" aria-live="polite">
                    {emailCopied ? contactSection.emailCopiedAnnouncement : ''}
                  </span>
                </dd>
              </div>

              <div className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <dt className="text-[length:var(--text-sm)] text-[var(--ink-muted)] shrink-0">
                  {contactSection.labels.github}
                </dt>
                <dd className="m-0 min-w-0">
                  <a
                    href={CONTACT_DETAILS.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClass}
                  >
                    <span>{CONTACT_DETAILS.githubDisplay}</span>
                    <svg
                      viewBox="0 0 16 16"
                      width="14"
                      height="14"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      aria-hidden="true"
                    >
                      <path d="M5 11L11 5M6 5h5v5" />
                    </svg>
                    <span className="sr-only"> ({copy.projectsSection.opensInNewTab})</span>
                  </a>
                </dd>
              </div>

              <div className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <dt className="text-[length:var(--text-sm)] text-[var(--ink-muted)] shrink-0">
                  {contactSection.labels.linkedin}
                </dt>
                <dd className="m-0 min-w-0">
                  <a
                    href={CONTACT_DETAILS.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClass}
                  >
                    <span>{CONTACT_DETAILS.linkedinDisplay}</span>
                    <svg
                      viewBox="0 0 16 16"
                      width="14"
                      height="14"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      aria-hidden="true"
                    >
                      <path d="M5 11L11 5M6 5h5v5" />
                    </svg>
                    <span className="sr-only"> ({copy.projectsSection.opensInNewTab})</span>
                  </a>
                </dd>
              </div>

              <div className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <dt className="text-[length:var(--text-sm)] text-[var(--ink-muted)] shrink-0">
                  {contactSection.labels.phone}
                </dt>
                <dd className="m-0 min-w-0">
                  <a href={CONTACT_DETAILS.phoneHref} className={`${linkClass} tabular-nums`}>
                    {CONTACT_DETAILS.phoneDisplay}
                  </a>
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Dedicated scenic corridor between the contact ledger and colophon */}
        <div aria-hidden="true" className="print:hidden h-28 sm:h-36 lg:h-40" />

        <div
          ref={colophonRef}
          className="border-t border-[var(--border)] pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pr-16 min-[1340px]:pr-0"
        >
          <p className="text-[length:var(--text-sm)] text-[var(--ink-muted)] tabular-nums">
            © {CONTACT_DETAILS.copyrightYear} {hero.name} · {CONTACT_DETAILS.location}
          </p>

          <div className="print:hidden flex flex-wrap items-center gap-x-5 gap-y-1">
            <button
              type="button"
              onClick={() => window.print()}
              className={colophonActionClass}
            >
              <PrintIcon />
              <span>{contactSection.printCvLabel}</span>
            </button>

            <button
              type="button"
              aria-pressed={isPaused}
              onClick={() => setIsPaused((prev) => !prev)}
              className={colophonActionClass}
            >
              {isPaused ? <PlayIcon /> : <PauseIcon />}
              <span>{toggleSceneLabel}</span>
            </button>

            <a href="#top" className={colophonActionClass}>
              <span>{copy.backToTopLabel}</span>
              <svg
                viewBox="0 0 16 16"
                width="14"
                height="14"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden="true"
              >
                <path d="M8 12.5V3.5M4.5 7L8 3.5 11.5 7" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
