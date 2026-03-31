// app/layout.tsx
// Root layout — configures fonts, meta, body wrappers

import type { Metadata } from 'next';
import './globals.css';
import LenisProvider from '@/components/Providers/LenisProvider';

export const metadata: Metadata = {
  title: 'VOID — Immersive 3D Experience',
  description: 'An immersive interactive 3D digital experience.',
  openGraph: {
    title: 'VOID — Immersive 3D Experience',
    description: 'An immersive interactive 3D digital experience.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="scanlines">
      <head>
        {/* Preconnect for fonts */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>
        {/* Lenis smooth scroll wrapper */}
        <LenisProvider>
          {children}
        </LenisProvider>
      </body>
    </html>
  );
}
