'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import HospitalTable from '@/components/admin/HospitalTable';
import { Building2, CheckCircle2, Stethoscope, FileCheck } from 'lucide-react';
import styles from './hospitals.module.css';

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
            const res = await fetch(`/api/admin/hospitals/${id}`, { method: 'DELETE' });
            if (res.ok) fetchHospitals();
        } catch (error) {
            console.error('Error deleting hospital:', error);
        }
    };

    const filteredHospitals = hospitals.filter((h) =>
        !searchTerm ||
        h.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        h.city?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        h.destination?.name?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const stats = {
        total: hospitals.length,
        partners: hospitals.filter((h) => h.isPartner).length,
        withTreatments: hospitals.filter((h) => h._count?.treatments > 0).length,
        withQuotes: hospitals.filter((h) => h._count?.quotes > 0).length,
    };

    return (
        <div className={styles.container}>
            {/* Premium Header */}
            {/* Premium Header */}
            <div className={styles.header}>
                <div className={styles.headerContent}>
                    <div className={styles.headerTitle}>
                        <div className={styles.iconWrapper}>
                            <span className={styles.headerIcon}>🏥</span>
                        </div>
                        <div>
                            <h1 className={styles.title}>Hospital Management</h1>
                            <p className={styles.headerSubtitle}>Manage partner hospitals and their information</p>
                        </div>
                    </div>
                    <div className={styles.headerActions}>
                        <Link href="/admin/hospitals/new" className={styles.createBtn}>
                            <span className={styles.btnIcon}>+</span>
                            New Hospital
                        </Link>
                    </div>
                </div>
            </div>

            {/* Stats Grid */}
            <div className={styles.statsGrid}>
                <div className={styles.statCard}>
                    <div className={styles.statIcon} style={{ backgroundColor: '#dbeafe' }}>
                        <Building2 size={24} color="#2563eb" />
                    </div>
                    <div className={styles.statContent}>
                        <p className={styles.statLabel}>Total Hospitals</p>
                        <p className={styles.statValue}>{stats.total}</p>
                    </div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statIcon} style={{ backgroundColor: '#d1fae5' }}>
                        <CheckCircle2 size={24} color="#059669" />
                    </div>
                    <div className={styles.statContent}>
                        <p className={styles.statLabel}>Partners</p>
                        <p className={styles.statValue}>{stats.partners}</p>
                    </div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statIcon} style={{ backgroundColor: '#fef3c7' }}>
                        <Stethoscope size={24} color="#d97706" />
                    </div>
                    <div className={styles.statContent}>
                        <p className={styles.statLabel}>With Treatments</p>
                        <p className={styles.statValue}>{stats.withTreatments}</p>
                    </div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statIcon} style={{ backgroundColor: '#e0e7ff' }}>
                        <FileCheck size={24} color="#4f46e5" />
                    </div>
                    <div className={styles.statContent}>
                        <p className={styles.statLabel}>With Quotes</p>
                        <p className={styles.statValue}>{stats.withQuotes}</p>
                    </div>
                </div>
            </div>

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
                <div className={styles.loading}>
                    <span style={{ fontSize: '3rem' }}>⏳</span>
                    <p>Loading hospitals...</p>
                </div>
            ) : filteredHospitals.length === 0 ? (
                <div className={styles.empty}>
                    <div className={styles.emptyIcon}>
                        <span style={{ fontSize: '3rem' }}>🏥</span>
                    </div>
                    <h3 className={styles.emptyTitle}>No hospitals found</h3>
                    <p className={styles.emptyText}>
                        {searchTerm ? 'Try adjusting your search to find hospitals.' : 'Get started by creating a new hospital.'}
                    </p>
                    {!searchTerm && (
                        <Link href="/admin/hospitals/new" className={styles.emptyAction}>
                            + Create First Hospital
                        </Link>
                    )}
                </div>
            ) : (
                <HospitalTable hospitals={filteredHospitals} onDelete={deleteHospital} />
            )}
        </div>
    );
}
