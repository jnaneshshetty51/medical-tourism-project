import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { OfflineBanner } from '@/components/common/OfflineBanner';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'AstraVeda Global Care Super Admin Dashboard',
  description: 'Super Admin Dashboard for AstraVeda Global Care Medical Tourism Platform',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <ErrorBoundary>
          <Providers>
            <OfflineBanner />
            {children}
          </Providers>
        </ErrorBoundary>
      </body>
    </html>
  );
}
