'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import styles from '@/app/admin/admin-shared.module.css';

export default function StaticPagesPage() {
    const [pages, setPages] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchPages();
    }, []);

    const fetchPages = async () => {
        try {
            const res = await fetch('/api/admin/static-pages');
            const data = await res.json();
            setPages(data.pages || []);
        } catch (error) {
            console.error('Error fetching static pages:', error);
        } finally {
            setLoading(false);
        }
    };

    const deletePage = async (id: string) => {
        if (!confirm('Are you sure you want to delete this page?')) return;
        try {
            const res = await fetch(`/api/admin/static-pages/${id}`, {
                method: 'DELETE',
            });
            if (res.ok) {
                fetchPages();
            }
        } catch (error) {
            console.error('Error deleting page:', error);
        }
    };

    return (
        <div>
            <div className={styles.actions}>
                <div className={styles.searchBox}>
                    <input
                        type="text"
                        placeholder="Search pages..."
                        className={styles.searchInput}
                        onChange={(e) => {
                            // Implement client-side search if needed
                        }}
                    />
                </div>
                <Link href="/admin/static-pages/new" className={styles.createBtn}>
                    + New Page
                </Link>
            </div>

            <div className={styles.tableContainer}>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>Title</th>
                            <th>Slug</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan={4} className={styles.loadingCell}>Loading...</td>
                            </tr>
                        ) : pages.length === 0 ? (
                            <tr>
                                <td colSpan={4} className={styles.emptyCell}>No pages found</td>
                            </tr>
                        ) : (
                            pages.map((p) => (
                                <tr key={p.id}>
                                    <td>
                                        <Link href={`/admin/static-pages/${p.id}`} className={styles.link}>
                                            {p.title}
                                        </Link>
                                    </td>
                                    <td>{p.slug}</td>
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
                                    <td>
                                        <div className={styles.actionButtons}>
                                            <Link href={`/admin/static-pages/${p.id}`} className={styles.viewBtn}>
                                                Edit
                                            </Link>
                                            <button
                                                onClick={() => deletePage(p.id)}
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
