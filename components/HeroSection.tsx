import React from 'react';
import Image from 'next/image';
import { ArrowDownRight, Mail } from 'lucide-react';
import { CONTACT_DETAILS, HERO_CONTENT } from '@/lib/portfolio-data';

export default function HeroSection() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="pt-9 pb-12 sm:pt-20 sm:pb-20 border-b border-[#E5E5E0]"
    >
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_290px] xl:grid-cols-[minmax(0,1fr)_330px] gap-8 lg:gap-10 items-center lg:items-end">
        <div className="min-w-0 max-w-3xl">
          <div className="rise flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] sm:text-xs font-mono text-[#575754] mb-4 sm:mb-5">
            <span>{HERO_CONTENT.location}</span>
            <span aria-hidden="true">·</span>
            <span>{HERO_CONTENT.currentFocus}</span>
          </div>

          <h1
            id="hero-heading"
            className="rise [animation-delay:90ms] font-serif text-3xl sm:text-5xl lg:text-[56px] font-normal tracking-tight text-[#141413] leading-[1.1]"
          >
            {HERO_CONTENT.name}
          </h1>

          <p className="rise [animation-delay:180ms] font-serif text-xl sm:text-3xl lg:text-[32px] font-normal tracking-tight text-[#333330] leading-[1.28] mt-2 mb-5 sm:mb-6">
            {HERO_CONTENT.headline}
          </p>

          <p className="rise [animation-delay:270ms] text-sm sm:text-base text-[#575754] leading-[1.72] max-w-[60ch] mb-7 sm:mb-8">
            {HERO_CONTENT.subheadline}
          </p>

          <div className="rise [animation-delay:360ms] grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-3 sm:gap-3.5">
            <a
              href="#projects"
              className="sweep group inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] text-xs font-medium text-white bg-[#1F4E3D] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F4E3D]"
            >
              <span>{HERO_CONTENT.primaryCta}</span>
              <ArrowDownRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" aria-hidden="true" />
            </a>

            <a
              href={CONTACT_DETAILS.emailHref}
              className="sweep [--sweep:#141413] inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[44px] text-xs font-medium text-[#141413] hover:text-white bg-white border border-[#E5E5E0] hover:border-[#141413] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F4E3D]"
            >
              <Mail className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{HERO_CONTENT.secondaryCta}</span>
            </a>
          </div>
        </div>

        <div className="rise [animation-delay:240ms] flex justify-center lg:justify-end">
          <div className="hero-figure w-full max-w-[230px] sm:max-w-[270px] lg:max-w-[290px] xl:max-w-[330px]">
            <Image
              src="/assets/hero-character.webp"
              alt="Studio Ghibli style illustration of Vo Ngoc Minh seated beside a minimal laptop and a forest-green coffee mug"
              width={760}
              height={878}
              priority
              sizes="(min-width: 1280px) 330px, (min-width: 1024px) 290px, (min-width: 640px) 270px, 230px"
              className="w-full h-auto block select-none"
            />
          </div>
        </div>
      </div>

      <dl className="rise [animation-delay:450ms] mt-10 sm:mt-14 grid grid-cols-2 lg:grid-cols-4 border-t border-l border-[#E5E5E0] bg-white">
        <div className="p-3.5 sm:p-5 border-r border-b border-[#E5E5E0]">
          <dt className="text-[11px] font-mono text-[#575754] mb-1">
            Current Role
          </dt>
          <dd className="text-xs font-medium text-[#141413] leading-snug">
            Technical Solution Specialist, TDCX
          </dd>
        </div>

        <div className="p-3.5 sm:p-5 border-r border-b border-[#E5E5E0]">
          <dt className="text-[11px] font-mono text-[#575754] mb-1">
            Core Stack
          </dt>
          <dd className="text-xs font-mono text-[#141413] leading-snug">
            Next.js · React · JavaScript · GTM / GA4
          </dd>
        </div>

        <div className="p-3.5 sm:p-5 border-r border-b border-[#E5E5E0]">
          <dt className="text-[11px] font-mono text-[#575754] mb-1">
            Featured Apps
          </dt>
          <dd className="text-xs font-medium text-[#141413] leading-snug">
            TabFlow · Xiangqi Master
          </dd>
        </div>

        <div className="p-3.5 sm:p-5 border-r border-b border-[#E5E5E0]">
          <dt className="text-[11px] font-mono text-[#575754] mb-1">
            Location
          </dt>
          <dd className="text-xs font-medium text-[#141413] leading-snug">
            Kuala Lumpur, Malaysia
          </dd>
        </div>
      </dl>
    </section>
  );
}
