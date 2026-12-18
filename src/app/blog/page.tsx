import Link from 'next/link';
import { prisma } from '@medical-tourism-project/shared-utilities';

export const metadata = { title: 'Articles and guides' };
export const dynamic = 'force-dynamic';

export default async function BlogPage() {
    const posts = await prisma.blogPost.findMany({
        where: { status: 'published', publishedAt: { lte: new Date() }, content: { not: null } },
        select: { slug: true, title: true, excerpt: true },
        orderBy: { publishedAt: 'desc' }
    });
    return <section className="container mx-auto max-w-3xl px-5 py-12">
        <h1 className="text-4xl font-semibold">Articles and guides</h1>
        {posts.length ? <ul className="mt-8 space-y-6">{posts.map(post => <li key={post.slug}>
            <Link className="underline text-xl" href={`/blog/${post.slug}`}>{post.title}</Link>
            {post.excerpt && <p>{post.excerpt}</p>}
        </li>)}</ul> : <p className="my-6">There are no published guides yet.</p>}
        <Link className="underline" href="/contact">Ask the coordination team</Link>
    </section>;
}
