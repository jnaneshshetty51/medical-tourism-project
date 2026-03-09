import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { GoogleAnalytics } from '@/components/analytics/GoogleAnalytics';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'AstraVeda Global Care - Medical Tourism Platform | Affordable World-Class Healthcare',
  description: 'World-class medical treatments at affordable prices. Connect with top hospitals and doctors for your healthcare journey. Save up to 70% on medical costs.',
  keywords: 'medical tourism, healthcare, treatment, hospital, doctor, surgery, medical travel, affordable healthcare, international hospitals, medical tourism India',
  authors: [{ name: 'AstraVeda Global Care' }],
  creator: 'AstraVeda Global Care',
  publisher: 'AstraVeda Global Care',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://astraveda-global-care.com',
    siteName: 'AstraVeda Global Care',
    title: 'AstraVeda Global Care - Medical Tourism Platform',
    description: 'World-class medical treatments at affordable prices. Connect with top hospitals and doctors for your healthcare journey.',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'AstraVeda Global Care Medical Tourism Platform',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AstraVeda Global Care - Medical Tourism Platform',
    description: 'World-class medical treatments at affordable prices.',
    images: ['/og-image.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: 'your-google-verification-code',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const gaMeasurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

  return (
    <html lang="en">
      <body className={inter.className}>
        {gaMeasurementId && <GoogleAnalytics measurementId={gaMeasurementId} />}
        {children}
      </body>
    </html>
  );
}
