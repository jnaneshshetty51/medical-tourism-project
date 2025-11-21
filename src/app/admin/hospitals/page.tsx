'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import styles from '@/app/admin/admin-shared.module.css';

export default function HospitalsPage() {
    const [hospitals, setHospitals] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchHospitals();
    }, []);

    const fetchHospitals = async () => {
        try {
            const res = await fetch('/api/admin/hospitals');
            const data = await res.json();
            setHospitals(data.hospitals || []);
        } catch (error) {
            console.error('Error fetching hospitals:', error);
        } finally {
            setLoading(false);
        }
    };

    const deleteHospital = async (id: string) => {
        if (!confirm('Are you sure you want to delete this hospital?')) return;
        try {
            const res = await fetch(`/api/admin/hospitals/${id}`, {
                method: 'DELETE',
            });
            if (res.ok) {
                fetchHospitals();
            }
        } catch (error) {
            console.error('Error deleting hospital:', error);
        }
    };

    return (
        <div>
            <div className={styles.actions}>
                <div className={styles.searchBox}>
                    <input
                        type="text"
                        placeholder="Search hospitals..."
                        className={styles.searchInput}
                        onChange={(e) => {
                            // Implement client-side search if needed
                        }}
                    />
                </div>
                <Link href="/admin/hospitals/new" className={styles.createBtn}>
                    + New Hospital
                </Link>
            </div>

            <div className={styles.tableContainer}>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>City</th>
                            <th>Destination</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan={4} className={styles.loadingCell}>Loading...</td>
                            </tr>
                        ) : hospitals.length === 0 ? (
                            <tr>
                                <td colSpan={4} className={styles.emptyCell}>No hospitals found</td>
                            </tr>
                        ) : (
                            hospitals.map((h) => (
                                <tr key={h.id}>
                                    <td>
                                        <Link href={`/admin/hospitals/${h.id}`} className={styles.link}>
                                            {h.name}
                                        </Link>
                                    </td>
                                    <td>{h.city}</td>
                                    <td>{h.destination?.name || '-'}</td>
                                    <td>
                                        <div className={styles.actionButtons}>
                                            <Link href={`/admin/hospitals/${h.id}`} className={styles.viewBtn}>
                                                Edit
                                            </Link>
                                            <button
                                                onClick={() => deleteHospital(h.id)}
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
