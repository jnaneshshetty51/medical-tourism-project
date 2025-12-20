'use client';

import { useState, useEffect } from 'react';
import styles from './audit.module.css';

export default function AuditLogPage() {
    const [logs, setLogs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState({
        resource: '',
        action: '',
    });

    useEffect(() => {
        fetchLogs();
    }, [filter]);

    const fetchLogs = async () => {
        setLoading(true);
        try {
            const query = new URLSearchParams(filter as any).toString();
            const res = await fetch(`/api/admin/audit?${query}`);
            const data = await res.json();
            setLogs(data.logs || []);
        } catch (error) {
            console.error('Error fetching audit logs:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (date: string) => {
        return new Date(date).toLocaleString('en-US', {
            dateStyle: 'medium',
            timeStyle: 'short'
        });
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h1>System Audit Trail</h1>
                <p>Monitor all administrative interventions and system actions with full transparency.</p>
            </div>

            <div className={styles.filters}>
                <div className={styles.filterGroup}>
                    <label>Resource</label>
                    <select
                        value={filter.resource}
                        onChange={(e) => setFilter({ ...filter, resource: e.target.value })}
                        className={styles.select}
                    >
                        <option value="">All Resources</option>
                        <option value="Case">Case</option>
                        <option value="User">User</option>
                        <option value="CaseHospitalAssignment">Hospital Assignment</option>
                        <option value="CaseAssignment">Doctor Assignment</option>
                    </select>
                </div>
                <div className={styles.filterGroup}>
                    <label>Action Type</label>
                    <select
                        value={filter.action}
                        onChange={(e) => setFilter({ ...filter, action: e.target.value })}
                        className={styles.select}
                    >
                        <option value="">All Actions</option>
                        <option value="PAUSE_COMM">Pause Communication</option>
                        <option value="RESUME_COMM">Resume Communication</option>
                        <option value="OPEN_DISPUTE">Open Dispute</option>
                        <option value="RESOLVE_DISPUTE">Resolve Dispute</option>
                        <option value="REMOVE_HOSPITAL">Remove Hospital</option>
                        <option value="REMOVE_DOCTOR">Remove Doctor</option>
                    </select>
                </div>
            </div>

            {loading ? (
                <div className={styles.loading}>Loading audit logs...</div>
            ) : (
                <div className={styles.tableWrapper}>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>Timestamp</th>
                                <th>Admin User</th>
                                <th>Action</th>
                                <th>Resource</th>
                                <th>Resource ID</th>
                                <th>Details</th>
                            </tr>
                        </thead>
                        <tbody>
                            {logs.map((log) => (
                                <tr key={log.id}>
                                    <td className={styles.timestamp}>{formatDate(log.createdAt)}</td>
                                    <td>
                                        <div className={styles.userName}>{log.user?.name || 'System'}</div>
                                        <div className={styles.userEmail}>{log.user?.email}</div>
                                    </td>
                                    <td>
                                        <span className={`${styles.actionBadge} ${styles[log.action]}`}>
                                            {log.action}
                                        </span>
                                    </td>
                                    <td>{log.resource}</td>
                                    <td className={styles.truncate}>{log.resourceId}</td>
                                    <td>
                                        <div className={styles.detailsText}>
                                            {log.details ? (
                                                <pre className={styles.jsonText}>
                                                    {log.details}
                                                </pre>
                                            ) : '-'}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {logs.length === 0 && (
                                <tr>
                                    <td colSpan={6} className={styles.empty}>No audit logs found matching the filters.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
