import type { Metadata, Viewport } from 'next';
import { Bricolage_Grotesque, Be_Vietnam_Pro } from 'next/font/google';
import { HERO_CONTENT, PORTFOLIO_COPY } from '@/lib/portfolio-data';
import { SITE_URL } from '@/lib/site-config';
import './globals.css';

const bricolage = Bricolage_Grotesque({
  subsets: ['latin', 'vietnamese'],
  weight: ['600', '700'],
  variable: '--font-bricolage',
  display: 'swap',
});

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600'],
  variable: '--font-be-vietnam',
  display: 'swap',
});

const DEFAULT_META = PORTFOLIO_COPY.en.meta;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: DEFAULT_META.title,
  description: DEFAULT_META.description,
  authors: [{ name: HERO_CONTENT.name, url: SITE_URL }],
  creator: HERO_CONTENT.name,
  alternates: {
    canonical: '/',
    languages: {
      en: '/',
      vi: '/vi',
      'x-default': '/',
    },
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: DEFAULT_META.title,
    description: DEFAULT_META.description,
    url: '/',
    siteName: HERO_CONTENT.name,
    locale: 'en_US',
    alternateLocale: ['vi_VN'],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: DEFAULT_META.title,
    description: DEFAULT_META.description,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#0B0E11' },
    { media: '(prefers-color-scheme: light)', color: '#F7F8FA' },
  ],
};

// Apply saved theme and route language attribute before first paint.
const THEME_AND_LANG_INIT_SCRIPT = `(function(){try{var r=document.documentElement;var t=localStorage.getItem('theme');if(t==='light'){r.classList.remove('dark');r.style.colorScheme='light';}else{r.classList.add('dark');r.style.colorScheme='dark';}var p=location.pathname||'';r.lang=(p==='/vi'||p.indexOf('/vi/')===0)?'vi':'en';}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${bricolage.variable} ${beVietnamPro.variable} dark scroll-smooth`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_AND_LANG_INIT_SCRIPT }} />
      </head>
      <body
        suppressHydrationWarning
        className="font-sans bg-[var(--bg)] text-[var(--ink)] antialiased"
      >
        {children}
      </body>
    </html>
  );
}
