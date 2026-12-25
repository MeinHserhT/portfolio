import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ProjectCaseStudyView from '@/components/ProjectCaseStudyView';
import { getCaseStudy } from '@/lib/case-studies';
import { isProjectSlug, PROJECT_SLUGS } from '@/lib/i18n-routes';
import { buildPageMetadata } from '@/lib/metadata';
import { HERO_CONTENT } from '@/lib/portfolio-data';

export function generateStaticParams() {
  return PROJECT_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (!isProjectSlug(slug)) return {};

  const study = getCaseStudy(slug, 'en');
  return buildPageMetadata({
    locale: 'en',
    enPath: `/projects/${slug}`,
    title: `${study.title} - Case Study | ${HERO_CONTENT.name}`,
    description: study.metaDescription,
  });
}

export default async function ProjectCaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!isProjectSlug(slug)) {
    notFound();
  }

  return <ProjectCaseStudyView slug={slug} locale="en" />;
}
