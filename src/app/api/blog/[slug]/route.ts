import { NextResponse } from 'next/server';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET single blog post by slug (public)
export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    // Try to find by slug first, then by id (for backward compatibility)
    let post = await prisma.blogPost.findUnique({
      where: { slug },
    });

    // If not found by slug, try by id
    if (!post) {
      post = await prisma.blogPost.findUnique({
        where: { id: slug },
      });
    }

    if (!post || post.status !== 'published') {
      return NextResponse.json(
        { error: 'Blog post not found' },
        { status: 404 }
      );
    }

    // Transform post to match the frontend interface
    const transformedPost = {
      id: post.id,
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt || '',
      content: post.content || '',
      author: post.author || 'Admin',
      date: post.publishedAt?.toISOString() || post.createdAt.toISOString(),
      category: post.category || 'Uncategorized',
      readTime: post.readTime || '5 min read',
      image: post.coverImage,
      tags: post.tags,
      seoTitle: post.seoTitle,
      seoDesc: post.seoDesc,
    };

    return NextResponse.json({ post: transformedPost });
  } catch (error) {
    console.error('Error fetching blog post:', error);
    return NextResponse.json(
      { error: 'Failed to fetch blog post' },
      { status: 500 }
    );
  }
}
