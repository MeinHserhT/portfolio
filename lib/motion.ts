import type { Transition } from 'motion/react';

/** Velocity-preserving snappy spring for tabs, directional slides, and tooltips. */
export const SPRING_SNAPPY: Transition = {
  type: 'spring',
  stiffness: 460,
  damping: 34,
  mass: 0.72,
};

/** Gentle velocity spring for height changes and rubber-band snapback. */
export const SPRING_GENTLE: Transition = {
  type: 'spring',
  stiffness: 300,
  damping: 28,
  mass: 0.85,
};

/**
 * iOS-style asymptotic rubber-band resistance: pulls feel responsive near origin
 * and smoothly resist past `maxTravel` without ever hitting a hard wall.
 */
export function rubberBand(distance: number, maxTravel = 18, stiffness = 0.55): number {
  if (distance === 0) return 0;
  const sign = Math.sign(distance);
  const abs = Math.abs(distance);
  return sign * ((abs * stiffness * maxTravel) / (abs * stiffness + maxTravel));
}

/**
 * Instant theme switch: disables all CSS transitions for one paint frame while
 * toggling `.dark` on `<html>`, preventing muddy out-of-sync color fades.
 */
export function toggleThemeInstant(nextDark?: boolean): boolean {
  const root = document.documentElement;
  const targetDark =
    typeof nextDark === 'boolean' ? nextDark : !root.classList.contains('dark');

  root.classList.add('theme-switching');
  root.classList.toggle('dark', targetDark);
  root.style.colorScheme = targetDark ? 'dark' : 'light';

  try {
    localStorage.setItem('theme', targetDark ? 'dark' : 'light');
  } catch {
    // Storage may be unavailable in restricted contexts
  }

  // Force style flush so every element paints the new tokens before re-enabling transitions
  void root.offsetHeight;
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      root.classList.remove('theme-switching');
    });
  });

  return targetDark;
}
