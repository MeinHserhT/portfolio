import type { Metadata } from 'next';
import PortfolioHomeView from '@/components/PortfolioHomeView';
import { buildPageMetadata } from '@/lib/metadata';
import { PORTFOLIO_COPY } from '@/lib/portfolio-data';

export const metadata: Metadata = buildPageMetadata({
  locale: 'en',
  enPath: '/',
  title: PORTFOLIO_COPY.en.meta.title,
  description: PORTFOLIO_COPY.en.meta.description,
});

export default function HomePage() {
  return <PortfolioHomeView locale="en" />;
}
