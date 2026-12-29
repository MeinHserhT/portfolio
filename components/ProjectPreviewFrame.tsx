'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import type { Locale } from '@/lib/portfolio-data';

interface ProjectPreviewFrameProps {
  imagePath: string;
  alt: string;
  title: string;
  locale?: Locale;
  loadingLabel: string;
  errorLabel: string;
  className?: string;
}

type FrameStatus = 'loading' | 'loaded' | 'error';

export default function ProjectPreviewFrame({
  imagePath,
  alt,
  title,
  locale = 'en',
  loadingLabel,
  errorLabel,
  className,
}: ProjectPreviewFrameProps) {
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
  }, [imagePath]);

  const errorDetail =
    locale === 'vi'
      ? 'Mở liên kết ứng dụng trực tiếp để xem giao diện đang chạy.'
      : 'Open the live application link to inspect the deployed interface directly.';

  return (
    <div
      aria-busy={status === 'loading'}
      className={`relative w-full aspect-[16/9] overflow-hidden rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface-subtle)]${
        className ? ` ${className}` : ''
      }`}
    >
      {status === 'loading' && (
        <div
          aria-hidden="true"
          className="skeleton absolute inset-0 z-0 bg-[var(--surface-subtle)]"
        />
      )}

      {status === 'loading' && (
        <span className="sr-only">{`${loadingLabel}: ${title}`}</span>
      )}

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
            {errorLabel}
          </p>
          <p className="text-[length:var(--text-sm)] leading-[1.5] text-[var(--ink-secondary)] max-w-[44ch]">
            {errorDetail}
          </p>
        </div>
      ) : (
        <Image
          ref={imgRef}
          src={imagePath}
          alt={alt}
          width={1600}
          height={900}
          sizes="(max-width: 1024px) 100vw, 660px"
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('error')}
          className="relative z-10 block w-full h-full object-cover object-top"
        />
      )}
    </div>
  );
}
