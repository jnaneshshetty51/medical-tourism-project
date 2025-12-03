'use client';

import { useState, useEffect } from 'react';
import { BookOpen, Plus, Search, Edit2, Trash2, Calendar, Image as ImageIcon, Tag, X, Save, Eye, FileText } from 'lucide-react';
import { RichTextEditor } from '@/components/blog/RichTextEditor';
import styles from './blog.module.css';

interface BlogPost {
    id: string;
    title: string;
    slug: string;
    content?: string;
    category?: string;
    coverImage?: string;
    createdAt: string;
}

export default function BlogPage() {
    const [posts, setPosts] = useState<BlogPost[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingPost, setEditingPost] = useState<BlogPost | null>(null);

    useEffect(() => {
        fetchPosts();
    }, [search]);

    const fetchPosts = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (search) params.append('search', search);

            const res = await fetch(`/api/admin/cms/blog?${params}`);
            const data = await res.json();
            setPosts(data.posts || []);
        } catch (error) {
            console.error('Error fetching blog posts:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string, title: string) => {
        if (!confirm(`Are you sure you want to delete "${title}"? This action cannot be undone.`)) return;

        try {
            const res = await fetch(`/api/admin/cms/blog/${id}`, {
                method: 'DELETE',
            });

            if (res.ok) {
                fetchPosts();
            } else {
                alert('Failed to delete blog post');
            }
        } catch (error) {
            console.error('Error deleting blog post:', error);
            alert('Failed to delete blog post');
        }
    };

    // Calculate stats
    const totalPosts = posts.length;
    const categories = Array.from(new Set(posts.map(p => p.category).filter(Boolean)));
    const totalCategories = categories.length;

    return (
        <div className={styles.container}>
            {/* Header */}
            <div className={styles.header}>
                <div className={styles.headerContent}>
                    <div className={styles.headerTitle}>
                        <div className={styles.iconWrapper}>
                            <BookOpen className={styles.headerIcon} />
                        </div>
                        <div>
                            <h1>Blog Posts</h1>
                            <p className={styles.headerSubtitle}>Manage articles and content for your blog</p>
                        </div>
                    </div>
                    <button onClick={() => setShowModal(true)} className={styles.createBtn}>
                        <Plus className={styles.btnIcon} />
                        New Post
                    </button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className={styles.statsCard}>
                <div className={styles.statItem}>
                    <div className={styles.statIcon} style={{ background: 'rgba(245, 158, 11, 0.1)' }}>
                        <BookOpen className={styles.statIconSvg} style={{ color: '#f59e0b' }} />
                    </div>
                    <div className={styles.statContent}>
                        <p className={styles.statLabel}>Total Posts</p>
                        <h3 className={styles.statValue}>{totalPosts}</h3>
                    </div>
                </div>
                <div className={styles.statItem}>
                    <div className={styles.statIcon} style={{ background: 'rgba(17, 118, 110, 0.1)' }}>
                        <Tag className={styles.statIconSvg} style={{ color: 'var(--premium-primary)' }} />
                    </div>
                    <div className={styles.statContent}>
                        <p className={styles.statLabel}>Categories</p>
                        <h3 className={styles.statValue}>{totalCategories}</h3>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className={styles.filtersCard}>
                <div className={styles.searchBox}>
                    <Search className={styles.searchIcon} />
                    <input
                        type="text"
                        placeholder="Search posts by title, slug, or category..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className={styles.searchInput}
                    />
                    {search && (
                        <button
                            onClick={() => setSearch('')}
                            className={styles.clearSearch}
                            title="Clear search"
                        >
                            ×
                        </button>
                    )}
                </div>
            </div>

            {/* Blog Posts Table */}
            {loading ? (
                <div className={styles.loadingState}>
                    <div className={styles.loadingSpinner}></div>
                    <p>Loading blog posts...</p>
                </div>
            ) : posts.length === 0 ? (
                <div className={styles.emptyState}>
                    <BookOpen className={styles.emptyIcon} />
                    <h3>No blog posts found</h3>
                    <p>
                        {search
                            ? `No posts match "${search}". Try a different search term.`
                            : 'Get started by creating your first blog post.'}
                    </p>
                    {!search && (
                        <button onClick={() => setShowModal(true)} className={styles.emptyActionBtn}>
                            <Plus className={styles.btnIcon} />
                            Create First Post
                        </button>
                    )}
                </div>
            ) : (
                <div className={styles.tableCard}>
                    <div className={styles.tableWrapper}>
                        <table className={styles.table}>
                            <thead className={styles.tableHead}>
                                <tr>
                                    <th className={styles.tableHeaderCell}>Post</th>
                                    <th className={styles.tableHeaderCell}>Slug</th>
                                    <th className={styles.tableHeaderCell}>Category</th>
                                    <th className={styles.tableHeaderCell}>Created</th>
                                    <th className={styles.tableHeaderCell}>Actions</th>
                                </tr>
                            </thead>
                            <tbody className={styles.tableBody}>
                                {posts.map((post) => (
                                    <tr key={post.id} className={styles.tableRow}>
                                        <td className={styles.tableCell}>
                                            <div className={styles.postCell}>
                                                {post.coverImage && (
                                                    <img
                                                        src={post.coverImage}
                                                        alt={post.title}
                                                        className={styles.postImage}
                                                    />
                                                )}
                                                <div className={styles.postInfo}>
                                                    <span className={styles.postTitle}>{post.title}</span>
                                                    {post.content && (
                                                        <p className={styles.postExcerpt}>
                                                            {post.content.substring(0, 80).replace(/<[^>]*>/g, '')}
                                                            {post.content.length > 80 ? '...' : ''}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                        <td className={styles.tableCell}>
                                            <code className={styles.slugCode}>{post.slug}</code>
                                        </td>
                                        <td className={styles.tableCell}>
                                            {post.category ? (
                                                <span className={styles.categoryBadge}>
                                                    <Tag className={styles.categoryIcon} />
                                                    {post.category}
                                                </span>
                                            ) : (
                                                <span className={styles.emptyText}>—</span>
                                            )}
                                        </td>
                                        <td className={styles.tableCell}>
                                            <div className={styles.dateCell}>
                                                <Calendar className={styles.dateIcon} />
                                                <span>
                                                    {new Date(post.createdAt).toLocaleDateString('en-US', {
                                                        year: 'numeric',
                                                        month: 'short',
                                                        day: 'numeric'
                                                    })}
                                                </span>
                                            </div>
                                        </td>
                                        <td className={styles.tableCell}>
                                            <div className={styles.actionButtons}>
                                                <button
                                                    onClick={() => {
                                                        setEditingPost(post);
                                                        setShowModal(true);
                                                    }}
                                                    className={styles.editBtn}
                                                    title="Edit post"
                                                >
                                                    <Edit2 className={styles.actionIcon} />
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(post.id, post.title)}
                                                    className={styles.deleteBtn}
                                                    title="Delete post"
                                                >
                                                    <Trash2 className={styles.actionIcon} />
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Modal */}
            {showModal && (
                <BlogPostModal
                    post={editingPost}
                    onClose={() => {
                        setShowModal(false);
                        setEditingPost(null);
                    }}
                    onSave={() => {
                        setShowModal(false);
                        setEditingPost(null);
                        fetchPosts();
                    }}
                />
            )}
        </div>
    );
}

function BlogPostModal({
    post,
    onClose,
    onSave,
}: {
    post: BlogPost | null;
    onClose: () => void;
    onSave: () => void;
}) {
    const [formData, setFormData] = useState({
        title: post?.title || '',
        slug: post?.slug || '',
        content: post?.content || '',
        category: post?.category || '',
        coverImage: post?.coverImage || '',
    });
    const [saving, setSaving] = useState(false);
    const [activeTab, setActiveTab] = useState<'content' | 'settings'>('content');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        
        // Auto-generate slug from title
        if (name === 'title' && !formData.slug) {
            const slug = value
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)/g, '');
            setFormData(prev => ({ ...prev, slug }));
        }
    };

    const handleContentChange = (content: string) => {
        setFormData(prev => ({ ...prev, content }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        try {
            const url = post
                ? `/api/admin/cms/blog/${post.id}`
                : '/api/admin/cms/blog';
            const method = post ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (res.ok) {
                onSave();
            } else {
                const data = await res.json();
                alert(data.error || 'Failed to save blog post');
            }
        } catch (error) {
            console.error('Error saving blog post:', error);
            alert('Failed to save blog post');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className={styles.modalOverlay} onClick={onClose}>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                <div className={styles.modalHeader}>
                    <div className={styles.modalHeaderContent}>
                        <div className={styles.modalIconWrapper}>
                            <BookOpen className={styles.modalHeaderIcon} />
                        </div>
                        <div>
                            <h2 className={styles.modalTitle}>
                                {post ? 'Edit Blog Post' : 'New Blog Post'}
                            </h2>
                            <p className={styles.modalSubtitle}>
                                {post ? 'Update your blog post content and settings' : 'Create a new blog post with rich content'}
                            </p>
                        </div>
                    </div>
                    <button onClick={onClose} className={styles.closeBtn}>
                        <X className={styles.closeIcon} />
                    </button>
                </div>

                {/* Tabs */}
                <div className={styles.modalTabs}>
                    <button
                        type="button"
                        className={`${styles.modalTab} ${activeTab === 'content' ? styles.activeTab : ''}`}
                        onClick={() => setActiveTab('content')}
                    >
                        <FileText className={styles.tabIcon} />
                        Content
                    </button>
                    <button
                        type="button"
                        className={`${styles.modalTab} ${activeTab === 'settings' ? styles.activeTab : ''}`}
                        onClick={() => setActiveTab('settings')}
                    >
                        <Tag className={styles.tabIcon} />
                        Settings
                    </button>
                </div>

                <form onSubmit={handleSubmit} className={styles.form}>
                    {activeTab === 'content' && (
                        <div className={styles.contentTab}>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>
                                    Title <span className={styles.required}>*</span>
                                </label>
                                <input
                                    type="text"
                                    name="title"
                                    value={formData.title}
                                    onChange={handleChange}
                                    required
                                    className={styles.input}
                                    placeholder="Enter a compelling blog post title"
                                />
                            </div>

                            <div className={styles.formGroup}>
                                <label className={styles.label}>Content</label>
                                <RichTextEditor
                                    value={formData.content}
                                    onChange={handleContentChange}
                                    placeholder="Start writing your blog post content here..."
                                />
                            </div>
                        </div>
                    )}

                    {activeTab === 'settings' && (
                        <div className={styles.settingsTab}>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>Slug</label>
                                <input
                                    type="text"
                                    name="slug"
                                    value={formData.slug}
                                    onChange={handleChange}
                                    className={styles.input}
                                    placeholder="Auto-generated from title"
                                />
                                <small className={styles.helpText}>Leave empty to auto-generate from title</small>
                            </div>

                            <div className={styles.formGroup}>
                                <label className={styles.label}>Category</label>
                                <input
                                    type="text"
                                    name="category"
                                    value={formData.category}
                                    onChange={handleChange}
                                    className={styles.input}
                                    placeholder="e.g., Medical Tourism, Health Tips, Patient Stories"
                                />
                                <small className={styles.helpText}>Categorize your blog post for better organization</small>
                            </div>

                            <div className={styles.formGroup}>
                                <label className={styles.label}>Cover Image URL</label>
                                <input
                                    type="url"
                                    name="coverImage"
                                    value={formData.coverImage}
                                    onChange={handleChange}
                                    className={styles.input}
                                    placeholder="https://example.com/image.jpg"
                                />
                                <small className={styles.helpText}>URL of the cover image displayed on blog listing</small>
                                {formData.coverImage && (
                                    <div className={styles.imagePreview}>
                                        <img src={formData.coverImage} alt="Cover preview" className={styles.previewImage} />
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    <div className={styles.formActions}>
                        <button type="button" onClick={onClose} className={styles.cancelBtn}>
                            Cancel
                        </button>
                        <button type="submit" disabled={saving} className={styles.saveBtn}>
                            {saving ? (
                                <>
                                    <div className={styles.spinner}></div>
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <Save className={styles.btnIcon} />
                                    {post ? 'Update Post' : 'Publish Post'}
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
