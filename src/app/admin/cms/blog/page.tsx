'use client';

import { useState, useEffect } from 'react';
import styles from '../treatments/treatments.module.css';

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

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this blog post?')) return;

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

    return (
        <div className={styles.container}>
                <div className={styles.header}>
                    <div>
                        <h1>Blog Posts</h1>
                        <p>Manage articles and content</p>
                    </div>
                    <button onClick={() => setShowModal(true)} className={styles.createBtn}>
                        + New Post
                    </button>
                </div>

                <div className={styles.filters}>
                    <input
                        type="text"
                        placeholder="Search posts..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className={styles.searchInput}
                    />
                </div>

                {loading ? (
                    <div className={styles.loading}>Loading...</div>
                ) : posts.length === 0 ? (
                    <div className={styles.empty}>
                        <p>No blog posts found</p>
                        <button onClick={() => setShowModal(true)} className={styles.createBtn}>
                            Create First Post
                        </button>
                    </div>
                ) : (
                    <div className={styles.table}>
                        <table>
                            <thead>
                                <tr>
                                    <th>Title</th>
                                    <th>Slug</th>
                                    <th>Category</th>
                                    <th>Created</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {posts.map((post) => (
                                    <tr key={post.id}>
                                        <td className={styles.name}>{post.title}</td>
                                        <td className={styles.slug}>{post.slug}</td>
                                        <td>{post.category || '-'}</td>
                                        <td>{new Date(post.createdAt).toLocaleDateString()}</td>
                                        <td className={styles.actions}>
                                            <button
                                                onClick={() => {
                                                    setEditingPost(post);
                                                    setShowModal(true);
                                                }}
                                                className={styles.editBtn}
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleDelete(post.id)}
                                                className={styles.deleteBtn}
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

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
                    <h2>{post ? 'Edit Blog Post' : 'New Blog Post'}</h2>
                    <button onClick={onClose} className={styles.closeBtn}>×</button>
                </div>

                <form onSubmit={handleSubmit} className={styles.form}>
                    <div className={styles.formGroup}>
                        <label>Title *</label>
                        <input
                            type="text"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            required
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label>Slug</label>
                        <input
                            type="text"
                            value={formData.slug}
                            onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                            placeholder="Auto-generated from title"
                        />
                        <small>Leave empty to auto-generate from title</small>
                    </div>

                    <div className={styles.formGroup}>
                        <label>Category</label>
                        <input
                            type="text"
                            value={formData.category}
                            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                            placeholder="e.g., Medical Tourism, Health Tips"
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label>Content</label>
                        <textarea
                            value={formData.content}
                            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                            rows={10}
                            placeholder="Write your blog post content here..."
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label>Cover Image URL</label>
                        <input
                            type="url"
                            value={formData.coverImage}
                            onChange={(e) => setFormData({ ...formData, coverImage: e.target.value })}
                        />
                    </div>

                    <div className={styles.formActions}>
                        <button type="button" onClick={onClose} className={styles.cancelBtn}>
                            Cancel
                        </button>
                        <button type="submit" disabled={saving} className={styles.saveBtn}>
                            {saving ? 'Saving...' : 'Save'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
