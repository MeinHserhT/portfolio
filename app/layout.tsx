import type { Metadata, Viewport } from 'next';
import { Bricolage_Grotesque, Be_Vietnam_Pro } from 'next/font/google';
import './globals.css';

const bricolage = Bricolage_Grotesque({
  subsets: ['latin', 'vietnamese'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-bricolage',
  display: 'swap',
});

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600'],
  variable: '--font-be-vietnam',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Vo Ngoc Minh | Technical Consultant & Web Developer',
  description:
    'Personal portfolio of Vo Ngoc Minh, Technical Consultant and Web Developer based in Kuala Lumpur, Malaysia. Building web applications with Next.js, React, and TypeScript.',
  openGraph: {
    title: 'Vo Ngoc Minh | Technical Consultant & Web Developer',
    description:
      'Personal portfolio of Vo Ngoc Minh, Technical Consultant and Web Developer based in Kuala Lumpur, Malaysia.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Vo Ngoc Minh | Technical Consultant & Web Developer',
    description:
      'Personal portfolio of Vo Ngoc Minh, Technical Consultant and Web Developer based in Kuala Lumpur, Malaysia.',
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

// Apply saved theme before first paint; dark studio is the default when unset.
const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('theme');var r=document.documentElement;if(t==='light'){r.classList.remove('dark');r.style.colorScheme='light';}else{r.classList.add('dark');r.style.colorScheme='dark';}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${bricolage.variable} ${beVietnamPro.variable} dark scroll-smooth`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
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
