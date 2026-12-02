'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import { motion, useMotionValue, useSpring } from 'motion/react';
import { rubberBand, SPRING_GENTLE } from '@/lib/motion';

/**
 * Interactive Studio Ghibli character with subtle iOS-style rubber-band drag
 * resistance (Hack #10) and velocity-preserving spring snapback (Hack #9).
 */
export default function HeroCharacter() {
  const dragOrigin = useRef<{ x: number; y: number } | null>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, SPRING_GENTLE);
  const y = useSpring(rawY, SPRING_GENTLE);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Only engage rubber-band drag for mouse/pen so touch scrolling stays natural
    if (e.pointerType === 'touch' || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragOrigin.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragOrigin.current) return;
    const dx = e.clientX - dragOrigin.current.x;
    const dy = e.clientY - dragOrigin.current.y;
    rawX.set(rubberBand(dx, 20, 0.55));
    rawY.set(rubberBand(dy, 16, 0.55));
  };

  const release = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragOrigin.current) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragOrigin.current = null;
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <div className="rise [animation-delay:240ms] flex justify-center lg:justify-end">
      <motion.div
        style={{ x, y }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={release}
        onPointerCancel={release}
        className="relative w-full max-w-[230px] sm:max-w-[270px] lg:max-w-[290px] xl:max-w-[330px] cursor-grab active:cursor-grabbing select-none"
      >
        {/* Subtle warm radial glow in dark mode so the soft watercolor wash remains crisp */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden dark:block absolute inset-4 rounded-full bg-[radial-gradient(circle,rgba(250,250,248,0.12)_0%,rgba(250,250,248,0)_72%)]"
        />
        <Image
          src="/assets/hero-character.webp"
          alt="Studio Ghibli style illustration of Vo Ngoc Minh seated beside a minimal laptop and a forest-green coffee mug"
          width={760}
          height={878}
          priority
          draggable={false}
          sizes="(min-width: 1280px) 330px, (min-width: 1024px) 290px, (min-width: 640px) 270px, 230px"
          className="relative w-full h-auto block select-none pointer-events-none"
        />
      </motion.div>
    </div>
  );
}
