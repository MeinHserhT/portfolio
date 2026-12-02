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
        <TopNav />
        <main className="max-w-[1120px] mx-auto px-4 sm:px-8">
          <HeroSection />
          <FeaturedProjectsSection />
          <CapabilitiesSection />
          <ArchiveSection />
          <ExperienceSection />
          <ContactFooter />
        </main>
        <SmoothScroll />
      </div>
    </MotionShell>
  );
}
