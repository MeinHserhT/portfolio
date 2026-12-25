import type { Metadata } from 'next';
import PortfolioHomeView from '@/components/PortfolioHomeView';
import { buildPageMetadata } from '@/lib/metadata';
import { PORTFOLIO_COPY } from '@/lib/portfolio-data';

export const metadata: Metadata = buildPageMetadata({
  locale: 'vi',
  enPath: '/',
  title: PORTFOLIO_COPY.vi.meta.title,
  description: PORTFOLIO_COPY.vi.meta.description,
});

export default function VietnameseHomePage() {
  return <PortfolioHomeView locale="vi" />;
}
