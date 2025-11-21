'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import styles from '@/app/admin/admin-shared.module.css';

export default function BlogPostsPage() {
    const [posts, setPosts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchPosts();
    }, []);

    const fetchPosts = async () => {
        try {
            const res = await fetch('/api/admin/blog-posts');
            const data = await res.json();
            setPosts(data.posts || []);
        } catch (error) {
            console.error('Error fetching blog posts:', error);
        } finally {
            setLoading(false);
        }
    };

    const deletePost = async (id: string) => {
        if (!confirm('Are you sure you want to delete this post?')) return;
        try {
            const res = await fetch(`/api/admin/blog-posts/${id}`, {
                method: 'DELETE',
            });
            if (res.ok) {
                fetchPosts();
            }
        } catch (error) {
            console.error('Error deleting post:', error);
        }
    };

    return (
        <div>
            <div className={styles.actions}>
                <div className={styles.searchBox}>
                    <input
                        type="text"
                        placeholder="Search posts..."
                        className={styles.searchInput}
                        onChange={(e) => {
                            // Implement client-side search if needed
                        }}
                    />
                </div>
                <Link href="/admin/blog-posts/new" className={styles.createBtn}>
                    + New Post
                </Link>
            </div>

            <div className={styles.tableContainer}>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>Title</th>
                            <th>Author</th>
                            <th>Status</th>
                            <th>Published At</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan={5} className={styles.loadingCell}>Loading...</td>
                            </tr>
                        ) : posts.length === 0 ? (
                            <tr>
                                <td colSpan={5} className={styles.emptyCell}>No posts found</td>
                            </tr>
                        ) : (
                            posts.map((p) => (
                                <tr key={p.id}>
                                    <td>
                                        <Link href={`/admin/blog-posts/${p.id}`} className={styles.link}>
                                            {p.title}
                                        </Link>
                                    </td>
                                    <td>{p.author?.name || 'Unknown'}</td>
                                    <td>
                                        <span style={{
                                            padding: '0.25rem 0.5rem',
                                            borderRadius: '4px',
                                            background: p.isPublished ? '#dcfce7' : '#f3f4f6',
                                            color: p.isPublished ? '#166534' : '#374151',
                                            fontSize: '0.875rem'
                                        }}>
                                            {p.isPublished ? 'Published' : 'Draft'}
                                        </span>
                                    </td>
                                    <td>{p.publishedAt ? new Date(p.publishedAt).toLocaleDateString() : '-'}</td>
                                    <td>
                                        <div className={styles.actionButtons}>
                                            <Link href={`/admin/blog-posts/${p.id}`} className={styles.viewBtn}>
                                                Edit
                                            </Link>
                                            <button
                                                onClick={() => deletePost(p.id)}
                                                className={styles.deleteBtn}
                                                style={{ marginLeft: '0.5rem', padding: '0.25rem 0.5rem', background: '#fee2e2', color: '#ef4444', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
