'use client';

import React, { useState } from 'react';
import Image, { type StaticImageData } from 'next/image';
import tabflowShot from '@/public/assets/projects/tabflow.webp';
import xiangqiShot from '@/public/assets/projects/xiangqi.webp';
import { cn } from '@/lib/utils';

interface ProjectPreviewFrameProps {
  projectId: string;
  alt?: string;
}

const PREVIEW_IMAGES: Record<string, { src: StaticImageData; alt: string; testId: string }> = {
  tabflow: {
    src: tabflowShot,
    alt: 'TabFlow board with three saved tab groups, links sub-grouped by domain, and YouTube videos showing their durations',
    testId: 'preview-tabflow',
  },
  xiangqi: {
    src: xiangqiShot,
    alt: 'Xiangqi Master board at the start of a game against the medium AI, with the Elo and game mode panel on the right',
    testId: 'preview-xiangqi',
  },
};

export default function ProjectPreviewFrame({ projectId, alt }: ProjectPreviewFrameProps) {
  const preview = PREVIEW_IMAGES[projectId] ?? PREVIEW_IMAGES.tabflow;
  const [loaded, setLoaded] = useState(false);

  return (
    <div
      data-testid={preview.testId}
      aria-busy={!loaded}
      className={cn(
        'relative w-full aspect-[16/9] overflow-hidden bg-[var(--surface-subtle)]',
        !loaded && 'skeleton'
      )}
    >
      <Image
        src={preview.src}
        alt={alt ?? preview.alt}
        placeholder="blur"
        sizes="(min-width: 1120px) 1056px, 100vw"
        onLoad={() => setLoaded(true)}
        className="w-full h-full object-cover object-top block transition-transform duration-700 ease-out group-hover:scale-[1.015]"
      />
    </div>
  );
}
