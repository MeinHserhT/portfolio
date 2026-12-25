import type { Locale } from './portfolio-data.ts';

export const PROJECT_SLUGS = ['tabflow', 'xiangqi', 'omnitool'] as const;

export type ProjectSlug = (typeof PROJECT_SLUGS)[number];

export function isProjectSlug(value: string): value is ProjectSlug {
  return (PROJECT_SLUGS as readonly string[]).includes(value);
}

function normalizePathname(pathname: string): string {
  if (!pathname || pathname === '/') return '/';
  const withLeadingSlash = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const trimmed = withLeadingSlash.replace(/\/+$/, '');
  return trimmed || '/';
}

export function getHomePath(locale: Locale): string {
  return locale === 'vi' ? '/vi' : '/';
}

export function getProjectPath(slug: ProjectSlug, locale: Locale): string {
  return locale === 'vi' ? `/vi/projects/${slug}` : `/projects/${slug}`;
}

export function getLocaleFromPathname(pathname: string): Locale {
  const normalized = normalizePathname(pathname);
  return normalized === '/vi' || normalized.startsWith('/vi/') ? 'vi' : 'en';
}

export function switchLocalePath(pathname: string, targetLocale: Locale): string {
  const normalized = normalizePathname(pathname);

  if (targetLocale === 'vi') {
    if (normalized === '/') return '/vi';
    if (normalized === '/vi' || normalized.startsWith('/vi/')) return normalized;
    return `/vi${normalized}`;
  }

  if (normalized === '/vi') return '/';
  if (normalized.startsWith('/vi/')) {
    return normalized.slice(3) || '/';
  }
  return normalized;
}

export function getAlternatePaths(enPath: string): {
  en: string;
  vi: string;
  xDefault: string;
} {
  const cleanEn = switchLocalePath(enPath, 'en');
  const cleanVi = switchLocalePath(cleanEn, 'vi');
  return {
    en: cleanEn,
    vi: cleanVi,
    xDefault: cleanEn,
  };
}
