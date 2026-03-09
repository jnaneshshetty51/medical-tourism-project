'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import {
    Activity,
    AlertTriangle,
    ArrowRight,
    Calendar,
    Clock,
    FileText,
    Users,
    CheckCircle2,
    TrendingUp,
    Search,
    Settings,
    PlusCircle
} from 'lucide-react';
import styles from './dashboard.module.css';

// Dashboard Data Types
interface DashboardStats {
    activeCases: number;
    pendingOpinions: number;
    totalPatients: number;
    avgResponseTime: string;
    revisionRequests: number;
    slaWarnings: number;
}

interface ClinicalTask {
    id: string;
    type: string;
    patientName: string;
    patientId: string;
    priority: 'URGENT' | 'HIGH' | 'NORMAL';
    timeElapsed: string;
    status: string;
}

interface TodayAppointment {
    id: string;
    title: string;
    date: string;
    type: string;
    patient: string;
    caseId: string;
}

export default function DoctorDashboard() {
    const { data: session } = useSession();
    const router = useRouter();
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [workQueue, setWorkQueue] = useState<ClinicalTask[]>([]);
    const [todayAppointments, setTodayAppointments] = useState<TodayAppointment[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            try {
                const response = await fetch('/api/doctor/dashboard');
                if (!response.ok) throw new Error('Failed to fetch data');
                const data = await response.json();

                setStats({
                    activeCases: data.stats.activeCases,
                    pendingOpinions: data.stats.pendingOpinions,
                    totalPatients: data.stats.patientCount,
                    avgResponseTime: data.stats.averageResponseTime,
                    revisionRequests: data.stats.revisionsRequested,
                    slaWarnings: 0,
                });

                const recentTasks: ClinicalTask[] = data.recentCases.map((c: any) => ({
                    id: c.id,
                    type: 'OPINION',
                    patientName: c.patient.name,
                    patientId: c.referenceNumber,
                    priority: c.status === 'PENDING_OPINION' ? 'HIGH' : 'NORMAL',
                    timeElapsed: new Date(c.assignedAt).toLocaleDateString(),
                    status: c.assignmentStatus
                }));
                setWorkQueue(recentTasks);
                setTodayAppointments(data.todayAppointments || []);

            } catch (error) {
                console.error('Error loading doctor dashboard:', error);
            } finally {
                setLoading(false);
            }
        };

        if (session?.user) {
            loadData();
        }
    }, [session]);

    const UrgentActionStrip = () => {
        if (!stats || (stats.revisionRequests === 0 && stats.slaWarnings === 0)) return null;

        return (
            <div className={styles.alertStrip}>
                <div className={styles.alertContent}>
                    <AlertTriangle size={24} />
                    <span>
                        {stats.revisionRequests > 0 ? `${stats.revisionRequests} Revision(s) Requested. ` : ''}
                        {stats.slaWarnings > 0 ? `${stats.slaWarnings} cases approaching SLA deadline.` : ''}
                    </span>
                </div>
                <button
                    className={styles.alertAction}
                    onClick={() => router.push('/doctor/cases?filter=urgent')}
                >
                    Take Action
                </button>
            </div>
        );
    };

    const KPICard = ({ title, value, subtext, icon: Icon, colorClass, trend }: any) => (
        <div className={styles.card}>
            <div className="flex justify-between items-start mb-4">
                <div className={`p-3 rounded-xl bg-opacity-10 ${colorClass}`}>
                    <Icon size={24} className={colorClass.replace('bg-', 'text-')} />
                </div>
                {trend && (
                    <div className="flex items-center gap-1 text-green-600 font-medium text-sm">
                        <TrendingUp size={14} />
                        <span>{trend}</span>
                    </div>
                )}
            </div>
            <h3 className="text-3xl font-bold text-gray-800 mb-1">{value}</h3>
            <p className="text-sm text-gray-500 font-medium">{title}</p>
            {subtext && <p className="text-xs text-gray-400 mt-2">{subtext}</p>}
        </div>
    );

    const TaskRow = ({ task }: { task: ClinicalTask }) => {
        const priorityColors = {
            URGENT: 'bg-red-50 text-red-700 border-red-100',
            HIGH: 'bg-orange-50 text-orange-700 border-orange-100',
            NORMAL: 'bg-blue-50 text-blue-700 border-blue-100'
        };

        return (
            <div className={styles.taskItem}>
                <div className="flex items-center gap-4">
                    <div className={`${styles.statusDot} ${task.priority === 'URGENT' ? 'bg-red-500' : 'bg-indigo-500'}`} />
                    <div>
                        <div className="flex items-center gap-2">
                            <p className="font-bold text-gray-800">{task.patientName}</p>
                            <span className="text-xs text-gray-400 font-mono">[{task.patientId}]</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-0.5">
                            {task.type === 'OPINION' ? 'New Medical Opinion Requested' :
                                task.type === 'CLARIFICATION' ? 'Clarification/Revision Needed' : 'Post-Op Follow-up'}
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-4">
                        <span className="text-xs font-mono text-gray-500 flex items-center gap-1">
                            <Clock size={12} /> {task.timeElapsed}
                        </span>
                        <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold border uppercase tracking-wider ${priorityColors[task.priority]}`}>
                            {task.priority}
                        </span>
                    </div>
                    <button
                        className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors"
                        onClick={() => router.push(`/doctor/cases/${task.id}`)}
                    >
                        <ArrowRight size={20} />
                    </button>
                </div>
            </div>
        );
    };

    if (loading) {
        return (
            <div className={styles.container}>
                <div className="animate-pulse space-y-8">
                    <div className="h-10 w-48 bg-gray-200 rounded-lg"></div>
                    <div className="grid grid-cols-4 gap-6">
                        {[1, 2, 3, 4].map(i => <div key={i} className="h-40 bg-gray-200 rounded-2xl"></div>)}
                    </div>
                    <div className="grid grid-cols-3 gap-8">
                        <div className="col-span-2 h-96 bg-gray-200 rounded-2xl"></div>
                        <div className="h-96 bg-gray-200 rounded-2xl"></div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <header className={styles.heroSection}>
                <h1 className={styles.welcomeText}>Welcome back, Dr. {session?.user?.name?.split(' ')[0] || 'User'}</h1>
                <p className={styles.subText}>You have {stats?.pendingOpinions} opinions pending your clinical review today.</p>
            </header>

            <UrgentActionStrip />

            <section className={styles.kpiGrid}>
                <KPICard
                    title="Active Cases"
                    value={stats?.activeCases}
                    icon={Activity}
                    colorClass="bg-blue-500 text-blue-500"
                    trend="+2"
                    subtext="Monitoring patient journeys"
                />
                <KPICard
                    title="Pending Opinions"
                    value={stats?.pendingOpinions}
                    icon={FileText}
                    colorClass="bg-indigo-500 text-indigo-500"
                    subtext="Requires clinical evaluation"
                />
                <KPICard
                    title="Avg. Response"
                    value={stats?.avgResponseTime}
                    icon={Clock}
                    colorClass="bg-emerald-500 text-emerald-500"
                    subtext="SLA Performance: Top 10%"
                />
                <KPICard
                    title="Total Patients"
                    value={stats?.totalPatients}
                    icon={Users}
                    colorClass="bg-purple-500 text-purple-500"
                    subtext="Lifelong patient impact"
                />
            </section>

            <div className={styles.mainGrid}>
                {/* Work Queue */}
                <div className={styles.card}>
                    <div className={styles.sectionTitle}>
                        <CheckCircle2 size={20} className="text-indigo-600" />
                        <span>Clinical Work Queue</span>
                        <span className="ml-auto text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-full border border-indigo-100">
                            {workQueue.length} TASKS PENDING
                        </span>
                    </div>
                    <div className="mt-2">
                        {workQueue.map(task => <TaskRow key={task.id} task={task} />)}
                        {workQueue.length === 0 && (
                            <div className="p-12 text-center text-gray-400">
                                <CheckCircle2 size={40} className="mx-auto mb-4 text-emerald-100" />
                                <p className="font-medium text-gray-500">Workspace clear. All tasks completed!</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Sidebar Components */}
                <aside className="space-y-6">
                    <div className={`${styles.card} ${styles.prioritySection}`}>
                        <div className={styles.sectionTitle}>
                            <Calendar size={20} className="text-blue-600" />
                            <span>Today's Schedule</span>
                        </div>
                        <div className="space-y-2">
                            {todayAppointments.length === 0 ? (
                                <p className="text-sm text-gray-400 text-center py-4">No appointments today</p>
                            ) : (
                                todayAppointments.map((apt) => (
                                    <div key={apt.id} className={styles.scheduleItem}>
                                        <span className={styles.timeLabel}>
                                            {new Date(apt.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                        <div>
                                            <p className="font-bold text-gray-800 text-sm">{apt.title}</p>
                                            <p className="text-xs text-gray-500">
                                                {apt.patient} • {apt.type.replace('_', ' ')}
                                            </p>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                        <button
                            className="w-full mt-4 py-2.5 text-sm font-bold text-blue-600 hover:bg-white rounded-xl border border-blue-100 transition-all"
                            onClick={() => router.push('/doctor/schedule')}
                        >
                            Full Schedule
                        </button>
                    </div>

                    <div className={styles.card}>
                        <div className={styles.sectionTitle}>
                            <PlusCircle size={20} className="text-indigo-600" />
                            <span>Quick Actions</span>
                        </div>
                        <div className={styles.quickActionGrid}>
                            <button className={styles.quickActionButton} onClick={() => router.push('/doctor/cases')}>
                                <Search size={16} className="mb-2" />
                                Find Cases
                            </button>
                            <button className={styles.quickActionButton} onClick={() => router.push('/doctor/settings')}>
                                <Settings size={16} className="mb-2" />
                                Settings
                            </button>
                            <button className={styles.quickActionButton} onClick={() => router.push('/doctor/profile')}>
                                <Users size={16} className="mb-2" />
                                My Profile
                            </button>
                            <button className={styles.quickActionButton} onClick={() => router.push('/doctor/schedule')}>
                                <Calendar size={16} className="mb-2" />
                                Work Log
                            </button>
                        </div>
                    </div>
                </aside>
            </div>
        </div>
    );
}
