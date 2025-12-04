'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Header from '@/components/admin/Header';
import StatCard from '@/components/admin/StatCard';
import HospitalTable from '@/components/admin/HospitalTable';
import { Building2, CheckCircle2, Search, ArrowLeft } from 'lucide-react';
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
            <Header
                title="Hospital Management"
                subtitle="Manage partner hospitals and their information"
                backHref="/admin"
            />

            <div className={styles.statsGrid}>
                <StatCard icon={<Building2 />} label="Total Hospitals" value={stats.total} />
                <StatCard icon={<CheckCircle2 />} label="Partners" value={stats.partners} />
                <StatCard icon={<Search />} label="With Treatments" value={stats.withTreatments} />
                <StatCard icon={<ArrowLeft />} label="With Quotes" value={stats.withQuotes} />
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
                <Link href="/admin/hospitals/new" className={styles.createBtn}>
                    <span className={styles.btnIcon}>+</span>
                    New Hospital
                </Link>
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
                        {searchTerm ? 'Try adjusting your search to find hospitals.' : 'Get started by creating a new hospital.'}
                    </p>
                    {!searchTerm && (
                        <Link href="/admin/hospitals/new" className={styles.emptyAction}>
                            <span className={styles.btnIcon}>+</span>
                            Create First Hospital
                        </Link>
                    )}
                </div>
            ) : (
                <HospitalTable hospitals={filteredHospitals} onDelete={deleteHospital} />
            )}
        </div>
    );
}
