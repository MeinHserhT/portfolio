'use client';

import React, { useState } from 'react';
import { AlertCircle, ArrowUpRight, Check, Copy, Mail } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CONTACT_DETAILS } from '@/lib/portfolio-data';
import { SPRING_SNAPPY } from '@/lib/motion';
import { cn } from '@/lib/utils';
import { useLanguage } from './LanguageProvider';
import SectionHeader from './SectionHeader';
import { Tooltip } from './Tooltip';
import { buttonVariants } from './ui/button';

type CopyState = 'idle' | 'copied' | 'error';

const linkClass =
  'underline decoration-[var(--border)] underline-offset-4 hover:text-[var(--accent-text)] hover:decoration-[var(--accent-text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]';

export default function ContactFooter() {
  const { copy } = useLanguage();
  const { contactSection, hero } = copy;
  const [copyState, setCopyState] = useState<CopyState>('idle');
  const [shakeCount, setShakeCount] = useState(0);

  const handleCopyEmail = async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard API unavailable');
      await navigator.clipboard.writeText(CONTACT_DETAILS.email);
      setCopyState('copied');
    } catch {
      // Shake on error when clipboard copy fails
      setCopyState('error');
      setShakeCount((n) => n + 1);
    }
    setTimeout(() => setCopyState('idle'), 2000);
  };

  const copyConfig: Record<CopyState, { icon: typeof Copy; text: string }> = {
    idle: { icon: Copy, text: contactSection.copyIdle },
    copied: { icon: Check, text: contactSection.copyCopied },
    error: { icon: AlertCircle, text: contactSection.copyError },
  };
  const { icon: CopyIcon, text: copyText } = copyConfig[copyState];

  const rows: { id: string; label: string; value: React.ReactNode }[] = [
    {
      id: 'email',
      label: contactSection.labels.email,
      value: (
        <a href={CONTACT_DETAILS.emailHref} className={linkClass}>
          {CONTACT_DETAILS.email}
        </a>
      ),
    },
    {
      id: 'phone',
      label: contactSection.labels.phone,
      value: (
        <a href={CONTACT_DETAILS.phoneHref} className={cn(linkClass, 'tabular-nums')}>
          {CONTACT_DETAILS.phoneDisplay}
        </a>
      ),
    },
    {
      id: 'linkedin',
      label: contactSection.labels.linkedin,
      value: (
        <a
          href={CONTACT_DETAILS.linkedinUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(linkClass, 'inline-flex items-center gap-1')}
        >
          {CONTACT_DETAILS.linkedinDisplay}
          <ArrowUpRight strokeWidth={1.75} className="size-4 shrink-0" aria-hidden="true" />
        </a>
      ),
    },
    {
      id: 'github',
      label: contactSection.labels.github,
      value: (
        <a
          href={CONTACT_DETAILS.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(linkClass, 'inline-flex items-center gap-1')}
        >
          {CONTACT_DETAILS.githubDisplay}
          <ArrowUpRight strokeWidth={1.75} className="size-4 shrink-0" aria-hidden="true" />
        </a>
      ),
    },
  ];

  return (
    <footer id="contact" aria-labelledby="contact-heading" className="pt-14 sm:pt-24 pb-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-14 border-b border-[var(--border)]">
        <div className="lg:col-span-6">
          <SectionHeader
            id="contact-heading"
            stacked
            title={contactSection.title}
            description={contactSection.description}
          />

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={CONTACT_DETAILS.emailHref}
              className={buttonVariants({ variant: 'primary', size: 'md', className: 'flex-1 sm:flex-initial' })}
            >
              <Mail strokeWidth={1.75} aria-hidden="true" />
              <span>{contactSection.emailCta}</span>
            </a>

            <Tooltip
              content={
                copyState === 'error'
                  ? contactSection.copyErrorTooltip
                  : CONTACT_DETAILS.email
              }
              side="top"
            >
              <button
                key={shakeCount}
                type="button"
                onClick={handleCopyEmail}
                aria-live="polite"
                className={buttonVariants({
                  variant: 'secondary',
                  size: 'md',
                  className: cn(
                    'group flex-1 sm:flex-initial min-w-[9.5rem]',
                    copyState === 'error' &&
                      'animate-shake border-[var(--error)] text-[var(--error)] hover:border-[var(--error)]'
                  ),
                })}
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={`${copyState}-${copyText}`}
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={SPRING_SNAPPY}
                    className="inline-flex items-center gap-2"
                  >
                    <CopyIcon
                      strokeWidth={1.75}
                      className={copyState === 'copied' ? 'text-[var(--accent-text)] group-hover:text-current' : undefined}
                      aria-hidden="true"
                    />
                    <span>{copyText}</span>
                  </motion.span>
                </AnimatePresence>
              </button>
            </Tooltip>
          </div>
        </div>

        <dl className="lg:col-span-6 self-end divide-y divide-[var(--border)] border-t border-b border-[var(--border)]">
          {rows.map((row) => (
            <div
              key={row.id}
              className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-1"
            >
              <dt className="text-sm text-[var(--ink-muted)]">{row.label}</dt>
              <dd className="text-sm text-[var(--ink)] break-all sm:break-normal">{row.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <p className="pt-6 text-sm text-[var(--ink-muted)] tabular-nums">
        © {new Date().getFullYear()} {hero.name}
      </p>
    </footer>
  );
}
