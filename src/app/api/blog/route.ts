import { NextResponse } from 'next/server';
import { prisma } from '@medical-tourism-project/shared-utilities';

// GET all published blog posts (public)
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const search = searchParams.get('search');
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('pageSize') || '20');

    const skip = (page - 1) * pageSize;

    const where: any = {
      status: 'published',
    };

    if (category && category !== 'All') {
      where.category = category;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { excerpt: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } },
        { author: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [posts, total] = await Promise.all([
      prisma.blogPost.findMany({
        where,
        orderBy: [
          { publishedAt: 'desc' },
          { createdAt: 'desc' },
        ],
        take: pageSize,
        skip,
        select: {
          id: true,
          slug: true,
          title: true,
          excerpt: true,
          author: true,
          category: true,
          readTime: true,
          coverImage: true,
          publishedAt: true,
          createdAt: true,
          tags: true,
        },
      }),
      prisma.blogPost.count({ where }),
    ]);

    // Transform posts to match the frontend interface
    const transformedPosts = posts.map((post) => ({
      id: post.id,
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt || '',
      author: post.author || 'Admin',
      date: post.publishedAt?.toISOString() || post.createdAt.toISOString(),
      category: post.category || 'Uncategorized',
      readTime: post.readTime || '5 min read',
      image: post.coverImage,
      tags: post.tags,
    }));

    return NextResponse.json({
      posts: transformedPosts,
      total,
      page,
      pageSize,
      hasMore: skip + posts.length < total,
    });
  } catch (error) {
    console.error('Error fetching blog posts:', error);
    return NextResponse.json(
      { error: 'Failed to fetch blog posts' },
      { status: 500 }
    );
  }
}
