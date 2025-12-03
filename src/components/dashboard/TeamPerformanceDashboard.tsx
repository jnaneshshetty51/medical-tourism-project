'use client';

import { useState, useEffect } from 'react';
import { Users, Clock, CheckCircle, MessageSquare, TrendingUp, TrendingDown } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import styles from './TeamPerformanceDashboard.module.css';

interface StaffPerformance {
    id: string;
    name: string;
    email: string;
    image?: string | null;
    metrics: {
        totalCases: number;
        activeCases: number;
        closedCases: number;
        avgResponseTimeMinutes: number;
        avgResolutionTimeDays: number;
        messagesSent: number;
        tasksCompleted: number;
        recentActivity: number;
    };
}

interface TeamPerformanceDashboardProps {
    timeRange?: string;
}

export default function TeamPerformanceDashboard({ timeRange = '30d' }: TeamPerformanceDashboardProps) {
    const [data, setData] = useState<StaffPerformance[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedStaff, setSelectedStaff] = useState<string | null>(null);

    useEffect(() => {
        fetchPerformanceData();
    }, [timeRange]);

    const fetchPerformanceData = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            params.append('range', timeRange);

            const res = await fetch(`/api/admin/staff/performance?${params.toString()}`);
            if (res.ok) {
                const json = await res.json();
                setData(json.staffPerformance || []);
            }
        } catch (error) {
            console.error('Error fetching staff performance:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className={styles.container}>
                <div className={styles.loading}>Loading team performance data...</div>
            </div>
        );
    }

    const chartData = data.map((staff) => ({
        name: staff.name.split(' ')[0] || staff.name,
        totalCases: staff.metrics.totalCases,
        activeCases: staff.metrics.activeCases,
        closedCases: staff.metrics.closedCases,
    }));

    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div>
                    <h2 className={styles.title}>Team Performance Dashboard</h2>
                    <p className={styles.subtitle}>Individual staff metrics and productivity</p>
                </div>
            </div>

            {/* Summary Stats */}
            <div className={styles.summaryGrid}>
                <div className={styles.summaryCard}>
                    <Users className="w-5 h-5" />
                    <div>
                        <div className={styles.summaryValue}>{data.length}</div>
                        <div className={styles.summaryLabel}>Total Staff</div>
                    </div>
                </div>
                <div className={styles.summaryCard}>
                    <CheckCircle className="w-5 h-5" />
                    <div>
                        <div className={styles.summaryValue}>
                            {data.reduce((sum, s) => sum + s.metrics.totalCases, 0)}
                        </div>
                        <div className={styles.summaryLabel}>Total Cases</div>
                    </div>
                </div>
                <div className={styles.summaryCard}>
                    <Clock className="w-5 h-5" />
                    <div>
                        <div className={styles.summaryValue}>
                            {data.length > 0
                                ? Math.round(
                                      data.reduce((sum, s) => sum + s.metrics.avgResponseTimeMinutes, 0) / data.length
                                  )
                                : 0}
                            </div>
                        <div className={styles.summaryLabel}>Avg Response Time (min)</div>
                    </div>
                </div>
                <div className={styles.summaryCard}>
                    <MessageSquare className="w-5 h-5" />
                    <div>
                        <div className={styles.summaryValue}>
                            {data.reduce((sum, s) => sum + s.metrics.messagesSent, 0)}
                        </div>
                        <div className={styles.summaryLabel}>Total Messages</div>
                    </div>
                </div>
            </div>

            {/* Chart */}
            <div className={styles.chartSection}>
                <h3 className={styles.sectionTitle}>Case Distribution</h3>
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="activeCases" fill="#11766e" name="Active Cases" />
                        <Bar dataKey="closedCases" fill="#10b981" name="Closed Cases" />
                    </BarChart>
                </ResponsiveContainer>
            </div>

            {/* Staff Performance Table */}
            <div className={styles.tableSection}>
                <h3 className={styles.sectionTitle}>Individual Performance</h3>
                <div className={styles.tableContainer}>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>Staff Member</th>
                                <th>Total Cases</th>
                                <th>Active</th>
                                <th>Closed</th>
                                <th>Avg Response</th>
                                <th>Avg Resolution</th>
                                <th>Messages</th>
                                <th>Tasks</th>
                                <th>Activity</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.map((staff) => (
                                <tr
                                    key={staff.id}
                                    className={selectedStaff === staff.id ? styles.selectedRow : ''}
                                    onClick={() => setSelectedStaff(selectedStaff === staff.id ? null : staff.id)}
                                >
                                    <td>
                                        <div className={styles.staffInfo}>
                                            {staff.image && (
                                                <img src={staff.image} alt={staff.name} className={styles.avatar} />
                                            )}
                                            <div>
                                                <div className={styles.staffName}>{staff.name}</div>
                                                <div className={styles.staffEmail}>{staff.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>{staff.metrics.totalCases}</td>
                                    <td>
                                        <span className={styles.badgeActive}>{staff.metrics.activeCases}</span>
                                    </td>
                                    <td>
                                        <span className={styles.badgeClosed}>{staff.metrics.closedCases}</span>
                                    </td>
                                    <td>
                                        <div className={styles.metricCell}>
                                            {staff.metrics.avgResponseTimeMinutes} min
                                        </div>
                                    </td>
                                    <td>
                                        <div className={styles.metricCell}>
                                            {staff.metrics.avgResolutionTimeDays} days
                                        </div>
                                    </td>
                                    <td>{staff.metrics.messagesSent}</td>
                                    <td>{staff.metrics.tasksCompleted}</td>
                                    <td>{staff.metrics.recentActivity}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

