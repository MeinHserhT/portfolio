'use client';

import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { CONTACT_DETAILS } from '@/lib/portfolio-data';

const NAV_LINKS = [
  { href: '#projects', label: 'Projects' },
  { href: '#capabilities', label: 'Capabilities' },
  { href: '#archive', label: 'Archive' },
  { href: '#experience', label: 'Experience' },
  { href: '#contact', label: 'Contact' },
];

export default function TopNav() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#FAFAF8]/95 backdrop-blur-sm border-b border-[#E5E5E0]">
      <div className="max-w-[1120px] mx-auto h-14 px-4 sm:px-8 flex items-center justify-between gap-4 sm:gap-8">
        <a
          href="#top"
          onClick={() => setMobileMenuOpen(false)}
          className="font-serif text-base sm:text-lg font-medium tracking-tight text-[#141413] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1F4E3D]"
        >
          Vo Ngoc Minh
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm text-[#575754]"
        >
          {NAV_LINKS.slice(0, 4).map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="py-1 hover:text-[#141413] underline-offset-4 hover:underline transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1F4E3D]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <a
            href={CONTACT_DETAILS.emailHref}
            className="inline-flex items-center justify-center px-3.5 sm:px-4 py-2 text-xs font-medium text-white bg-[#1F4E3D] hover:bg-[#173B2E] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F4E3D]"
          >
            Email Minh
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-9 h-9 border border-[#E5E5E0] bg-white text-[#141413] hover:border-[#141413] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1F4E3D]"
          >
            {mobileMenuOpen ? (
              <X className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Menu className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[#E5E5E0] bg-[#FAFAF8] px-4 py-2 divide-y divide-[#E5E5E0]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between py-3 text-sm font-medium text-[#141413] hover:text-[#1F4E3D] transition-colors focus-visible:outline-2 focus-visible:outline-[#1F4E3D]"
            >
              <span>{link.label}</span>
              <span aria-hidden="true" className="font-mono text-xs text-[#575754]">
                /
              </span>
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
