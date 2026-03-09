import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Medical Tourism Blog | AstraVeda Global Care',
  description: 'Stay informed with the latest news, guides, and insights about medical tourism, healthcare trends, and patient success stories.',
  alternates: {
    types: {
      'application/rss+xml': '/feed.xml',
    },
  },
  openGraph: {
    title: 'Medical Tourism Blog | AstraVeda Global Care',
    description: 'Stay informed with the latest news, guides, and insights about medical tourism, healthcare trends, and patient success stories.',
    type: 'website',
    url: 'https://astraveda-global-care.com/blog',
  },
};

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
