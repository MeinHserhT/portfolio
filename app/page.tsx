import React from 'react';
import TopNav from '@/components/TopNav';
import HeroSection from '@/components/HeroSection';
import FeaturedProjectsSection from '@/components/FeaturedProjectsSection';
import CapabilitiesSection from '@/components/CapabilitiesSection';
import ArchiveSection from '@/components/ArchiveSection';
import ExperienceSection from '@/components/ExperienceSection';
import ContactFooter from '@/components/ContactFooter';
import SmoothScroll from '@/components/SmoothScroll';
import MotionShell from '@/components/MotionShell';
import {
  CAPABILITY_GROUPS,
  CONTACT_DETAILS,
  EDUCATION_ITEM,
  EXPERIENCE_ITEMS,
  HERO_CONTENT,
  PORTFOLIO_COPY,
} from '@/lib/portfolio-data';
import { SITE_URL } from '@/lib/site-config';

const STRUCTURED_DATA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person',
      '@id': `${SITE_URL}/#person`,
      name: HERO_CONTENT.name,
      alternateName: PORTFOLIO_COPY.vi.hero.name,
      jobTitle: HERO_CONTENT.headline,
      description: PORTFOLIO_COPY.en.meta.description,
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
      url: SITE_URL,
      name: PORTFOLIO_COPY.en.meta.title,
      description: PORTFOLIO_COPY.en.meta.description,
      inLanguage: ['en', 'vi'],
      author: {
        '@id': `${SITE_URL}/#person`,
      },
    },
  ],
};

// Escape "<" so embedded JSON-LD cannot prematurely close its script tag.
const STRUCTURED_DATA_JSON = JSON.stringify(STRUCTURED_DATA).replace(/</g, '\\u003c');

export default function HomePage() {
  return (
    <MotionShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: STRUCTURED_DATA_JSON }}
      />
      <div
        id="top"
        className="min-h-screen overflow-x-clip bg-[var(--bg)] text-[var(--ink)] selection:bg-[var(--accent)] selection:text-[var(--accent-fg)]"
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:z-50 focus:inline-flex focus:items-center focus:min-h-11 focus:px-4 focus:py-2 focus:rounded-[var(--radius-control)] focus:bg-[var(--accent)] focus:text-[var(--accent-fg)] focus:text-[length:var(--text-sm)] focus:font-semibold"
        >
          Skip to main content
        </a>
        <TopNav />
        <main id="main-content" tabIndex={-1}>
          <HeroSection />
          <div className="max-w-[1160px] mx-auto px-4 sm:px-8">
            <FeaturedProjectsSection />
            <CapabilitiesSection />
            <ArchiveSection />
            <ExperienceSection />
          </div>
        </main>
        <ContactFooter />
        <SmoothScroll />
      </div>
    </MotionShell>
  );
}
