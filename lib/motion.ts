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
