import Link from 'next/link';

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const title = slug.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

    return (
        <div className="container section" style={{ maxWidth: '800px' }}>
            <div style={{ marginBottom: '2rem' }}>
                <Link href="/blog" style={{ color: 'var(--color-gray-500)', fontSize: '0.9rem' }}>
                    &larr; Back to Blog
                </Link>
            </div>

            <h1 style={{ fontSize: '2.5rem', marginBottom: '1rem', color: 'var(--color-primary)', lineHeight: '1.2' }}>{title}</h1>

            <div style={{ display: 'flex', gap: '1rem', color: 'var(--color-gray-500)', marginBottom: '2rem', fontSize: '0.9rem' }}>
                <span>Oct 15, 2023</span>
                <span>•</span>
                <span>5 min read</span>
            </div>

            <div style={{ height: '400px', background: 'var(--color-gray-100)', borderRadius: 'var(--radius)', marginBottom: '3rem', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-gray-400)' }}>
                Cover Image
            </div>

            <div style={{ fontSize: '1.1rem', lineHeight: '1.8', color: 'var(--color-gray-800)' }}>
                <p style={{ marginBottom: '1.5rem' }}>
                    Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
                    Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
                </p>

                <h2 style={{ fontSize: '1.8rem', marginTop: '2.5rem', marginBottom: '1rem', color: 'var(--color-primary)' }}>Understanding the Process</h2>
                <p style={{ marginBottom: '1.5rem' }}>
                    Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.
                    Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.
                </p>

                <ul style={{ marginBottom: '1.5rem', paddingLeft: '1.5rem' }}>
                    <li style={{ marginBottom: '0.5rem' }}>Step 1: Consultation</li>
                    <li style={{ marginBottom: '0.5rem' }}>Step 2: Travel Planning</li>
                    <li style={{ marginBottom: '0.5rem' }}>Step 3: Treatment</li>
                </ul>

                <p>
                    Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam.
                </p>
            </div>

            <div style={{ marginTop: '4rem', padding: '2rem', background: 'var(--color-gray-50)', borderRadius: 'var(--radius)', textAlign: 'center' }}>
                <h3 style={{ marginBottom: '1rem' }}>Ready to start your medical journey?</h3>
                <Link href="/get-treatment-plan" className="btn btn-primary">
                    Get a Free Treatment Plan
                </Link>
            </div>
        </div>
    );
}
