'use client';

import { useState, useEffect } from 'react';
import StatCard from '@/components/dashboard/StatCard';
import styles from './dashboard.module.css';

export default function AdminDashboard() {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const res = await fetch('/api/admin/dashboard/widgets');
            if (!res.ok) {
                throw new Error(`Failed to fetch dashboard data: ${res.status}`);
            }
            const json = await res.json();
            setData(json);
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
            setData(null); // Set data to null on error
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
<<<<<<< Current (Your changes)
            <div className={styles.loading}>Loading dashboard data...</div>
=======
            <div className={styles.container}>
                <div className={styles.loading}>Loading dashboard data...</div>
            </div>
        );
    }

    if (!data || data.error) {
        return (
            <div className={styles.container}>
                <div className={styles.header}>
                    <h1>Dashboard</h1>
                    <p>Welcome back, here's what's happening today.</p>
                </div>
                <div className={styles.loading} style={{ color: '#ef4444' }}>
                    {data?.error || 'Failed to load dashboard data. Please try again.'}
                </div>
            </div>
>>>>>>> Incoming (Background Agent changes)
        );
    }

    return (
            <div className={styles.container}>
                <div className={styles.header}>
                    <h1>Dashboard</h1>
                    <p>Welcome back, here's what's happening today.</p>
                </div>

                {/* KPI Cards */}
                <div className={styles.statsGrid}>
                    <StatCard
                        title="New Cases (7d)"
                        value={data?.kpi?.newCases || 0}
                        icon="📋"
                        iconColor="primary"
                    />
                    <StatCard
                        title="Active Cases"
                        value={data?.kpi?.activeCases || 0}
                        icon="⚡"
                        iconColor="warning"
                    />
                    <StatCard
                        title="Quotes Shared (7d)"
                        value={data?.kpi?.quotesShared || 0}
                        icon="💬"
                        iconColor="info"
                    />
                    <StatCard
                        title="Revenue (7d)"
                        value={`$${data?.kpi?.revenue7Days?.toLocaleString() || '0'}`}
                        icon="💰"
                        iconColor="success"
                    />
                </div>

                <div className={styles.chartsGrid}>
                    {/* Cases by Status Chart */}
                    <div className={styles.chartCard}>
                        <div className={styles.chartTitle}>Cases by Status</div>
                        <div className={styles.barChart}>
                            {data?.charts?.casesByStatus && data.charts.casesByStatus.length > 0 ? (
                                data.charts.casesByStatus.map((item: any) => {
                                    const count = item._count?.status || 0;
                                    const maxCount = Math.max(...(data.charts.casesByStatus || []).map((i: any) => i._count?.status || 0), 1);
                                    return (
                                        <div key={item.status} className={styles.barRow}>
                                            <div className={styles.barLabel}>{item.status}</div>
                                            <div className={styles.barTrack}>
                                                <div
                                                    className={styles.barFill}
                                                    style={{ width: `${Math.max((count / maxCount) * 100, 10)}%` }}
                                                >
                                                    {count}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            ) : (
                                <p>No case data available</p>
                            )}
                        </div>
                    </div>

                    {/* Top Countries Chart */}
                    <div className={styles.chartCard}>
                        <div className={styles.chartTitle}>Top Countries</div>
                        <div className={styles.barChart}>
                            {data?.charts?.topCountries && data.charts.topCountries.length > 0 ? (
                                data.charts.topCountries.map((item: any) => {
                                    const count = item._count?.country || 0;
                                    const maxCount = Math.max(...(data.charts.topCountries || []).map((i: any) => i._count?.country || 0), 1);
                                    return (
                                        <div key={item.country || 'unknown'} className={styles.barRow}>
                                            <div className={styles.barLabel}>{item.country || 'Unknown'}</div>
                                            <div className={styles.barTrack}>
                                                <div
                                                    className={styles.barFill}
                                                    style={{ width: `${Math.max((count / maxCount) * 100, 10)}%` }}
                                                >
                                                    {count}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            ) : (
                                <p>No country data available</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Recent Activity */}
                <div className={styles.recentActivity}>
                    <div className={styles.chartTitle}>Recent Activity</div>
                    <div className={styles.activityList}>
                        {data?.recentActivity && data.recentActivity.length > 0 ? (
                            data.recentActivity.map((caseItem: any) => (
                                <div key={caseItem.id} className={styles.activityItem}>
                                    <div className={styles.activityInfo}>
                                        <h4>New Case: {caseItem.patient?.name || 'Unknown Patient'}</h4>
                                        <p>{caseItem.treatmentType || 'General Enquiry'} • {caseItem.destinationCity || 'Anywhere'}</p>
                                    </div>
                                    <div className={styles.activityTime}>
                                        {new Date(caseItem.createdAt).toLocaleDateString()}
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p>No recent activity</p>
                        )}
                    </div>
                </div>
            </div>
    );
}
