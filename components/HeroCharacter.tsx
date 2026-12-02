'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import heroPortrait from '@/public/assets/hero-character.webp';
import { cn } from '@/lib/utils';

export default function HeroCharacter() {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="rise [animation-delay:240ms] flex justify-center lg:justify-end">
      <div
        aria-busy={!loaded}
        className={cn(
          'relative w-full max-w-[240px] sm:max-w-[280px] lg:max-w-[290px] xl:max-w-[310px] aspect-[4/5] overflow-hidden rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface-subtle)]',
          !loaded && 'skeleton'
        )}
      >
        <Image
          src={heroPortrait}
          alt="Three-color Risograph portrait of Vo Ngoc Minh in charcoal ink, forest green, and warm terracotta on cream paper"
          priority
          placeholder="blur"
          sizes="(min-width: 1280px) 310px, (min-width: 1024px) 290px, (min-width: 640px) 280px, 240px"
          onLoad={() => setLoaded(true)}
          className="w-full h-full object-cover block select-none"
        />
      </div>
    </div>
  );
}
