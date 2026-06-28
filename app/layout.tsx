import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Providers } from '@/components/Providers';

export const viewport: Viewport = {
  themeColor: '#0F1923',
};

export const metadata: Metadata = {
  title: {
    default: 'HarshVLR — AI Valorant Companion',
    template: '%s | HarshVLR',
  },
  description: 'The ultimate AI-powered Valorant companion. Track your stats, view your store, analyze your gameplay, and get personalized coaching to climb the ranks.',
  keywords: ['Valorant', 'tracker', 'stats', 'coaching', 'rank', 'store', 'AI'],
  openGraph: {
    title: 'HarshVLR — AI Valorant Companion',
    description: 'Track stats, view your store, and get AI coaching to climb the ranks.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Outfit:wght@400;500;600;700;800&family=Rajdhani:wght@500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="antialiased" suppressHydrationWarning>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
