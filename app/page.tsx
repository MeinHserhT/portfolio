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

export default function HomePage() {
  return (
    <MotionShell>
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
