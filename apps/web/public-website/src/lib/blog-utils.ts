import { BlogPost } from './blog-data';

/**
 * Calculate estimated reading time in minutes based on content length
 * Average reading speed: 200-250 words per minute
 */
export function calculateReadingTime(content: string | undefined): number {
  if (!content) return 0;
  
  // Remove HTML tags and count words
  const text = content.replace(/<[^>]*>/g, ' ').trim();
  const words = text.split(/\s+/).filter(word => word.length > 0);
  const wordCount = words.length;
  
  // Average reading speed: 225 words per minute
  const readingTime = Math.ceil(wordCount / 225);
  
  return readingTime || 1; // Minimum 1 minute
}

/**
 * Format reading time as "X min read"
 */
export function formatReadingTime(minutes: number): string {
  return `${minutes} min read`;
}

/**
 * Get related posts based on category (excluding current post)
 */
export function getRelatedPosts(currentPost: BlogPost, allPosts: BlogPost[], limit: number = 3): BlogPost[] {
  return allPosts
    .filter(post => 
      post.id !== currentPost.id && 
      post.category === currentPost.category
    )
    .slice(0, limit);
}

/**
 * Search posts by title, excerpt, or content
 */
export function searchPosts(posts: BlogPost[], query: string): BlogPost[] {
  if (!query.trim()) return posts;
  
  const searchTerm = query.toLowerCase();
  
  return posts.filter(post => 
    post.title.toLowerCase().includes(searchTerm) ||
    post.excerpt.toLowerCase().includes(searchTerm) ||
    post.author.toLowerCase().includes(searchTerm) ||
    post.category.toLowerCase().includes(searchTerm) ||
    (post.content && post.content.toLowerCase().includes(searchTerm))
  );
}

/**
 * Paginate posts
 */
export function paginatePosts<T>(items: T[], page: number, pageSize: number = 9) {
  const startIndex = (page - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const paginatedItems = items.slice(startIndex, endIndex);
  const totalPages = Math.ceil(items.length / pageSize);
  
  return {
    items: paginatedItems,
    currentPage: page,
    totalPages,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1,
  };
}
