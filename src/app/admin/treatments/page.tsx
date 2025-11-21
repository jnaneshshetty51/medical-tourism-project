'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import styles from '@/app/admin/admin-shared.module.css';

export default function TreatmentsPage() {
    const [treatments, setTreatments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchTreatments();
    }, []);

    const fetchTreatments = async () => {
        try {
            const res = await fetch('/api/admin/treatments');
            const data = await res.json();
            setTreatments(data.treatments || []);
        } catch (error) {
            console.error('Error fetching treatments:', error);
        } finally {
            setLoading(false);
        }
    };

    const deleteTreatment = async (id: string) => {
        if (!confirm('Are you sure you want to delete this treatment?')) return;
        try {
            const res = await fetch(`/api/admin/treatments/${id}`, {
                method: 'DELETE',
            });
            if (res.ok) {
                fetchTreatments();
            }
        } catch (error) {
            console.error('Error deleting treatment:', error);
        }
    };

    return (
        <div>
            <div className={styles.actions}>
                <div className={styles.searchBox}>
                    <input
                        type="text"
                        placeholder="Search treatments..."
                        className={styles.searchInput}
                        onChange={(e) => {
                            // Implement client-side search if needed
                        }}
                    />
                </div>
                <Link href="/admin/treatments/new" className={styles.createBtn}>
                    + New Treatment
                </Link>
            </div>

            <div className={styles.tableContainer}>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Slug</th>
                            <th>Tagline</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan={4} className={styles.loadingCell}>Loading...</td>
                            </tr>
                        ) : treatments.length === 0 ? (
                            <tr>
                                <td colSpan={4} className={styles.emptyCell}>No treatments found</td>
                            </tr>
                        ) : (
                            treatments.map((t) => (
                                <tr key={t.id}>
                                    <td>
                                        <Link href={`/admin/treatments/${t.id}`} className={styles.link}>
                                            {t.name}
                                        </Link>
                                    </td>
                                    <td>{t.slug}</td>
                                    <td>{t.tagline || '-'}</td>
                                    <td>
                                        <div className={styles.actionButtons}>
                                            <Link href={`/admin/treatments/${t.id}`} className={styles.viewBtn}>
                                                Edit
                                            </Link>
                                            <button
                                                onClick={() => deleteTreatment(t.id)}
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
