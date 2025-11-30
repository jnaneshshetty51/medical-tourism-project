'use client';

import { useState } from 'react';
import TeamPerformanceDashboard from '@/components/dashboard/TeamPerformanceDashboard';
import WorkloadDistribution from '@/components/dashboard/WorkloadDistribution';
import StaffActivityLog from '@/components/dashboard/StaffActivityLog';
import TimeRangeFilter, { TimeRange } from '@/components/dashboard/TimeRangeFilter';
import styles from './staff.module.css';

export default function StaffManagementPage() {
    const [timeRange, setTimeRange] = useState<TimeRange>('30d');
    const [selectedStaff, setSelectedStaff] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<'performance' | 'workload' | 'activity'>('performance');

    const handleTimeRangeChange = (range: TimeRange) => {
        setTimeRange(range);
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div>
                    <h1>Staff & Team Management</h1>
                    <p>Monitor team performance, workload, and activity</p>
                </div>
                <TimeRangeFilter value={timeRange} onChange={handleTimeRangeChange} />
            </div>

            {/* Tabs */}
            <div className={styles.tabs}>
                <button
                    onClick={() => setActiveTab('performance')}
                    className={`${styles.tab} ${activeTab === 'performance' ? styles.active : ''}`}
                >
                    Team Performance
                </button>
                <button
                    onClick={() => setActiveTab('workload')}
                    className={`${styles.tab} ${activeTab === 'workload' ? styles.active : ''}`}
                >
                    Workload Distribution
                </button>
                <button
                    onClick={() => setActiveTab('activity')}
                    className={`${styles.tab} ${activeTab === 'activity' ? styles.active : ''}`}
                >
                    Activity Log
                </button>
            </div>

            {/* Content */}
            <div className={styles.content}>
                {activeTab === 'performance' && <TeamPerformanceDashboard timeRange={timeRange} />}
                {activeTab === 'workload' && (
                    <WorkloadDistribution
                        onStaffSelect={(staffId) => {
                            setSelectedStaff(staffId);
                            setActiveTab('activity');
                        }}
                    />
                )}
                {activeTab === 'activity' && (
                    <StaffActivityLog staffId={selectedStaff || undefined} timeRange={timeRange} />
                )}
            </div>
        </div>
    );
}

