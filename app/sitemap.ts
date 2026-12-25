import type { MetadataRoute } from 'next';
import { getProjectPath, PROJECT_SLUGS } from '@/lib/i18n-routes';
import { SITE_URL } from '@/lib/site-config';

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  const homeEntries: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified,
      changeFrequency: 'monthly',
      priority: 1,
      alternates: {
        languages: {
          en: SITE_URL,
          vi: `${SITE_URL}/vi`,
        },
      },
    },
    {
      url: `${SITE_URL}/vi`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.95,
      alternates: {
        languages: {
          en: SITE_URL,
          vi: `${SITE_URL}/vi`,
        },
      },
    },
  ];

  const projectEntries: MetadataRoute.Sitemap = PROJECT_SLUGS.flatMap((slug) => {
    const enUrl = `${SITE_URL}${getProjectPath(slug, 'en')}`;
    const viUrl = `${SITE_URL}${getProjectPath(slug, 'vi')}`;
    const alternates = {
      languages: {
        en: enUrl,
        vi: viUrl,
      },
    };

    return [
      {
        url: enUrl,
        lastModified,
        changeFrequency: 'monthly' as const,
        priority: 0.85,
        alternates,
      },
      {
        url: viUrl,
        lastModified,
        changeFrequency: 'monthly' as const,
        priority: 0.85,
        alternates,
      },
    ];
  });

  return [...homeEntries, ...projectEntries];
}
