import type { Metadata } from 'next';
import { getAlternatePaths, switchLocalePath } from './i18n-routes';
import { HERO_CONTENT, type Locale } from './portfolio-data';
import { SITE_URL } from './site-config';

interface BuildPageMetadataOptions {
  locale: Locale;
  enPath: string;
  title: string;
  description: string;
}

export function buildPageMetadata({
  locale,
  enPath,
  title,
  description,
}: BuildPageMetadataOptions): Metadata {
  const canonicalPath = switchLocalePath(enPath, locale);
  const alternates = getAlternatePaths(enPath);

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    alternates: {
      canonical: canonicalPath,
      languages: {
        en: alternates.en,
        vi: alternates.vi,
        'x-default': alternates.xDefault,
      },
    },
    openGraph: {
      title,
      description,
      url: canonicalPath,
      siteName: HERO_CONTENT.name,
      locale: locale === 'vi' ? 'vi_VN' : 'en_US',
      alternateLocale: [locale === 'vi' ? 'en_US' : 'vi_VN'],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}
