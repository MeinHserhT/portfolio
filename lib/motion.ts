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

export const SMOOTH_SCROLL_MIN_MS = 750;
export const SMOOTH_SCROLL_MAX_MS = 1600;
export const SMOOTH_SCROLL_MS_PER_PX = 0.22;

export function easeInOutCubic(t: number): number {
  const clamped = Math.min(1, Math.max(0, t));
  return clamped < 0.5
    ? 4 * clamped * clamped * clamped
    : 1 - (-2 * clamped + 2) ** 3 / 2;
}

// Explicit user-clicked anchor navigation keeps gradual scrolling even when OS animation effects are off.
export function computeScrollDuration(distancePx: number): number {
  const distance = Math.abs(distancePx);
  if (distance < 2) return 0;
  return Math.min(
    SMOOTH_SCROLL_MAX_MS,
    Math.round(SMOOTH_SCROLL_MIN_MS + distance * SMOOTH_SCROLL_MS_PER_PX)
  );
}

export function clampScrollDestination(
  targetTop: number,
  scrollHeight: number,
  viewportHeight: number
): number {
  const maxScroll = Math.max(0, scrollHeight - viewportHeight);
  return Math.min(maxScroll, Math.max(0, targetTop));
}

export const ANCHOR_SCROLL_MAX_DELAY_MS = 600;

export function parseAnchorScrollDelay(raw: string | undefined): number {
  if (!raw) return 0;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed <= 0) return 0;
  return Math.min(ANCHOR_SCROLL_MAX_DELAY_MS, Math.round(parsed));
}

