import type { Metadata, Viewport } from 'next';
import PageTransition from '@/components/transition/PageTransition';
import ScrollReveal from '@/components/transition/ScrollReveal';
import { THEME_SCRIPT } from '@/components/navigation/theme';
import './globals.css';
import { Analytics } from '@vercel/analytics/next';

export const metadata: Metadata = {
  title: { default: 'MindMaze', template: '%s · MindMaze' },
  description: 'Mongolian heritage, one puzzle at a time. Traditional wooden puzzles and coding classes for children in Mongolia.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0B1528',
};

// The same Google Fonts the designs use (Cyrillic subsets included for the Mongolian text).
const FONTS =
  'https://fonts.googleapis.com/css2?family=Jost:wght@600&family=Instrument+Serif:ital@0;1&family=Noto+Sans+Mongolian&family=Poppins:wght@400;500;600;700&family=Montserrat:wght@400;500;600;700&display=swap';

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // the inline script sets data-theme (light/dark) before the first paint; React must keep it
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href={FONTS} />
      </head>
      <body>
        <PageTransition>{children}</PageTransition>
        <ScrollReveal />
        {/* Vercel Web Analytics: counts real visitors (shown in the project's Analytics tab) */}
        <Analytics />
      </body>
    </html>
  );
}
