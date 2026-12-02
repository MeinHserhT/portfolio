import type {Metadata} from 'next';
import {
  Playfair_Display,
  Be_Vietnam_Pro,
  JetBrains_Mono,
} from 'next/font/google';
import './globals.css';

const playfair = Playfair_Display({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-playfair',
  display: 'swap',
});

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-be-vietnam',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Vo Ngoc Minh - Technical Consultant & Web Developer',
  description:
    'Personal portfolio of Vo Ngoc Minh, Technical Consultant and Web Developer based in Kuala Lumpur, Malaysia. Building web applications with Next.js, React, and JavaScript.',
  openGraph: {
    title: 'Vo Ngoc Minh - Technical Consultant & Web Developer',
    description:
      'Personal portfolio of Vo Ngoc Minh, Technical Consultant and Web Developer based in Kuala Lumpur, Malaysia.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Vo Ngoc Minh - Technical Consultant & Web Developer',
    description:
      'Personal portfolio of Vo Ngoc Minh, Technical Consultant and Web Developer based in Kuala Lumpur, Malaysia.',
  },
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('theme');var d=t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(d){document.documentElement.classList.add('dark');document.documentElement.style.colorScheme='dark';}}catch(e){}})();`;

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${playfair.variable} ${beVietnamPro.variable} ${jetbrainsMono.variable} scroll-smooth`}
    >
      <head>
        <script dangerouslySetInnerHTML={{__html: THEME_INIT_SCRIPT}} />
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
