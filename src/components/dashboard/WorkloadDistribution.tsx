'use client';

import { useState, useEffect } from 'react';
import { AlertCircle, CheckCircle, Clock, XCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import styles from './WorkloadDistribution.module.css';

interface WorkloadItem {
    id: string;
    name: string;
    email: string;
    activeCases: number;
    pendingTasks: number;
    inProgressTasks: number;
    overdueTasks: number;
    totalWorkload: number;
}

interface WorkloadDistributionProps {
    onStaffSelect?: (staffId: string) => void;
}

export default function WorkloadDistribution({ onStaffSelect }: WorkloadDistributionProps) {
    const [data, setData] = useState<WorkloadItem[]>([]);
    const [unassignedCases, setUnassignedCases] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchWorkloadData();
    }, []);

    const fetchWorkloadData = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/admin/staff/workload');
            if (res.ok) {
                const json = await res.json();
                setData(json.workload || []);
                setUnassignedCases(json.unassignedCases || 0);
            }
        } catch (error) {
            console.error('Error fetching workload data:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className={styles.container}>
                <div className={styles.loading}>Loading workload data...</div>
            </div>
        );
    }

    const chartData = data.map((staff) => ({
        name: staff.name.split(' ')[0] || staff.name,
        activeCases: staff.activeCases,
        pendingTasks: staff.pendingTasks,
        inProgressTasks: staff.inProgressTasks,
        total: staff.totalWorkload,
    }));

    const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

    // Calculate workload distribution percentage
    const totalWorkload = data.reduce((sum, s) => sum + s.totalWorkload, 0) + unassignedCases;
    const workloadPercentages = data.map((staff) => ({
        ...staff,
        percentage: totalWorkload > 0 ? Math.round((staff.totalWorkload / totalWorkload) * 100) : 0,
    }));

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div>
                    <h3 className={styles.title}>Workload Distribution</h3>
                    <p className={styles.subtitle}>Current case and task assignments</p>
                </div>
                {unassignedCases > 0 && (
                    <div className={styles.alert}>
                        <AlertCircle className="w-4 h-4" />
                        <span>{unassignedCases} unassigned cases</span>
                    </div>
                )}
            </div>

            {/* Chart */}
            <div className={styles.chartSection}>
                <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={chartData} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis type="number" />
                        <YAxis dataKey="name" type="category" width={100} />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="activeCases" stackId="a" fill="#3b82f6" name="Active Cases" />
                        <Bar dataKey="pendingTasks" stackId="a" fill="#f59e0b" name="Pending Tasks" />
                        <Bar dataKey="inProgressTasks" stackId="a" fill="#10b981" name="In Progress Tasks" />
                    </BarChart>
                </ResponsiveContainer>
            </div>

            {/* Workload List */}
            <div className={styles.workloadList}>
                {workloadPercentages.map((staff) => (
                    <div
                        key={staff.id}
                        className={styles.workloadCard}
                        onClick={() => onStaffSelect?.(staff.id)}
                    >
                        <div className={styles.workloadHeader}>
                            <div>
                                <div className={styles.staffName}>{staff.name}</div>
                                <div className={styles.staffEmail}>{staff.email}</div>
                            </div>
                            <div className={styles.workloadPercentage}>{staff.percentage}%</div>
                        </div>

                        <div className={styles.workloadBar}>
                            <div
                                className={styles.workloadBarFill}
                                style={{ width: `${staff.percentage}%` }}
                            />
                        </div>

                        <div className={styles.workloadMetrics}>
                            <div className={styles.metric}>
                                <CheckCircle className="w-4 h-4" />
                                <span>{staff.activeCases} Cases</span>
                            </div>
                            <div className={styles.metric}>
                                <Clock className="w-4 h-4" />
                                <span>{staff.pendingTasks + staff.inProgressTasks} Tasks</span>
                            </div>
                            {staff.overdueTasks > 0 && (
                                <div className={`${styles.metric} ${styles.overdue}`}>
                                    <XCircle className="w-4 h-4" />
                                    <span>{staff.overdueTasks} Overdue</span>
                                </div>
                            )}
                        </div>
                    </div>
                ))}

                {unassignedCases > 0 && (
                    <div className={`${styles.workloadCard} ${styles.unassigned}`}>
                        <div className={styles.workloadHeader}>
                            <div>
                                <div className={styles.staffName}>Unassigned Cases</div>
                                <div className={styles.staffEmail}>Needs assignment</div>
                            </div>
                            <div className={styles.workloadPercentage}>
                                {totalWorkload > 0 ? Math.round((unassignedCases / totalWorkload) * 100) : 0}%
                            </div>
                        </div>
                        <div className={styles.workloadBar}>
                            <div
                                className={styles.workloadBarFillUnassigned}
                                style={{
                                    width: `${
                                        totalWorkload > 0 ? Math.round((unassignedCases / totalWorkload) * 100) : 0
                                    }%`,
                                }}
                            />
                        </div>
                        <div className={styles.workloadMetrics}>
                            <div className={styles.metric}>
                                <AlertCircle className="w-4 h-4" />
                                <span>{unassignedCases} Cases</span>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

