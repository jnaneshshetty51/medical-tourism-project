'use client';

import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { hospitalNavLinks } from '@/lib/hospitalNav';
import { Download, Filter, Calendar } from 'lucide-react';
import styles from './audit-log.module.css';

interface AuditLog {
    id: string;
    action: string;
    details: string | null;
    createdAt: string;
    performedByUser: {
        name: string | null;
        email: string | null;
        role: string;
    } | null;
    case: {
        id: string;
        treatmentType: string | null;
    };
}

export default function HospitalAuditLogPage() {
    const [logs, setLogs] = useState<AuditLog[]>([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        action: '',
        startDate: '',
        endDate: '',
    });
    const [showFilters, setShowFilters] = useState(false);

    useEffect(() => {
        fetchLogs();
    }, [filters]);

    const fetchLogs = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams();
            if (filters.action) params.append('action', filters.action);
            if (filters.startDate) params.append('startDate', filters.startDate);
            if (filters.endDate) params.append('endDate', filters.endDate);

            const res = await fetch(`/api/hospital/audit-log?${params.toString()}`);
            if (res.ok) {
                const data = await res.json();
                setLogs(data.logs || []);
            }
        } catch (error) {
            console.error('Error fetching audit log:', error);
        } finally {
            setLoading(false);
        }
    };

    const exportLogs = () => {
        const csv = [
            ['Date', 'Action', 'Details', 'Performed By', 'Case'],
            ...logs.map(log => [
                new Date(log.createdAt).toLocaleString(),
                log.action,
                log.details || '',
                log.performedByUser?.name || 'System',
                log.case.treatmentType || log.case.id.slice(0, 8),
            ]),
        ].map(row => row.join(',')).join('\n');

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `audit-log-${Date.now()}.csv`;
        link.click();
        window.URL.revokeObjectURL(url);
    };

    if (loading) {
        return (
            <DashboardLayout navLinks={hospitalNavLinks} title="Hospital Dashboard">
                <div>Loading audit log...</div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout navLinks={hospitalNavLinks} title="Hospital Dashboard">
            <div className={styles.pageHeader}>
                <div>
                    <h1 className={styles.pageTitle}>Audit Log</h1>
                    <p className={styles.pageDescription}>
                        Track all activities and changes related to your hospital's cases.
                    </p>
                </div>
                <div className={styles.headerActions}>
                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className={styles.filterButton}
                    >
                        <Filter className={styles.icon} />
                        Filters
                    </button>
                    <button
                        onClick={exportLogs}
                        className={styles.exportButton}
                    >
                        <Download className={styles.icon} />
                        Export CSV
                    </button>
                </div>
            </div>

            {showFilters && (
                <div className={styles.filters}>
                    <div className={styles.filterGroup}>
                        <label>Action</label>
                        <input
                            type="text"
                            value={filters.action}
                            onChange={(e) => setFilters({ ...filters, action: e.target.value })}
                            placeholder="Filter by action..."
                            className={styles.input}
                        />
                    </div>
                    <div className={styles.filterGroup}>
                        <label>Start Date</label>
                        <input
                            type="date"
                            value={filters.startDate}
                            onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                            className={styles.input}
                        />
                    </div>
                    <div className={styles.filterGroup}>
                        <label>End Date</label>
                        <input
                            type="date"
                            value={filters.endDate}
                            onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                            className={styles.input}
                        />
                    </div>
                </div>
            )}

            {logs.length === 0 ? (
                <div className={styles.emptyState}>
                    <Calendar className={styles.emptyIcon} />
                    <h3>No audit logs found</h3>
                    <p>Activity logs will appear here as actions are performed.</p>
                </div>
            ) : (
                <div className={styles.logsList}>
                    {logs.map((log) => (
                        <div key={log.id} className={styles.logCard}>
                            <div className={styles.logHeader}>
                                <span className={styles.action}>{log.action}</span>
                                <span className={styles.date}>
                                    {new Date(log.createdAt).toLocaleString()}
                                </span>
                            </div>
                            {log.details && (
                                <p className={styles.details}>{log.details}</p>
                            )}
                            <div className={styles.logMeta}>
                                <span>
                                    Performed by: {log.performedByUser?.name || 'System'}
                                </span>
                                <span>
                                    Case: {log.case.treatmentType || log.case.id.slice(0, 8)}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </DashboardLayout>
    );
}









