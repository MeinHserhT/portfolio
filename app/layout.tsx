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

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${beVietnamPro.variable} ${jetbrainsMono.variable} scroll-smooth`}
    >
      <body
        suppressHydrationWarning
        className="font-sans bg-[#FAFAF8] text-[#141413] antialiased"
      >
        {children}
      </body>
    </html>
  );
}
