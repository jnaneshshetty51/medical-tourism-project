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
        <div className="container mx-auto px-4 py-12 md:py-20">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 text-primary">Medical Travel Blog</h1>
            <p className="text-xl text-gray-500 mb-12 max-w-3xl">
                Latest insights, guides, and news about medical treatment in India.
            </p>

            <div className="grid md:grid-cols-2 gap-8">
                {posts.map((post) => (
                    <div key={post.slug} className="border border-gray-200 rounded-xl overflow-hidden transition-all hover:shadow-lg bg-white">
                        <div className="h-48 bg-gray-100 flex items-center justify-center text-gray-400">
                            Blog Cover Image
                        </div>
                        <div className="p-6">
                            <div className="flex justify-between mb-2 text-sm text-gray-500">
                                <span className="text-primary font-semibold">{post.category}</span>
                                <span>{post.date}</span>
                            </div>
                            <h3 className="text-2xl font-bold mb-2 leading-tight">
                                <Link href={`/blog/${post.slug}`} className="hover:text-primary transition-colors">
                                    {post.title}
                                </Link>
                            </h3>
                            <p className="text-gray-500 mb-6 leading-relaxed line-clamp-2">
                                {post.excerpt}
                            </p>
                            <Link href={`/blog/${post.slug}`} className="text-primary font-semibold hover:underline inline-flex items-center gap-1">
                                Read Article &rarr;
                            </Link>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
