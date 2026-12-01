'use client';

import React, { useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { CONTACT_DETAILS, HERO_CONTENT } from '@/lib/portfolio-data';

export default function ContactFooter() {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_DETAILS.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <footer
      id="contact"
      aria-labelledby="contact-heading"
      className="py-12 sm:py-24"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 pb-12 sm:pb-14 border-b border-[#E5E5E0]">
        <div className="reveal lg:col-span-6">
          <p className="text-xs font-mono text-[#575754] mb-2">
            05 · Public Contact Details
          </p>
          <h2
            id="contact-heading"
            className="font-serif text-2xl sm:text-3xl font-normal tracking-tight text-[#141413] mb-3.5 sm:mb-4"
          >
            Direct Contact
          </h2>
          <p className="text-sm sm:text-[15px] text-[#575754] leading-relaxed max-w-md mb-6">
            Based in {CONTACT_DETAILS.location}. Reach out directly via email, phone, LinkedIn, or GitHub for technical consulting and web development roles.
          </p>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <a
              href={CONTACT_DETAILS.emailHref}
              className="sweep group flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] text-xs font-medium text-white bg-[#1F4E3D] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F4E3D]"
            >
              <span>Email Minh</span>
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={handleCopyEmail}
              className="sweep group [--sweep:#141413] flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-xs font-mono text-[#141413] hover:text-white bg-white border border-[#E5E5E0] hover:border-[#141413] transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F4E3D]"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#1F4E3D] group-hover:text-white" aria-hidden="true" />
                  <span>Copied Address</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copy Email</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <dl className="divide-y divide-[#E5E5E0] border-t border-b border-[#E5E5E0]">
            <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <dt className="text-xs font-mono text-[#575754]">Email</dt>
              <dd className="text-xs sm:text-sm font-mono text-[#141413] break-all sm:break-normal">
                <a
                  href={CONTACT_DETAILS.emailHref}
                  className="hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F4E3D]"
                >
                  {CONTACT_DETAILS.email}
                </a>
              </dd>
            </div>

            <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <dt className="text-xs font-mono text-[#575754]">Phone</dt>
              <dd className="text-xs sm:text-sm font-mono text-[#141413] tabular-nums">
                <a
                  href={CONTACT_DETAILS.phoneHref}
                  className="hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F4E3D]"
                >
                  {CONTACT_DETAILS.phoneDisplay}
                </a>
              </dd>
            </div>

            <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <dt className="text-xs font-mono text-[#575754]">LinkedIn</dt>
              <dd className="text-xs sm:text-sm font-mono text-[#141413] break-all sm:break-normal">
                <a
                  href={CONTACT_DETAILS.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F4E3D]"
                >
                  <span>{CONTACT_DETAILS.linkedinDisplay}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </a>
              </dd>
            </div>

            <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <dt className="text-xs font-mono text-[#575754]">GitHub</dt>
              <dd className="text-xs sm:text-sm font-mono text-[#141413] break-all sm:break-normal">
                <a
                  href={CONTACT_DETAILS.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F4E3D]"
                >
                  <span>{CONTACT_DETAILS.githubDisplay}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </a>
              </dd>
            </div>

            <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <dt className="text-xs font-mono text-[#575754]">Location</dt>
              <dd className="text-xs sm:text-sm font-mono text-[#141413]">
                {CONTACT_DETAILS.location}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="pt-6 sm:pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 text-xs font-mono text-[#575754]">
        <span>
          {HERO_CONTENT.name} · {HERO_CONTENT.headline}
        </span>
        <span>Built with Next.js, TypeScript, and Tailwind CSS</span>
      </div>
    </footer>
  );
}
