'use client';

import React, { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import type { Locale } from '@/lib/portfolio-data';

interface ProjectPreviewFrameProps {
  projectId: string;
  imagePath?: string;
  alt?: string;
  title?: string;
  locale?: Locale;
  loadingLabel?: string;
  errorLabel?: string;
  className?: string;
}

const PREVIEW_DEFAULTS: Record<string, { src: string; alt: string; testId: string }> = {
  tabflow: {
    src: '/assets/projects/tabflow.webp',
    alt: 'TabFlow board with three saved tab groups, links sub-grouped by domain, and YouTube videos showing their durations',
    testId: 'preview-tabflow',
  },
  xiangqi: {
    src: '/assets/projects/xiangqi.webp',
    alt: 'Xiangqi Master board at the start of a game against the medium AI, with the Elo and game mode panel on the right',
    testId: 'preview-xiangqi',
  },
};

type FrameStatus = 'loading' | 'loaded' | 'error';

export default function ProjectPreviewFrame({
  projectId,
  imagePath,
  alt,
  title,
  locale = 'en',
  loadingLabel,
  errorLabel,
  className,
}: ProjectPreviewFrameProps) {
  const fallback = PREVIEW_DEFAULTS[projectId] ?? PREVIEW_DEFAULTS.tabflow;
  const src = imagePath ?? fallback.src;
  const resolvedAlt = alt ?? fallback.alt;
  const label = title ?? projectId;

  const imgRef = useRef<HTMLImageElement>(null);
  const [status, setStatus] = useState<FrameStatus>('loading');

  // Reconcile cached images that finish decoding before hydration attaches onLoad
  useEffect(() => {
    const img = imgRef.current;
    if (!img) return;
    if (img.complete) {
      setStatus(img.naturalWidth > 0 ? 'loaded' : 'error');
    } else {
      setStatus('loading');
    }
  }, [src]);

  const loadingText = loadingLabel
    ? `${loadingLabel}: ${label}`
    : locale === 'vi'
      ? `Đang tải ảnh xem trước của ${label}`
      : `Loading preview image for ${label}`;

  const errorHeading =
    errorLabel ??
    (locale === 'vi'
      ? `Không tải được ảnh xem trước của ${label}`
      : `Preview unavailable for ${label}`);

  const errorDetail =
    locale === 'vi'
      ? 'Mở liên kết ứng dụng trực tiếp để xem giao diện đang chạy.'
      : 'Open the live application link to inspect the deployed interface directly.';

  return (
    <div
      data-testid={fallback.testId}
      aria-busy={status === 'loading'}
      className={cn(
        'relative w-full aspect-[16/9] overflow-hidden rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface-subtle)]',
        className
      )}
    >
      {status === 'loading' && (
        <div
          aria-hidden="true"
          className="skeleton absolute inset-0 z-0 bg-[var(--surface-subtle)]"
        />
      )}

      {status === 'loading' && <span className="sr-only">{loadingText}</span>}

      {status === 'error' ? (
        <div
          role="status"
          className="absolute inset-0 flex flex-col items-start justify-center gap-2 p-6 sm:p-8 bg-[var(--surface-subtle)] text-left"
        >
          <span
            aria-hidden="true"
            className="block w-8 h-[2px] bg-[var(--accent)] mb-1"
          />
          <p className="font-display font-semibold text-[length:var(--text-body)] text-[var(--ink)]">
            {errorHeading}
          </p>
          <p className="text-[length:var(--text-sm)] leading-[1.5] text-[var(--ink-secondary)] max-w-[44ch]">
            {errorDetail}
          </p>
        </div>
      ) : (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          ref={imgRef}
          src={src}
          alt={resolvedAlt}
          width={1600}
          height={900}
          loading="lazy"
          decoding="async"
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('error')}
          className="relative z-10 block w-full h-full object-cover object-top"
        />
      )}
    </div>
  );
}
