import type { Metadata } from 'next';
import { Space_Mono, JetBrains_Mono } from 'next/font/google';
import { ScanlineOverlay } from '@/components/chrome/ScanlineOverlay';
import { BootSequence } from '@/components/chrome/BootSequence';
import '@/styles/globals.css';

const display = Space_Mono({
  weight: ['400', '700'],
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

const body = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://gitcade.com'),
  title: 'GitCade — an arcade of AI agent cabinets',
  description:
    'Eight cabinets, eight agents, free to play. Roll dice against ORACLE-9. Escape WARDEN. Read POKERFACE. No wallet, no signup.',
  openGraph: {
    title: 'GitCade — an arcade of AI agent cabinets',
    description:
      'Eight cabinets, eight agents, free to play. Roll dice against ORACLE-9. Escape WARDEN. Read POKERFACE.',
    url: 'https://gitcade.com',
    siteName: 'GitCade',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'GitCade — an arcade of AI agent cabinets',
    description:
      'Eight cabinets, eight agents, free to play. No wallet, no signup.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body className="min-h-screen bg-void text-primary antialiased">
        <BootSequence />
        <ScanlineOverlay />
        {children}
      </body>
    </html>
  );
}
