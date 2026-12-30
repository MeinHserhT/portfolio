import CapabilitiesSection from '@/components/CapabilitiesSection';
import ContactFooter from '@/components/ContactFooter';
import ExperienceSection from '@/components/ExperienceSection';
import FeaturedProjectsSection from '@/components/FeaturedProjectsSection';
import HeroSection from '@/components/HeroSection';
import { LanguageProvider } from '@/components/LanguageProvider';
import SmoothScroll from '@/components/SmoothScroll';
import ToolingSection from '@/components/ToolingSection';
import { TooltipProvider } from '@/components/Tooltip';
import TopNav from '@/components/TopNav';
import { getHomePath } from '@/lib/i18n-routes';
import {
  CAPABILITY_GROUPS,
  CONTACT_DETAILS,
  EDUCATION_ITEM,
  EXPERIENCE_ITEMS,
  HERO_CONTENT,
  PORTFOLIO_COPY,
  type Locale,
} from '@/lib/portfolio-data';
import { SITE_URL } from '@/lib/site-config';

function buildStructuredDataJson(locale: Locale): string {
  const copy = PORTFOLIO_COPY[locale];
  const pageUrl = `${SITE_URL}${getHomePath(locale)}`;

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': `${SITE_URL}/#person`,
        name: HERO_CONTENT.name,
        alternateName: PORTFOLIO_COPY.vi.hero.name,
        jobTitle: copy.hero.headline,
        description: copy.meta.description,
        url: SITE_URL,
        email: CONTACT_DETAILS.emailHref,
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Kuala Lumpur',
          addressCountry: 'MY',
        },
        worksFor: {
          '@type': 'Organization',
          name: EXPERIENCE_ITEMS[0].organization,
        },
        alumniOf: {
          '@type': 'CollegeOrUniversity',
          name: EDUCATION_ITEM.institution,
        },
        sameAs: [CONTACT_DETAILS.linkedinUrl, CONTACT_DETAILS.githubUrl],
        knowsAbout: CAPABILITY_GROUPS.flatMap((group) => group.skills),
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: pageUrl,
        name: copy.meta.title,
        description: copy.meta.description,
        inLanguage: locale === 'vi' ? 'vi-VN' : 'en-US',
        author: {
          '@id': `${SITE_URL}/#person`,
        },
      },
    ],
  };

  // Escape "<" so embedded JSON-LD cannot prematurely close its script tag.
  return JSON.stringify(structuredData).replace(/</g, '\\u003c');
}

export default function PortfolioHomeView({ locale }: { locale: Locale }) {
  const copy = PORTFOLIO_COPY[locale];
  const structuredDataJson = buildStructuredDataJson(locale);

  return (
    <LanguageProvider initialLocale={locale}>
      <TooltipProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: structuredDataJson }}
        />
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
          <main id="main-content" tabIndex={-1}>
            {/* Dedicated executive CV header shown only when printing / saving to PDF */}
            <div className="print-only max-w-[1160px] mx-auto px-4 sm:px-8 pb-4 border-b-2 border-[var(--ink)]">
              <h1 className="font-display font-bold text-[22pt] leading-tight text-[var(--ink)]">
                {copy.hero.name}
              </h1>
              <p className="mt-1 font-display font-semibold text-[12pt] text-[var(--accent-text)]">
                {copy.hero.headline}
              </p>
              <p className="mt-2 text-[9.5pt] text-[var(--ink-secondary)]">
                {CONTACT_DETAILS.location} ({CONTACT_DETAILS.timezone}) · {CONTACT_DETAILS.email} ·{' '}
                {CONTACT_DETAILS.phoneDisplay} · {CONTACT_DETAILS.githubDisplay} ·{' '}
                {CONTACT_DETAILS.linkedinDisplay}
              </p>
              <p className="mt-2 text-[10pt] text-[var(--ink)] leading-snug">
                {copy.hero.subheadline}
              </p>
            </div>

            <HeroSection />
            <div className="max-w-[1160px] mx-auto px-4 sm:px-8">
              <FeaturedProjectsSection />
              <CapabilitiesSection />
              <ToolingSection />
              <ExperienceSection />
            </div>
          </main>
          <ContactFooter />
          <SmoothScroll />
        </div>
      </TooltipProvider>
    </LanguageProvider>
  );
}
