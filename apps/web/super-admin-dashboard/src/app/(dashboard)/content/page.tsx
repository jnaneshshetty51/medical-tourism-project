'use client';

import { FileText, Plus, Edit, Trash2, Globe, Image as ImageIcon, Search, Eye, Calendar, User, Tag, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { DataTable } from '@/components/common/DataTable';
import { ErrorDisplay } from '@/components/common/ErrorDisplay';
import { TableSkeleton } from '@/components/common/LoadingSkeleton';
import { format } from 'date-fns';

interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  author: string | null;
  category: string | null;
  status: string;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  readTime: string | null;
  tags: string | null;
}

export default function ContentPage() {
  const router = useRouter();
  const [contentType, setContentType] = useState<'blog' | 'pages' | 'media'>('blog');
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [postToDelete, setPostToDelete] = useState<string | null>(null);

  const contentTypes = [
    { id: 'blog', name: 'Blog Posts', icon: FileText, count: total },
    { id: 'pages', name: 'Website Pages', icon: Globe, count: 0 },
    { id: 'media', name: 'Media Library', icon: ImageIcon, count: 0 },
  ];

  // Fetch blog posts
  useEffect(() => {
    if (contentType === 'blog') {
      fetchPosts();
    }
  }, [contentType, page, searchQuery, statusFilter, categoryFilter]);

  async function fetchPosts() {
    try {
      setLoading(true);
      setError(null);
      
      const params = new URLSearchParams({
        page: page.toString(),
        pageSize: '20',
      });
      
      if (searchQuery) params.append('search', searchQuery);
      if (statusFilter) params.append('status', statusFilter);
      if (categoryFilter) params.append('category', categoryFilter);

      const response = await fetch(`/api/admin/blog?${params.toString()}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch blog posts');
      }

      const data = await response.json();
      setPosts(data.posts || []);
      setTotal(data.total || 0);
    } catch (err: any) {
      console.error('Error fetching blog posts:', err);
      setError(err.message || 'Failed to load blog posts');
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      const response = await fetch(`/api/admin/blog/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete blog post');
      }

      setShowDeleteModal(false);
      setPostToDelete(null);
      fetchPosts();
    } catch (err: any) {
      console.error('Error deleting blog post:', err);
      alert(err.message || 'Failed to delete blog post');
    }
  }

  const columns = [
    {
      key: 'title' as const,
      header: 'Title',
      render: (post: BlogPost) => (
        <div className="flex flex-col">
          <span className="font-medium text-gray-900">{post.title}</span>
          {post.excerpt && (
            <span className="text-xs text-gray-500 mt-1 line-clamp-1">{post.excerpt}</span>
          )}
        </div>
      ),
    },
    {
      key: 'category' as const,
      header: 'Category',
      render: (post: BlogPost) => (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
          {post.category || 'Uncategorized'}
        </span>
      ),
    },
    {
      key: 'author' as const,
      header: 'Author',
      render: (post: BlogPost) => (
        <div className="flex items-center gap-2">
          <User className="h-4 w-4 text-gray-400" />
          <span className="text-sm text-gray-600">{post.author || 'Admin'}</span>
        </div>
      ),
    },
    {
      key: 'status' as const,
      header: 'Status',
      render: (post: BlogPost) => {
        const statusColors: Record<string, string> = {
          published: 'bg-green-100 text-green-800',
          draft: 'bg-yellow-100 text-yellow-800',
          archived: 'bg-gray-100 text-gray-800',
        };
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[post.status] || statusColors.draft}`}>
            {post.status.charAt(0).toUpperCase() + post.status.slice(1)}
          </span>
        );
      },
    },
    {
      key: 'publishedAt' as const,
      header: 'Published',
      render: (post: BlogPost) => (
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Calendar className="h-4 w-4 text-gray-400" />
          {post.publishedAt
            ? format(new Date(post.publishedAt), 'MMM d, yyyy')
            : 'Not published'}
        </div>
      ),
    },
    {
      key: 'actions' as const,
      header: 'Actions',
      render: (post: BlogPost) => (
        <div className="flex items-center gap-2">
          {post.status === 'published' && (
            <a
              href={`/blog/${post.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
              title="View post"
            >
              <Eye className="h-4 w-4" />
            </a>
          )}
          <button
            onClick={() => router.push(`/content/blog/${post.id}/edit`)}
            className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg transition"
            title="Edit post"
          >
            <Edit className="h-4 w-4" />
          </button>
          <button
            onClick={() => {
              setPostToDelete(post.id);
              setShowDeleteModal(true);
            }}
            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
            title="Delete post"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Content Management</h1>
          <p className="mt-1 text-sm text-gray-600">Manage website content, blog posts, and media</p>
        </div>
        {contentType === 'blog' && (
          <button
            onClick={() => router.push('/content/blog/new')}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            <Plus className="h-4 w-4" />
            Create Blog Post
          </button>
        )}
      </div>

      {/* Content Type Tabs */}
      <div className="bg-white rounded-lg shadow">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            {contentTypes.map((type) => {
              const Icon = type.icon;
              return (
                <button
                  key={type.id}
                  onClick={() => setContentType(type.id as any)}
                  className={`flex items-center gap-2 px-6 py-4 text-sm font-medium border-b-2 transition ${
                    contentType === type.id
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  {type.name}
                  {type.count > 0 && (
                    <span className="ml-2 px-2 py-0.5 text-xs bg-gray-100 text-gray-600 rounded-full">
                      {type.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-6">
          {contentType === 'blog' && (
            <div className="space-y-4">
              {/* Filters */}
              <div className="flex items-center gap-4">
                <select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setPage(1);
                  }}
                  className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  <option value="">All Status</option>
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                  <option value="archived">Archived</option>
                </select>
                <select
                  value={categoryFilter}
                  onChange={(e) => {
                    setCategoryFilter(e.target.value);
                    setPage(1);
                  }}
                  className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  <option value="">All Categories</option>
                  <option value="Guide">Guide</option>
                  <option value="Treatment">Treatment</option>
                  <option value="Travel">Travel</option>
                  <option value="Success Stories">Success Stories</option>
                  <option value="Finance">Finance</option>
                  <option value="Care">Care</option>
                </select>
              </div>

              {/* Blog Posts Table */}
              {loading ? (
                <TableSkeleton />
              ) : error ? (
                <ErrorDisplay message={error} onRetry={fetchPosts} />
              ) : (
                <DataTable
                  data={posts}
                  columns={columns}
                  searchable={true}
                  searchPlaceholder="Search posts by title, excerpt, or author..."
                  onSearch={(query) => {
                    setSearchQuery(query);
                    setPage(1);
                  }}
                  pagination={{
                    page,
                    pageSize: 20,
                    total,
                    onPageChange: setPage,
                  }}
                />
              )}
            </div>
          )}

          {contentType === 'pages' && (
            <div className="text-center py-12">
              <Globe className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Website Pages</h3>
              <p className="text-gray-600 mb-4">
                Manage static pages like About, Services, Terms & Conditions, Privacy Policy, etc.
              </p>
              <p className="text-sm text-gray-500">
                Coming soon. This will allow you to edit page content and metadata.
              </p>
            </div>
          )}

          {contentType === 'media' && (
            <div className="text-center py-12">
              <ImageIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Media Library</h3>
              <p className="text-gray-600 mb-4">
                Upload and manage images, videos, and documents used across the website.
              </p>
              <p className="text-sm text-gray-500">
                Coming soon. This will allow you to upload, organize, and manage media files.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Delete Blog Post</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this blog post? This action cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setPostToDelete(null);
                }}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
              >
                Cancel
              </button>
              <button
                onClick={() => postToDelete && handleDelete(postToDelete)}
                className="px-4 py-2 text-white bg-red-600 rounded-lg hover:bg-red-700 transition"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
