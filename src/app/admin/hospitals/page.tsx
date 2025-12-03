'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import styles from '@/app/admin/admin-shared.module.css';

export default function HospitalsPage() {
    const [hospitals, setHospitals] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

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

    const filteredHospitals = hospitals.filter(h => 
        !searchTerm || 
        h.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        h.city?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        h.destination?.name?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const stats = {
        total: hospitals.length,
        partners: hospitals.filter(h => h.isPartner).length,
        withTreatments: hospitals.filter(h => h._count?.treatments > 0).length,
        withQuotes: hospitals.filter(h => h._count?.quotes > 0).length,
    };

    return (
        <div className={styles.container}>
            {/* Header Section */}
            <div className={styles.header}>
                <div className={styles.headerContent}>
                    <div className={styles.headerTitle}>
                        <div className={styles.iconWrapper}>
                            <span className={styles.headerIcon}>🏥</span>
                        </div>
                        <div>
                            <h1>Hospital Management</h1>
                            <p className={styles.headerSubtitle}>Manage partner hospitals and their information</p>
                        </div>
                    </div>
                    <Link href="/admin/hospitals/new" className={styles.createBtn}>
                        <span className={styles.btnIcon}>+</span>
                        New Hospital
                    </Link>
                </div>
            </div>

            {/* Stats Cards */}
            <div className={styles.statsGrid}>
                <div className={styles.statCard}>
                    <div className={styles.statIcon} style={{ backgroundColor: '#dbeafe' }}>
                        <span style={{ color: '#2563eb', fontSize: '1.5rem' }}>🏥</span>
                    </div>
                    <div className={styles.statContent}>
                        <p className={styles.statLabel}>Total Hospitals</p>
                        <p className={styles.statValue}>{stats.total}</p>
                    </div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statIcon} style={{ backgroundColor: '#fef3c7' }}>
                        <span style={{ color: '#d97706', fontSize: '1.5rem' }}>⭐</span>
                    </div>
                    <div className={styles.statContent}>
                        <p className={styles.statLabel}>Partners</p>
                        <p className={styles.statValue}>{stats.partners}</p>
                    </div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statIcon} style={{ backgroundColor: '#d1fae5' }}>
                        <span style={{ color: '#059669', fontSize: '1.5rem' }}>💊</span>
                    </div>
                    <div className={styles.statContent}>
                        <p className={styles.statLabel}>With Treatments</p>
                        <p className={styles.statValue}>{stats.withTreatments}</p>
                    </div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statIcon} style={{ backgroundColor: '#f3f4f6' }}>
                        <span style={{ color: '#6b7280', fontSize: '1.5rem' }}>💰</span>
                    </div>
                    <div className={styles.statContent}>
                        <p className={styles.statLabel}>With Quotes</p>
                        <p className={styles.statValue}>{stats.withQuotes}</p>
                    </div>
                </div>
            </div>

            {/* Search Section */}
            <div className={styles.actions}>
                <div className={styles.searchBox}>
                    <span className={styles.searchIcon}>🔍</span>
                    <input
                        type="text"
                        placeholder="Search hospitals by name, city, or destination..."
                        className={styles.searchInput}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {loading ? (
                <div className={styles.empty}>
                    <div className={styles.emptyIcon}>
                        <span style={{ fontSize: '3rem' }}>⏳</span>
                    </div>
                    <h3 className={styles.emptyTitle}>Loading hospitals...</h3>
                </div>
            ) : filteredHospitals.length === 0 ? (
                <div className={styles.empty}>
                    <div className={styles.emptyIcon}>
                        <span style={{ fontSize: '3rem' }}>🏥</span>
                    </div>
                    <h3 className={styles.emptyTitle}>No hospitals found</h3>
                    <p className={styles.emptyText}>
                        {searchTerm
                            ? "Try adjusting your search to find hospitals."
                            : "Get started by creating a new hospital."}
                    </p>
                    {!searchTerm && (
                        <Link href="/admin/hospitals/new" className={styles.emptyAction}>
                            <span className={styles.btnIcon}>+</span>
                            Create First Hospital
                        </Link>
                    )}
                </div>
            ) : (
                <div className={styles.tableContainer}>
                    <div className={styles.tableHeader}>
                        <p className={styles.tableInfo}>
                            Showing <strong>{filteredHospitals.length}</strong> of <strong>{hospitals.length}</strong> hospitals
                            {searchTerm && <span className={styles.searchInfo}> (filtered)</span>}
                        </p>
                    </div>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>City</th>
                                <th>Destination</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredHospitals.map((h) => (
                                <tr key={h.id}>
                                    <td>
                                        <div className={styles.hospitalInfo}>
                                            <Link href={`/admin/hospitals/${h.id}`} className={styles.link}>
                                                {h.name}
                                            </Link>
                                            {h.isPartner && (
                                                <span className={styles.partnerBadge}>Partner</span>
                                            )}
                                        </div>
                                    </td>
                                    <td>
                                        <div className={styles.cityInfo}>
                                            <span className={styles.cityIcon}>📍</span>
                                            {h.city || '-'}
                                        </div>
                                    </td>
                                    <td>
                                        <div className={styles.destinationInfo}>
                                            <span className={styles.destinationIcon}>🌍</span>
                                            {h.destination?.name || '-'}
                                        </div>
                                    </td>
                                    <td>
                                        <div className={styles.statusInfo}>
                                            {h._count?.treatments > 0 && (
                                                <span className={styles.treatmentBadge}>
                                                    💊 {h._count.treatments} treatments
                                                </span>
                                            )}
                                            {h._count?.quotes > 0 && (
                                                <span className={styles.quoteBadge}>
                                                    💰 {h._count.quotes} quotes
                                                </span>
                                            )}
                                        </div>
                                    </td>
                                    <td>
                                        <div className={styles.actionButtons}>
                                            <Link href={`/admin/hospitals/${h.id}`} className={styles.viewBtn}>
                                                <span className={styles.btnIcon}>✏️</span>
                                                Edit
                                            </Link>
                                            <button
                                                onClick={() => deleteHospital(h.id)}
                                                className={styles.deleteBtn}
                                            >
                                                <span className={styles.btnIcon}>🗑️</span>
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
