import Link from 'next/link';

const posts = [
    {
        title: "Medical Visa Guide for India: Everything You Need to Know",
        excerpt: "A step-by-step guide to applying for a medical visa, required documents, and processing times.",
        category: "Visa & Travel",
        date: "Oct 15, 2023",
        slug: "medical-visa-guide"
    },
    {
        title: "Cost of Cardiac Surgery in India vs USA",
        excerpt: "A detailed cost comparison of bypass surgery, valve replacement, and other cardiac procedures.",
        category: "Costs & Financing",
        date: "Oct 10, 2023",
        slug: "cardiac-surgery-cost"
    },
    {
        title: "Top 5 Cities for Medical Tourism in India",
        excerpt: "Discover the best cities combining world-class healthcare with excellent connectivity and recovery options.",
        category: "Destinations",
        date: "Sep 28, 2023",
        slug: "top-cities-medical-tourism"
    },
    {
        title: "Success Rates of IVF Treatment in India",
        excerpt: "Understanding the high success rates and advanced fertility technologies available in Indian clinics.",
        category: "Treatment Education",
        date: "Sep 15, 2023",
        slug: "ivf-success-rates"
    }
];

import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Medical Tourism Blog | AstraVeda Global Care',
    description: 'Latest insights, guides, and news about medical treatment in India. Read about visa procedures, treatment costs, and patient success stories.',
    keywords: 'medical tourism blog, India healthcare news, medical travel guide, treatment cost India blog, patient stories',
    openGraph: {
        title: 'Medical Tourism Insights & Guides',
        description: 'Latest insights, guides, and news about medical treatment in India.',
        type: 'website',
    },
};

export default function BlogPage() {
    return (
        <div className="container section">
            <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem', color: 'var(--color-primary)' }}>Medical Travel Blog</h1>
            <p style={{ fontSize: '1.2rem', color: 'var(--color-gray-500)', marginBottom: '3rem', maxWidth: '800px' }}>
                Latest insights, guides, and news about medical treatment in India.
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '2rem' }}>
                {posts.map((post) => (
                    <div key={post.slug} style={{
                        border: '1px solid var(--color-gray-200)',
                        borderRadius: 'var(--radius)',
                        overflow: 'hidden',
                        transition: 'all 0.2s'
                    }}>
                        <div style={{ height: '200px', background: 'var(--color-gray-100)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-gray-400)' }}>
                            Blog Cover Image
                        </div>
                        <div style={{ padding: '1.5rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.85rem', color: 'var(--color-gray-500)' }}>
                                <span style={{ color: 'var(--color-primary)', fontWeight: 600 }}>{post.category}</span>
                                <span>{post.date}</span>
                            </div>
                            <h3 style={{ fontSize: '1.4rem', marginBottom: '0.5rem', lineHeight: '1.3' }}>
                                <Link href={`/blog/${post.slug}`} style={{ textDecoration: 'none' }}>
                                    {post.title}
                                </Link>
                            </h3>
                            <p style={{ color: 'var(--color-gray-500)', marginBottom: '1.5rem', lineHeight: '1.6' }}>{post.excerpt}</p>
                            <Link href={`/blog/${post.slug}`} className="text-primary" style={{ fontWeight: 600 }}>
                                Read Article &rarr;
                            </Link>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
