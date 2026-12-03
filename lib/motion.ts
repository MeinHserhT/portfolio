import type { Transition } from 'motion/react';

export const EASE_OUT_STUDIO: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const TRANSITION_FAST: Transition = {
  duration: 0.18,
  ease: EASE_OUT_STUDIO,
};

export const TRANSITION_BASE: Transition = {
  duration: 0.24,
  ease: EASE_OUT_STUDIO,
};

export const SPRING_SNAPPY: Transition = {
  type: 'spring',
  stiffness: 460,
  damping: 34,
  mass: 0.72,
};

export const SPRING_GENTLE: Transition = {
  type: 'spring',
  stiffness: 300,
  damping: 28,
  mass: 0.85,
};

export const REVEAL_VIEWPORT = {
  once: true,
  amount: 'some' as const,
};

// Freeze CSS transitions for one paint frame while toggling .dark so all tokens update together.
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
    // Storage may be unavailable in restricted contexts.
  }

  void root.offsetHeight;
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      root.classList.remove('theme-switching');
    });
  });

  return targetDark;
}
