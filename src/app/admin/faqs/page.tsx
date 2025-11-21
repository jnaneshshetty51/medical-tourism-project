'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import styles from '@/app/admin/admin-shared.module.css';

export default function FAQsPage() {
    const [faqs, setFaqs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchFaqs();
    }, []);

    const fetchFaqs = async () => {
        try {
            const res = await fetch('/api/admin/faqs');
            const data = await res.json();
            setFaqs(data.faqs || []);
        } catch (error) {
            console.error('Error fetching FAQs:', error);
        } finally {
            setLoading(false);
        }
    };

    const deleteFaq = async (id: string) => {
        if (!confirm('Are you sure you want to delete this FAQ?')) return;
        try {
            const res = await fetch(`/api/admin/faqs/${id}`, {
                method: 'DELETE',
            });
            if (res.ok) {
                fetchFaqs();
            }
        } catch (error) {
            console.error('Error deleting FAQ:', error);
        }
    };

    return (
        <div>
            <div className={styles.actions}>
                <div className={styles.searchBox}>
                    <input
                        type="text"
                        placeholder="Search FAQs..."
                        className={styles.searchInput}
                        onChange={(e) => {
                            // Implement client-side search if needed
                        }}
                    />
                </div>
                <Link href="/admin/faqs/new" className={styles.createBtn}>
                    + New FAQ
                </Link>
            </div>

            <div className={styles.tableContainer}>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>Question</th>
                            <th>Category</th>
                            <th>Order</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan={4} className={styles.loadingCell}>Loading...</td>
                            </tr>
                        ) : faqs.length === 0 ? (
                            <tr>
                                <td colSpan={4} className={styles.emptyCell}>No FAQs found</td>
                            </tr>
                        ) : (
                            faqs.map((f) => (
                                <tr key={f.id}>
                                    <td>
                                        <Link href={`/admin/faqs/${f.id}`} className={styles.link}>
                                            {f.question}
                                        </Link>
                                    </td>
                                    <td>{f.category}</td>
                                    <td>{f.order}</td>
                                    <td>
                                        <div className={styles.actionButtons}>
                                            <Link href={`/admin/faqs/${f.id}`} className={styles.viewBtn}>
                                                Edit
                                            </Link>
                                            <button
                                                onClick={() => deleteFaq(f.id)}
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
