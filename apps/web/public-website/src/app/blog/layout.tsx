import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Medical Tourism Blog | Hospenz',
  description: 'Stay informed with the latest news, guides, and insights about medical tourism, healthcare trends, and patient success stories.',
  alternates: {
    types: {
      'application/rss+xml': '/feed.xml',
    },
  },
  openGraph: {
    title: 'Medical Tourism Blog | Hospenz',
    description: 'Stay informed with the latest news, guides, and insights about medical tourism, healthcare trends, and patient success stories.',
    type: 'website',
    url: 'https://hospenz.com/blog',
  },
};

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
