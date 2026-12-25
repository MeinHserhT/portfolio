import Link from 'next/link';
import { getCaseStudy, getNextCaseStudy } from '@/lib/case-studies';
import { getHomePath, getProjectPath, type ProjectSlug } from '@/lib/i18n-routes';
import { PORTFOLIO_COPY, type Locale } from '@/lib/portfolio-data';
import ContactFooter from './ContactFooter';
import MotionShell from './MotionShell';
import ProjectPreviewFrame from './ProjectPreviewFrame';
import { SakugaPrimaryAnchor } from './SakugaButton';
import SmoothScroll from './SmoothScroll';
import TopNav from './TopNav';

function OmnitoolFlowDiagram({ locale }: { locale: Locale }) {
  const steps =
    locale === 'vi'
      ? [
          {
            step: '01 · Đầu vào trên tab đang mở',
            title: 'DOM & window.dataLayer',
            detail: 'Đọc thẻ script, container GTM/GA4/AW và payload sự kiện ngay trên trang khách hàng.',
          },
          {
            step: '02 · Xử lý 100% phía trình duyệt',
            title: 'Omnitool Bookmarklet',
            detail: 'Chạy cục bộ trong phiên trình duyệt, không cài extension, không gửi dữ liệu ra ngoài.',
          },
          {
            step: '03 · Đầu ra cho ca hỗ trợ',
            title: 'Tag IDs · Case Notes · QA',
            detail: 'Liệt kê mã thẻ, tính lịch hẹn bỏ cuối tuần và điền nhanh biểu mẫu QA một chạm.',
          },
        ]
      : [
          {
            step: '01 · Active Tab Input',
            title: 'DOM & window.dataLayer',
            detail: 'Reads loaded scripts, GTM/GA4/AW containers, and event payloads directly on the client page.',
          },
          {
            step: '02 · 100% Client-Side Runtime',
            title: 'Omnitool Bookmarklet',
            detail: 'Executes inside the local browser session with zero extension installs and zero external telemetry.',
          },
          {
            step: '03 · Support Outputs',
            title: 'Tag IDs · Case Notes · QA',
            detail: 'Surfaces tag IDs, schedules business-day follow-ups, and autofills repetitive QA rubrics.',
          },
        ];

  return (
    <div
      aria-label={
        locale === 'vi'
          ? 'Sơ đồ luồng xử lý cục bộ của Omnitool'
          : 'Omnitool local client-side execution flow'
      }
      className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-8"
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
        {steps.map((item) => (
          <div
            key={item.step}
            className="rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg)] p-4 sm:p-5 flex flex-col gap-2"
          >
            <p className="text-[length:var(--text-sm)] font-mono text-[var(--accent-text)]">
              {item.step}
            </p>
            <p className="font-display font-semibold text-[length:var(--text-subheading)] text-[var(--ink)] leading-snug">
              {item.title}
            </p>
            <p className="text-[length:var(--text-sm)] leading-relaxed text-[var(--ink-secondary)]">
              {item.detail}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ProjectCaseStudyView({
  slug,
  locale,
}: {
  slug: ProjectSlug;
  locale: Locale;
}) {
  const copy = PORTFOLIO_COPY[locale];
  const study = getCaseStudy(slug, locale);
  const nextStudy = getNextCaseStudy(slug, locale);
  const homePath = getHomePath(locale);
  const nextPath = getProjectPath(nextStudy.slug, locale);
  const { caseStudyUi, projectsSection } = copy;

  return (
    <MotionShell initialLocale={locale}>
      <div
        id="top"
        className="min-h-screen overflow-x-clip bg-[var(--bg)] text-[var(--ink)] selection:bg-[var(--accent)] selection:text-[var(--accent-fg)]"
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:z-50 focus:inline-flex focus:items-center focus:min-h-11 focus:px-4 focus:py-2 focus:rounded-[var(--radius-control)] focus:bg-[var(--accent)] focus:text-[var(--accent-fg)] focus:text-[length:var(--text-sm)] focus:font-semibold"
        >
          {copy.nav.skipToContent}
        </a>

        <TopNav />

        <main id="main-content" tabIndex={-1} className="pt-24 sm:pt-28 pb-16 sm:pb-24">
          <article className="max-w-[1160px] mx-auto px-4 sm:px-8">
            <div className="mb-8">
              <Link
                href={homePath}
                className="inline-flex items-center gap-2 min-h-[44px] text-[length:var(--text-sm)] font-medium text-[var(--ink-secondary)] hover:text-[var(--accent-text)] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)]"
              >
                <svg
                  viewBox="0 0 16 16"
                  width="14"
                  height="14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  aria-hidden="true"
                >
                  <path d="M12.5 8H3.5M7 4.5L3.5 8 7 11.5" />
                </svg>
                <span>{caseStudyUi.backToPortfolio}</span>
              </Link>
            </div>

            <header className="pb-10 sm:pb-14 border-b border-[var(--border)]">
              <p className="text-[length:var(--text-sm)] font-mono uppercase tracking-[0.06em] text-[var(--accent-text)]">
                {study.index} · {caseStudyUi.overviewLabel}
              </p>

              <h1 className="mt-3 font-display font-bold tracking-[-0.03em] leading-[1.03] text-[clamp(2.125rem,5vw,3.5rem)] text-[var(--ink)] max-w-[24ch]">
                {study.title}
              </h1>

              <p className="mt-5 text-[length:var(--text-body)] sm:text-[1.125rem] leading-[1.65] text-[var(--ink-secondary)] max-w-[64ch]">
                {study.tagline}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
                {study.liveUrl && study.liveCta && (
                  <SakugaPrimaryAnchor
                    href={study.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-[var(--radius-control)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)] font-medium text-[length:var(--text-body)] transition-[background-color,color] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)]"
                  >
                    {study.liveCta}
                    <span className="sr-only"> ({projectsSection.opensInNewTab})</span>
                  </SakugaPrimaryAnchor>
                )}

                {study.linkToTrackingLab && (
                  <Link
                    href={`${homePath}#tracking-lab`}
                    className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-[var(--radius-control)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)] font-medium text-[length:var(--text-body)] transition-[background-color,color] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)]"
                  >
                    {caseStudyUi.tryTrackingLabLabel}
                  </Link>
                )}

                {study.repoUrl && study.repoCta && (
                  <a
                    href={study.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center min-h-[44px] px-1 text-[length:var(--text-body)] font-medium text-[var(--ink)] underline decoration-[var(--border-strong)] decoration-1 underline-offset-4 hover:text-[var(--accent-text)] hover:decoration-[var(--accent-text)] hover:decoration-2 transition-[color,text-decoration-color] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)]"
                  >
                    {study.repoCta}
                    <span className="sr-only"> ({projectsSection.opensInNewTab})</span>
                  </a>
                )}
              </div>

              <dl className="mt-10 pt-6 border-t border-[var(--border)] grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div>
                  <dt className="text-[length:var(--text-sm)] text-[var(--ink-muted)]">
                    {caseStudyUi.roleLabel}
                  </dt>
                  <dd className="mt-1 text-[length:var(--text-body)] font-medium text-[var(--ink)]">
                    {study.role}
                  </dd>
                </div>
                <div>
                  <dt className="text-[length:var(--text-sm)] text-[var(--ink-muted)]">
                    {caseStudyUi.periodLabel}
                  </dt>
                  <dd className="mt-1 text-[length:var(--text-body)] font-medium text-[var(--ink)] tabular-nums">
                    {study.period}
                  </dd>
                </div>
                <div>
                  <dt className="text-[length:var(--text-sm)] text-[var(--ink-muted)]">
                    {caseStudyUi.stackLabel}
                  </dt>
                  <dd className="mt-1 text-[length:var(--text-body)] text-[var(--ink-secondary)]">
                    {study.stack.join(' · ')}
                  </dd>
                </div>
              </dl>
            </header>

            <div className="py-10 sm:py-12 border-b border-[var(--border)]">
              {study.imagePath ? (
                <ProjectPreviewFrame
                  projectId={study.slug}
                  imagePath={study.imagePath}
                  alt={study.imageAlt}
                  title={study.title}
                  locale={locale}
                  loadingLabel={projectsSection.imageLoadingLabel}
                  errorLabel={projectsSection.imageErrorLabel}
                />
              ) : (
                <OmnitoolFlowDiagram locale={locale} />
              )}
            </div>

            <section className="py-12 sm:py-16 border-b border-[var(--border)] grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-4 min-w-0">
                <h2 className="font-display font-bold tracking-[-0.02em] text-[length:var(--text-heading)] text-[var(--ink)] leading-[1.15]">
                  {caseStudyUi.problemHeading}
                </h2>
                <span aria-hidden="true" className="block w-8 h-[2px] bg-[var(--accent)] mt-4" />
              </div>
              <div className="lg:col-span-8 min-w-0 space-y-4">
                {study.problem.map((paragraph) => (
                  <p
                    key={paragraph}
                    className="text-[length:var(--text-body)] leading-[1.7] text-[var(--ink-secondary)] max-w-[66ch]"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            </section>

            <section className="py-12 sm:py-16 border-b border-[var(--border)] grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-4 min-w-0">
                <h2 className="font-display font-bold tracking-[-0.02em] text-[length:var(--text-heading)] text-[var(--ink)] leading-[1.15]">
                  {caseStudyUi.architectureHeading}
                </h2>
                <span aria-hidden="true" className="block w-8 h-[2px] bg-[var(--accent)] mt-4" />
              </div>
              <ol className="lg:col-span-8 min-w-0 border-y border-[var(--border)] divide-y divide-[var(--border)]">
                {study.architecture.map((item, idx) => (
                  <li key={item.layer} className="py-6 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6">
                    <div className="sm:col-span-5 min-w-0">
                      <span className="block text-[length:var(--text-sm)] font-mono text-[var(--accent-text)] tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <h3 className="mt-1 font-display font-semibold text-[length:var(--text-subheading)] text-[var(--ink)] leading-snug">
                        {item.layer}
                      </h3>
                    </div>
                    <p className="sm:col-span-7 min-w-0 text-[length:var(--text-body)] leading-[1.65] text-[var(--ink-secondary)]">
                      {item.detail}
                    </p>
                  </li>
                ))}
              </ol>
            </section>

            <section className="py-12 sm:py-16 border-b border-[var(--border)] grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-4 min-w-0">
                <h2 className="font-display font-bold tracking-[-0.02em] text-[length:var(--text-heading)] text-[var(--ink)] leading-[1.15]">
                  {caseStudyUi.decisionsHeading}
                </h2>
                <span aria-hidden="true" className="block w-8 h-[2px] bg-[var(--accent)] mt-4" />
              </div>
              <div className="lg:col-span-8 min-w-0 space-y-5">
                {study.decisions.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 space-y-3"
                  >
                    <h3 className="font-display font-semibold text-[length:var(--text-subheading)] text-[var(--ink)] leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-[length:var(--text-body)] leading-[1.65] text-[var(--ink)]">
                      {item.decision}
                    </p>
                    <p className="text-[length:var(--text-sm)] leading-[1.6] text-[var(--ink-secondary)] border-l-2 border-[var(--accent)] pl-3.5">
                      {item.tradeoff}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className="py-12 sm:py-16 border-b border-[var(--border)] grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-4 min-w-0">
                <h2 className="font-display font-bold tracking-[-0.02em] text-[length:var(--text-heading)] text-[var(--ink)] leading-[1.15]">
                  {caseStudyUi.highlightsHeading}
                </h2>
                <span aria-hidden="true" className="block w-8 h-[2px] bg-[var(--accent)] mt-4" />
              </div>
              <ul className="lg:col-span-8 min-w-0 space-y-3 list-disc pl-5 marker:text-[var(--accent-text)]">
                {study.highlights.map((point) => (
                  <li
                    key={point}
                    className="text-[length:var(--text-body)] leading-[1.65] text-[var(--ink-secondary)] pl-1"
                  >
                    {point}
                  </li>
                ))}
              </ul>
            </section>

            <nav
              aria-label={caseStudyUi.nextCaseStudyLabel}
              className="pt-10 sm:pt-12 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <p className="text-[length:var(--text-sm)] text-[var(--ink-muted)]">
                  {caseStudyUi.nextCaseStudyLabel}
                </p>
                <p className="mt-1 font-display font-semibold text-[length:var(--text-subheading)] text-[var(--ink)]">
                  {nextStudy.index} · {nextStudy.title}
                </p>
              </div>
              <Link
                href={nextPath}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--surface)] text-[length:var(--text-body)] font-medium text-[var(--ink)] hover:bg-[var(--surface-hover)] hover:border-[var(--accent-text)] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)]"
              >
                <span>{projectsSection.readCaseStudy}</span>
                <svg
                  viewBox="0 0 16 16"
                  width="14"
                  height="14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  aria-hidden="true"
                >
                  <path d="M3.5 8H12.5M9 4.5L12.5 8 9 11.5" />
                </svg>
              </Link>
            </nav>
          </article>
        </main>

        <ContactFooter />
        <SmoothScroll />
      </div>
    </MotionShell>
  );
}
