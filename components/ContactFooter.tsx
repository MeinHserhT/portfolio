'use client';

import { CONTACT_DETAILS } from '@/lib/portfolio-data';
import { useLanguage } from './LanguageProvider';
import SectionHeader from './SectionHeader';

const linkClass =
  'inline-flex items-center gap-1.5 min-h-[44px] text-[length:var(--text-sm)] text-[var(--ink)] underline decoration-[var(--border-strong)] underline-offset-4 hover:text-[var(--accent-text)] hover:decoration-[var(--accent-text)] transition-[color,text-decoration-color] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)]';

export default function ContactFooter() {
  const { copy } = useLanguage();
  const { contactSection, hero } = copy;

  return (
    <footer
      id="contact"
      aria-labelledby="contact-heading"
      className="border-t border-[var(--border)] bg-[var(--bg)]"
    >
      <div className="max-w-[1160px] mx-auto px-4 sm:px-8 pt-16 sm:pt-24 pb-8">
        <div className="pb-16 sm:pb-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-6 min-w-0">
            <SectionHeader
              id="contact-heading"
              stacked
              className="mb-0 sm:mb-0"
              title={contactSection.title}
              description={contactSection.description}
            />
          </div>

          <div className="lg:col-span-6 min-w-0">
            <dl className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
              <div className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <dt className="text-[length:var(--text-sm)] text-[var(--ink-muted)] shrink-0">
                  {contactSection.labels.email}
                </dt>
                <dd className="m-0 min-w-0">
                  <a
                    href={CONTACT_DETAILS.emailHref}
                    className={`${linkClass} break-all sm:break-normal`}
                  >
                    {CONTACT_DETAILS.email}
                  </a>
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

        <div className="border-t border-[var(--border)] pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-[length:var(--text-sm)] text-[var(--ink-muted)] tabular-nums">
            © {new Date().getFullYear()} {hero.name} · {CONTACT_DETAILS.location}
          </p>

          <a
            href="#top"
            className="min-h-[44px] inline-flex items-center gap-1.5 text-[length:var(--text-sm)] text-[var(--ink-secondary)] hover:text-[var(--accent-text)] transition-[color] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)]"
          >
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
    </footer>
  );
}
