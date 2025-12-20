'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Clock, AlertCircle, FileText, DollarSign, UserCheck, MessageSquare, Calendar, ArrowRight } from 'lucide-react';
import styles from './DailyTaskList.module.css';

interface Task {
    id: string;
    type: 'new_case' | 'pending_approval' | 'overdue_response' | 'pending_verification' | 'pending_payment' | 'pending_document';
    title: string;
    description: string;
    priority: 'high' | 'medium' | 'low';
    dueDate?: string;
    isOverdue: boolean;
    count: number;
    url: string;
    metadata?: {
        caseId?: string;
        patientName?: string;
        amount?: number;
        currency?: string;
        daysOverdue?: number;
    };
}

interface DailyTaskListProps {
    autoRefresh?: boolean;
    refreshInterval?: number;
}

export default function DailyTaskList({ autoRefresh = true, refreshInterval = 60000 }: DailyTaskListProps) {
    const router = useRouter();
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);
    const [groupedTasks, setGroupedTasks] = useState<{
        newCases: Task[];
        pendingApprovals: Task[];
        overdueResponses: Task[];
        other: Task[];
    }>({
        newCases: [],
        pendingApprovals: [],
        overdueResponses: [],
        other: [],
    });

    const fetchTasks = async () => {
        try {
            setLoading(true);
            const res = await fetch('/api/admin/dashboard/daily-tasks');
            if (res.ok) {
                const data = await res.json();
                setTasks(data.tasks || []);
            }
        } catch (error) {
            console.error('Error fetching daily tasks:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTasks();

        if (autoRefresh) {
            const interval = setInterval(fetchTasks, refreshInterval);
            return () => clearInterval(interval);
        }
    }, [autoRefresh, refreshInterval]);

    useEffect(() => {
        const grouped = {
            newCases: tasks.filter(t => t.type === 'new_case'),
            pendingApprovals: tasks.filter(t => t.type === 'pending_approval' || t.type === 'pending_verification'),
            overdueResponses: tasks.filter(t => t.type === 'overdue_response' || t.isOverdue),
            other: tasks.filter(t => 
                t.type !== 'new_case' && 
                t.type !== 'pending_approval' && 
                t.type !== 'pending_verification' && 
                t.type !== 'overdue_response' && 
                !t.isOverdue
            ),
        };
        setGroupedTasks(grouped);
    }, [tasks]);

    const getTaskIcon = (type: string) => {
        switch (type) {
            case 'new_case':
                return <FileText size={18} />;
            case 'pending_approval':
                return <CheckCircle2 size={18} />;
            case 'pending_verification':
                return <UserCheck size={18} />;
            case 'overdue_response':
                return <AlertCircle size={18} />;
            case 'pending_payment':
                return <DollarSign size={18} />;
            case 'pending_document':
                return <FileText size={18} />;
            default:
                return <Clock size={18} />;
        }
    };

    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case 'high':
                return '#ef4444';
            case 'medium':
                return '#f59e0b';
            case 'low':
                return '#3b82f6';
            default:
                return '#6b7280';
        }
    };

    const handleTaskClick = (url: string) => {
        router.push(url);
    };

    const renderTaskGroup = (title: string, tasks: Task[], icon: React.ReactNode) => {
        if (tasks.length === 0) return null;

        return (
            <div className={styles.taskGroup}>
                <div className={styles.taskGroupHeader}>
                    {icon}
                    <h3 className={styles.taskGroupTitle}>{title}</h3>
                    <span className={styles.taskCount}>{tasks.length}</span>
                </div>
                <div className={styles.taskList}>
                    {tasks.map((task) => (
                        <div
                            key={task.id}
                            className={styles.taskItem}
                            onClick={() => handleTaskClick(task.url)}
                        >
                            <div className={styles.taskContent}>
                                <div className={styles.taskHeader}>
                                    <div className={styles.taskIcon} style={{ color: getPriorityColor(task.priority) }}>
                                        {getTaskIcon(task.type)}
                                    </div>
                                    <div className={styles.taskInfo}>
                                        <h4 className={styles.taskTitle}>{task.title}</h4>
                                        <p className={styles.taskDescription}>{task.description}</p>
                                    </div>
                                </div>
                                <div className={styles.taskMeta}>
                                    {task.count > 1 && (
                                        <span className={styles.taskBadge}>{task.count} items</span>
                                    )}
                                    {task.isOverdue && (
                                        <span className={styles.overdueBadge}>
                                            {task.metadata?.daysOverdue || 0} days overdue
                                        </span>
                                    )}
                                    {task.dueDate && !task.isOverdue && (
                                        <span className={styles.dueDate}>
                                            <Calendar size={14} />
                                            Due: {new Date(task.dueDate).toLocaleDateString()}
                                        </span>
                                    )}
                                    <span
                                        className={styles.priorityBadge}
                                        style={{ backgroundColor: `${getPriorityColor(task.priority)}20`, color: getPriorityColor(task.priority) }}
                                    >
                                        {task.priority.toUpperCase()}
                                    </span>
                                </div>
                            </div>
                            <ArrowRight size={18} className={styles.taskArrow} />
                        </div>
                    ))}
                </div>
            </div>
        );
    };

    if (loading) {
        return (
            <div className={styles.container}>
                <div className={styles.loading}>Loading daily tasks...</div>
            </div>
        );
    }

    const totalTasks = tasks.length;
    const highPriorityTasks = tasks.filter(t => t.priority === 'high').length;
    const overdueTasks = tasks.filter(t => t.isOverdue).length;

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div className={styles.headerContent}>
                    <h2 className={styles.title}>Daily Task List</h2>
                    <p className={styles.subtitle}>Your action items for today</p>
                </div>
                <div className={styles.summary}>
                    <div className={styles.summaryItem}>
                        <span className={styles.summaryLabel}>Total</span>
                        <span className={styles.summaryValue}>{totalTasks}</span>
                    </div>
                    {highPriorityTasks > 0 && (
                        <div className={styles.summaryItem}>
                            <span className={styles.summaryLabel}>High Priority</span>
                            <span className={styles.summaryValue} style={{ color: '#ef4444' }}>
                                {highPriorityTasks}
                            </span>
                        </div>
                    )}
                    {overdueTasks > 0 && (
                        <div className={styles.summaryItem}>
                            <span className={styles.summaryLabel}>Overdue</span>
                            <span className={styles.summaryValue} style={{ color: '#ef4444' }}>
                                {overdueTasks}
                            </span>
                        </div>
                    )}
                </div>
            </div>

            {totalTasks === 0 ? (
                <div className={styles.emptyState}>
                    <CheckCircle2 size={48} className={styles.emptyIcon} />
                    <h3>All caught up!</h3>
                    <p>You have no pending tasks for today.</p>
                </div>
            ) : (
                <div className={styles.taskGroups}>
                    {renderTaskGroup('New Cases', groupedTasks.newCases, <FileText size={20} />)}
                    {renderTaskGroup('Pending Approvals', groupedTasks.pendingApprovals, <CheckCircle2 size={20} />)}
                    {renderTaskGroup('Overdue Responses', groupedTasks.overdueResponses, <AlertCircle size={20} />)}
                    {renderTaskGroup('Other Tasks', groupedTasks.other, <Clock size={20} />)}
                </div>
            )}

            <div className={styles.footer}>
                <button onClick={fetchTasks} className={styles.refreshButton}>
                    <Clock size={16} />
                    Refresh
                </button>
                <a href="/admin/cases" className={styles.viewAllLink}>
                    View All Cases →
                </a>
            </div>
        </div>
    );
}

