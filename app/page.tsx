import React from 'react';
import TopNav from '@/components/TopNav';
import HeroSection from '@/components/HeroSection';
import FeaturedProjectsSection from '@/components/FeaturedProjectsSection';
import CapabilitiesSection from '@/components/CapabilitiesSection';
import ArchiveSection from '@/components/ArchiveSection';
import ExperienceSection from '@/components/ExperienceSection';
import ContactFooter from '@/components/ContactFooter';
import SmoothScroll from '@/components/SmoothScroll';

export default function HomePage() {
  return (
    <div id="top" className="paper min-h-screen overflow-x-clip bg-[#FAFAF8] text-[#141413] selection:bg-[#1F4E3D] selection:text-white">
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
  );
}
