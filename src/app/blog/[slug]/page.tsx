import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@medical-tourism-project/shared-utilities';

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const post = await prisma.blogPost.findFirst({ where: { slug, status: 'published', publishedAt: { lte: new Date() }, content: { not: null } } });
    if (!post?.content) notFound();
    return <article className="container mx-auto max-w-3xl px-5 py-12">
        <Link className="underline" href="/blog">Articles and guides</Link>
        <h1 className="mt-5 text-4xl font-semibold">{post.title}</h1>
        <p className="my-5">{post.author} {post.publishedAt?.toLocaleDateString('en-GB')}</p>
        <div className="whitespace-pre-line leading-relaxed">{post.content}</div>
    </article>;
}
