'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BedDouble,
  Calendar,
  Clock,
  DollarSign,
  FileText,
  Users
} from 'lucide-react';
import styles from './dashboard.module.css';

// Mock Data Types
interface DashboardStats {
  activeCases: number;
  activeCasesTrend: number;
  pendingQuotes: number;
  pendingQuotesValue: number;
  revenueMonth: number;
  revenueTrend: number;
  bedOccupancy: number;
  totalBeds: number;
  slaBreaches: number;
  urgentTasks: number;
}

interface WorkItem {
  id: string;
  type: string;
  patientName: string;
  priority: 'URGENT' | 'HIGH' | 'NORMAL';
  timeElapsed: string;
}

export default function HospitalDashboard() {
  const { data: session } = useSession();
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [workQueue, setWorkQueue] = useState<WorkItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const response = await fetch('/api/hospital/dashboard');
        if (!response.ok) throw new Error('Failed to fetch data');
        const data = await response.json();

        setStats({
          activeCases: data.stats.cases.active,
          activeCasesTrend: 0, // Not provided by API yet
          pendingQuotes: data.stats.quotes.sent, // Assuming 'sent' quotes are pending action
          pendingQuotesValue: data.stats.quotes.value, // Using total accepted value as placeholder or need new field
          revenueMonth: data.stats.revenue.received,
          revenueTrend: 0, // Not provided
          bedOccupancy: data.stats.capacity.utilization,
          totalBeds: data.stats.capacity.booked + data.stats.capacity.available,
          slaBreaches: 0, // Not provided in API
          urgentTasks: 0 // Not provided in API
        });

        // Map recent activities to work queue format for now
        const activities = data.recentActivities.map((activity: any) => ({
          id: activity.id,
          type: activity.type === 'QUOTE' ? 'QUOTE' : 'OPINION', // Simplified mapping
          patientName: activity.message, // Message contains patient info
          priority: 'NORMAL', // Default
          timeElapsed: activity.timestamp
        }));
        setWorkQueue(activities);
      } catch (error) {
        console.error('Error loading dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    if (session?.user) {
      loadData();
    }
  }, [session]);

  const WarningStrip = () => {
    if (!stats || (stats.slaBreaches === 0 && stats.urgentTasks === 0)) return null;

    return (
      <div className={styles.alertStrip}>
        <div className={styles.alertContent}>
          <AlertTriangle size={24} />
          <span>
            Attention Required: {stats.slaBreaches} SLA Warning(s) and {stats.urgentTasks} Urgent Task(s) need immediate action.
          </span>
        </div>
        <button
          className={styles.alertAction}
          onClick={() => router.push('/hospital/dashboard/cases?filter=urgent')}
        >
          Review Now
        </button>
      </div>
    );
  };

  const KPICard = ({ title, value, subtext, icon: Icon, colorClass, trend }: any) => (
    <div className={styles.card}>
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-xl ${colorClass} bg-opacity-10`}>
          <Icon size={24} className={colorClass.replace('bg-', 'text-')} />
        </div>
        {trend && (
          <span className={`text-sm font-medium ${trend > 0 ? 'text-green-600' : 'text-red-500'}`}>
            {trend > 0 ? '+' : ''}{trend}%
          </span>
        )}
      </div>
      <h3 className="text-3xl font-bold text-gray-800 mb-1">{value}</h3>
      <p className="text-sm text-gray-500 font-medium">{title}</p>
      {subtext && <p className="text-xs text-gray-400 mt-2">{subtext}</p>}
    </div>
  );

  const TaskRow = ({ item }: { item: WorkItem }) => {
    const priorityColors = {
      URGENT: 'bg-red-100 text-red-700 border-red-200',
      HIGH: 'bg-orange-100 text-orange-700 border-orange-200',
      NORMAL: 'bg-blue-100 text-blue-700 border-blue-200'
    };

    return (
      <div className="flex items-center justify-between p-4 border-b border-gray-100 hover:bg-gray-50 transition-colors last:border-0">
        <div className="flex items-center gap-4">
          <div className={`w-2 h-2 rounded-full ${item.priority === 'URGENT' ? 'bg-red-500' : 'bg-blue-500'}`} />
          <div>
            <p className="font-semibold text-gray-800">{item.patientName}</p>
            <p className="text-xs text-gray-500">
              {item.type}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-xs font-mono text-gray-500 flex items-center gap-1">
            <Clock size={12} /> {item.timeElapsed}
          </span>
          <span className={`px-2 py-1 rounded text-xs font-semibold border ${priorityColors[item.priority]}`}>
            {item.priority}
          </span>
          {/* Extract ID if it's like 'quote-123' */}
          <button className="text-indigo-600 hover:text-indigo-800" onClick={() => router.push(`/hospital/cases`)}>
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className="animate-pulse space-y-8">
          <div className="h-12 w-64 bg-gray-200 rounded"></div>
          <div className="grid grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(i => <div key={i} className="h-32 bg-gray-200 rounded-xl"></div>)}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.heroSection}>
        <h1 className={styles.welcomeText}>Good Morning, {session?.user?.name?.split(' ')[0] || 'Partner'}</h1>
        <p className={styles.subText}>Here's your hospital's operational overview for today.</p>
      </div>

      <WarningStrip />

      <div className={styles.kpiGrid}>
        <KPICard
          title="Active Cases"
          value={stats?.activeCases}
          icon={Users}
          colorClass="text-blue-600 bg-blue-600"
          trend={12}
          subtext="4 New this week"
        />
        <KPICard
          title="Pending Quotes"
          value={stats?.pendingQuotes}
          icon={FileText}
          colorClass="text-purple-600 bg-purple-600"
          subtext={`Value: $${(stats?.pendingQuotesValue || 0).toLocaleString()}`}
        />
        <KPICard
          title="Revenue (MTD)"
          value={`$${(stats?.revenueMonth || 0).toLocaleString()}`}
          icon={DollarSign}
          colorClass="text-green-600 bg-green-600"
          trend={8.5}
        />
        <KPICard
          title="Bed Occupancy"
          value={`${stats?.bedOccupancy}%`}
          icon={BedDouble}
          colorClass="text-orange-600 bg-orange-600"
          subtext={`${Math.round((stats?.bedOccupancy || 0) * (stats?.totalBeds || 0) / 100)} / ${stats?.totalBeds} Beds Full`}
        />
      </div>

      <div className={styles.mainGrid}>
        {/* Work Queue */}
        <div className={styles.card}>
          <div className={styles.sectionTitle}>
            <Activity size={20} className="text-indigo-600" />
            <span>Work Queue</span>
            <span className="ml-auto text-sm font-normal text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
              {workQueue.length} Pending
            </span>
          </div>
          <div>
            {workQueue.map(task => <TaskRow key={task.id} item={task} />)}
            {workQueue.length === 0 && (
              <div className="p-8 text-center text-gray-400">All caught up! No pending tasks.</div>
            )}
          </div>
        </div>

        {/* Quick Shortcuts / Mini Calendar */}
        <div className="space-y-6">
          <div className={`${styles.card} ${styles.prioritySection}`}>
            <div className={styles.sectionTitle}>
              <Calendar size={20} className="text-blue-600" />
              <span>Today's Schedule</span>
            </div>
            <div className="space-y-3">
              {/* Mock Schedule Items */}
              <div className="flex gap-3 text-sm">
                <span className="font-mono font-bold text-gray-600">09:00</span>
                <div>
                  <p className="font-semibold text-gray-800">Knee Replacement</p>
                  <p className="text-gray-500">Dr. Smith • OR-1</p>
                </div>
              </div>
              <div className="flex gap-3 text-sm">
                <span className="font-mono font-bold text-gray-600">11:30</span>
                <div>
                  <p className="font-semibold text-gray-800">Initial Consultation</p>
                  <p className="text-gray-500">Dr. Sarah • OPD-4</p>
                </div>
              </div>
            </div>
            <button className="w-full mt-4 py-2 text-sm text-blue-600 font-medium hover:bg-blue-50 rounded-lg transition-colors">
              View Full Calendar
            </button>
          </div>

          <div className={styles.card}>
            <h3 className="font-semibold text-gray-700 mb-3">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-3">
              <button className="p-3 text-sm font-medium text-gray-600 bg-gray-50 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg transition-colors text-left">
                + New Quote
              </button>
              <button className="p-3 text-sm font-medium text-gray-600 bg-gray-50 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg transition-colors text-left">
                + Add Doctor
              </button>
              <button className="p-3 text-sm font-medium text-gray-600 bg-gray-50 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg transition-colors text-left">
                Report Incident
              </button>
              <button className="p-3 text-sm font-medium text-gray-600 bg-gray-50 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg transition-colors text-left">
                View Finance
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
