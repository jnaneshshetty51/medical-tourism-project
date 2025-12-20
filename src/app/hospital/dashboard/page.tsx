'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import styles from './dashboard.module.css';
import ScheduleWidget from '@/components/hospital/dashboard/ScheduleWidget';
import TaskWidget from '@/components/hospital/dashboard/TaskWidget';
import EmptyState, { EmptyStates } from '@/components/dashboard/EmptyState';
import NextActionIndicator from '@/components/dashboard/NextActionIndicator';


interface DashboardStats {
  cases: {
    total: number;
    active: number;
    completed: number;
    pending: number;
  };
  leads: {
    total: number;
    hot: number;
    qualified: number;
    conversionRate: number;
  };
  quotes: {
    total: number;
    sent: number;
    accepted: number;
    value: number;
  };
  revenue: {
    total: number;
    pending: number;
    received: number;
    currency: string;
  };
  nps: {
    score: number;
    responses: number;
    trend: string;
  };
  capacity: {
    utilization: number;
    available: number;
    booked: number;
  };
  quality: {
    score: number;
    hospitalAverage: number;
    serviceAverage: number;
    responses: number;
  };
}

interface RecentActivity {
  id: string;
  type: string;
  message: string;
  timestamp: string;
  icon: string;
}



export default function HospitalDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentActivities, setRecentActivities] = useState<RecentActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [nextActions, setNextActions] = useState<any[]>([]);
  const router = useRouter();

  useEffect(() => {
    fetchDashboardData();
    fetchNextActions();
  }, []);

  const fetchNextActions = async () => {
    try {
      const res = await fetch('/api/hospital/dashboard/next-actions');
      if (res.ok) {
        const data = await res.json();
        setNextActions(data.actions || []);
      }
    } catch (error) {
      console.error('Error fetching next actions:', error);
    }
  };

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/hospital/dashboard');
      const data = await response.json();
      if (response.ok) {
        setStats(data.stats);
        setRecentActivities(data.recentActivities || []);
      }
    } catch (error) {
      console.error('Error:', error);
      // Set mock data for now
      setStats({
        cases: { total: 45, active: 12, completed: 28, pending: 5 },
        leads: { total: 87, hot: 15, qualified: 32, conversionRate: 65 },
        quotes: { total: 156, sent: 98, accepted: 64, value: 2450000 },
        revenue: { total: 1850000, pending: 320000, received: 1530000, currency: 'USD' },
        nps: { score: 68, responses: 145, trend: 'up' },
        capacity: { utilization: 78, available: 22, booked: 78 },
        quality: { score: 4.8, hospitalAverage: 4.9, serviceAverage: 4.7, responses: 24 },
      });
      setRecentActivities([
        { id: '1', type: 'LEAD', message: 'New lead from USA for cardiac surgery', timestamp: '5 min ago', icon: '🎯' },
        { id: '2', type: 'QUOTE', message: 'Quote accepted by John Smith - $45,000', timestamp: '15 min ago', icon: '💰' },
        { id: '3', type: 'CASE', message: 'Surgery scheduled for patient #4521', timestamp: '1 hour ago', icon: '📋' },
        { id: '4', type: 'PAYMENT', message: 'Payment received - $12,000', timestamp: '2 hours ago', icon: '💵' },
        { id: '5', type: 'SURVEY', message: 'New 5-star review received', timestamp: '3 hours ago', icon: '⭐' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const navigateTo = (path: string) => {
    router.push(path);
  };

  const content = (
    <div className={styles.dashboardPage}>
      {loading && (
        <div className={styles.loading}>Loading dashboard...</div>
      )}
      {!loading && (
        <>
          {/* Header */}
          <div className={styles.header}>
            <div>
              <h1 className={styles.title}>Hospital Dashboard</h1>
              <p className={styles.subtitle}>Welcome back! Here's your overview</p>
            </div>
          </div>

          {/* Next Action Indicator */}
          {nextActions.length > 0 && (
            <NextActionIndicator actions={nextActions} role="HOSPITAL" />
          )}

          <div className={styles.header}>
            <div>
            <div className={styles.headerActions}>
              <button className={styles.actionButton} onClick={() => navigateTo('/hospital/cases/new')}>
                + New Case
              </button>
              <button className={styles.actionButton} onClick={() => navigateTo('/hospital/quotes/new')}>
                + Create Quote
              </button>
            </div>
          </div>

          {/* Key Metrics Grid */}
          <div className={styles.metricsGrid}>
            {/* Cases */}
            <div className={styles.metricCard} onClick={() => navigateTo('/hospital/cases')}>
              <div className={styles.metricHeader}>
                <span className={styles.metricIcon}>📋</span>
                <span className={styles.metricLabel}>Cases</span>
              </div>
              <div className={styles.metricValue}>{stats?.cases.total}</div>
              <div className={styles.metricBreakdown}>
                <span className={styles.success}>{stats?.cases.active} Active</span>
                <span className={styles.warning}>{stats?.cases.pending} Pending</span>
              </div>
            </div>

            {/* Leads */}
            <div className={styles.metricCard} onClick={() => navigateTo('/hospital/leads')}>
              <div className={styles.metricHeader}>
                <span className={styles.metricIcon}>🎯</span>
                <span className={styles.metricLabel}>Leads</span>
              </div>
              <div className={styles.metricValue}>{stats?.leads.total}</div>
              <div className={styles.metricBreakdown}>
                <span className={styles.danger}>{stats?.leads.hot} Hot</span>
                <span className={styles.info}>{stats?.leads.qualified} Qualified</span>
              </div>
            </div>

            {/* Quotes */}
            <div className={styles.metricCard} onClick={() => navigateTo('/hospital/quotes')}>
              <div className={styles.metricHeader}>
                <span className={styles.metricIcon}>💰</span>
                <span className={styles.metricLabel}>Quotes</span>
              </div>
              <div className={styles.metricValue}>{stats?.quotes.sent}</div>
              <div className={styles.metricBreakdown}>
                <span className={styles.success}>{stats?.quotes.accepted} Accepted</span>
                <span className={styles.info}>
                  ${(stats?.quotes.value || 0).toLocaleString()}
                </span>
              </div>
            </div>

            {/* Revenue */}
            <div className={styles.metricCard} onClick={() => navigateTo('/hospital/finance')}>
              <div className={styles.metricHeader}>
                <span className={styles.metricIcon}>💵</span>
                <span className={styles.metricLabel}>Revenue</span>
              </div>
              <div className={styles.metricValue}>
                ${((stats?.revenue.total || 0) / 1000).toFixed(0)}K
              </div>
              <div className={styles.metricBreakdown}>
                <span className={styles.success}>
                  ${((stats?.revenue.received || 0) / 1000).toFixed(0)}K Received
                </span>
                <span className={styles.warning}>
                  ${((stats?.revenue.pending || 0) / 1000).toFixed(0)}K Pending
                </span>
              </div>
            </div>

            {/* NPS Score */}
            <div className={styles.metricCard} onClick={() => navigateTo('/hospital/surveys')}>
              <div className={styles.metricHeader}>
                <span className={styles.metricIcon}>📊</span>
                <span className={styles.metricLabel}>NPS Score</span>
              </div>
              <div className={styles.metricValue}>{stats?.nps.score}</div>
              <div className={styles.metricBreakdown}>
                <span className={styles.success}>
                  {stats?.nps.responses} Responses
                </span>
                <span className={`${styles.trend} ${stats?.nps.trend === 'up' ? styles.up : styles.down}`}>
                  {stats?.nps.trend === 'up' ? '↑' : '↓'} Trending
                </span>
              </div>
            </div>

            {/* Patient Rating */}
            <div className={styles.metricCard} onClick={() => navigateTo('/hospital/analytics')}>
              <div className={styles.metricHeader}>
                <span className={styles.metricIcon}>⭐</span>
                <span className={styles.metricLabel}>Patient Rating</span>
              </div>
              <div className={styles.metricValue}>{stats?.quality.score || '0.0'}</div>
              <div className={styles.metricBreakdown}>
                <span className={styles.success}>
                  {stats?.quality.responses} Reviews
                </span>
                <span className={styles.info}>
                  H: {stats?.quality.hospitalAverage} | S: {stats?.quality.serviceAverage}
                </span>
              </div>
            </div>

            {/* Capacity */}
            <div className={styles.metricCard} onClick={() => navigateTo('/hospital/capacity')}>
              <div className={styles.metricHeader}>
                <span className={styles.metricIcon}>📈</span>
                <span className={styles.metricLabel}>Capacity</span>
              </div>
              <div className={styles.metricValue}>{stats?.capacity.utilization}%</div>
              <div className={styles.metricBreakdown}>
                <span className={styles.success}>{stats?.capacity.booked} Booked</span>
                <span className={styles.info}>{stats?.capacity.available} Available</span>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className={styles.quickActions}>
            <h2>⚡ Quick Actions</h2>
            <div className={styles.actionsGrid}>
              <button className={styles.quickActionCard} onClick={() => navigateTo('/hospital/quotes/templates')}>
                <span className={styles.quickActionIcon}>📝</span>
                <span className={styles.quickActionLabel}>Create Quote</span>
              </button>
              <button className={styles.quickActionCard} onClick={() => navigateTo('/hospital/calendar')}>
                <span className={styles.quickActionIcon}>📅</span>
                <span className={styles.quickActionLabel}>Schedule</span>
              </button>
              <button className={styles.quickActionCard} onClick={() => navigateTo('/hospital/communication')}>
                <span className={styles.quickActionIcon}>📡</span>
                <span className={styles.quickActionLabel}>Send Message</span>
              </button>
              <button className={styles.quickActionCard} onClick={() => navigateTo('/hospital/documents')}>
                <span className={styles.quickActionIcon}>📁</span>
                <span className={styles.quickActionLabel}>Documents</span>
              </button>
              <button className={styles.quickActionCard} onClick={() => navigateTo('/hospital/analytics')}>
                <span className={styles.quickActionIcon}>📊</span>
                <span className={styles.quickActionLabel}>Analytics</span>
              </button>
              <button className={styles.quickActionCard} onClick={() => navigateTo('/hospital/team/doctors')}>
                <span className={styles.quickActionIcon}>👨‍⚕️</span>
                <span className={styles.quickActionLabel}>Medical Team</span>
              </button>
            </div>
          </div>

          {/* Dynamic Widgets Area */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <div className="h-[400px]">
              <ScheduleWidget />
            </div>
            <div className="h-[400px]">
              <TaskWidget />
            </div>
          </div>



          {/* Recent Activity */}
          <div className={styles.recentActivity}>
            <h2>🕐 Recent Activity</h2>
            {recentActivities.length === 0 ? (
              <div className={styles.emptyStateWrapper}>
                <EmptyState
                  icon={<span style={{ fontSize: '2rem' }}>📋</span>}
                  title="No Recent Activity"
                  description="Recent activities such as new leads, quote acceptances, case updates, and payments will appear here. Activity updates in real-time as your hospital processes cases."
                  variant="info"
                />
              </div>
            ) : (
              <div className={styles.activityList}>
                {recentActivities.map((activity) => (
                  <div key={activity.id} className={styles.activityItem}>
                    <span className={styles.activityIcon}>{activity.icon}</span>
                    <div className={styles.activityContent}>
                      <div className={styles.activityMessage}>{activity.message}</div>
                      <div className={styles.activityTime}>{activity.timestamp}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );

  return content;
}
