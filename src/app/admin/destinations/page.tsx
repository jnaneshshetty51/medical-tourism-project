'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import styles from '@/app/admin/admin-shared.module.css';

export default function DestinationsPage() {
    const [destinations, setDestinations] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDestinations();
    }, []);

    const fetchDestinations = async () => {
        try {
            const res = await fetch('/api/admin/destinations');
            const data = await res.json();
            setDestinations(data.destinations || []);
        } catch (error) {
            console.error('Error fetching destinations:', error);
        } finally {
            setLoading(false);
        }
    };

    const deleteDestination = async (id: string) => {
        if (!confirm('Are you sure you want to delete this destination?')) return;
        try {
            const res = await fetch(`/api/admin/destinations/${id}`, {
                method: 'DELETE',
            });
            if (res.ok) {
                fetchDestinations();
            }
        } catch (error) {
            console.error('Error deleting destination:', error);
        }
    };

    return (
        <div>
            <div className={styles.actions}>
                <div className={styles.searchBox}>
                    <input
                        type="text"
                        placeholder="Search destinations..."
                        className={styles.searchInput}
                        onChange={(e) => {
                            // Implement client-side search if needed
                        }}
                    />
                </div>
                <Link href="/admin/destinations/new" className={styles.createBtn}>
                    + New Destination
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
                        ) : destinations.length === 0 ? (
                            <tr>
                                <td colSpan={4} className={styles.emptyCell}>No destinations found</td>
                            </tr>
                        ) : (
                            destinations.map((d) => (
                                <tr key={d.id}>
                                    <td>
                                        <Link href={`/admin/destinations/${d.id}`} className={styles.link}>
                                            {d.name}
                                        </Link>
                                    </td>
                                    <td>{d.slug}</td>
                                    <td>{d.tagline || '-'}</td>
                                    <td>
                                        <div className={styles.actionButtons}>
                                            <Link href={`/admin/destinations/${d.id}`} className={styles.viewBtn}>
                                                Edit
                                            </Link>
                                            <button
                                                onClick={() => deleteDestination(d.id)}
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
