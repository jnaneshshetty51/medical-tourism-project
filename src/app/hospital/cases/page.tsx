'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    LayoutList,
    Kanban,
    Search,
    Filter,
    Plus,
    MoreHorizontal
} from 'lucide-react';
import styles from './cases.module.css';

import { HospitalCase, CaseStatusType } from '@/types/hospital';

// Lifecycle Constants matching Mobile App
const CASE_LIFECYCLE: CaseStatusType[] = [
    'NEW_REQUEST',
    'UNDER_REVIEW',
    'ADDITIONAL_INFO_REQUESTED',
    'OPINION_SUBMITTED',
    'ESTIMATE_SUBMITTED',
    'PATIENT_CONFIRMED',
    'ADMISSION_SCHEDULED',
    'TREATMENT_ONGOING',
    'DISCHARGED',
    'FOLLOW_UP',
    'CLOSED'
];

type CaseStatus = CaseStatusType;

const STATUS_LABELS: Record<CaseStatus, string> = {
    NEW_REQUEST: 'New Request',
    UNDER_REVIEW: 'Under Review',
    ADDITIONAL_INFO_REQUESTED: 'Info Requested',
    OPINION_SUBMITTED: 'Opinion Sent',
    ESTIMATE_SUBMITTED: 'Quote Sent',
    PATIENT_CONFIRMED: 'Confirmed',
    ADMISSION_SCHEDULED: 'Scheduled',
    TREATMENT_ONGOING: 'Treatment',
    DISCHARGED: 'Discharged',
    FOLLOW_UP: 'Follow Up',
    CLOSED: 'Closed'
};

const STATUS_COLORS: Record<CaseStatus, string> = {
    NEW_REQUEST: '#3b82f6',
    UNDER_REVIEW: '#f59e0b',
    ADDITIONAL_INFO_REQUESTED: '#8b5cf6',
    OPINION_SUBMITTED: '#6366f1',
    ESTIMATE_SUBMITTED: '#6366f1',
    PATIENT_CONFIRMED: '#10b981',
    ADMISSION_SCHEDULED: '#10b981',
    TREATMENT_ONGOING: '#ec4899',
    DISCHARGED: '#64748b',
    FOLLOW_UP: '#64748b',
    CLOSED: '#1e293b'
};

export default function CasesPage() {
    const router = useRouter();
    const [viewMode, setViewMode] = useState<'list' | 'kanban'>('kanban');
    const [searchTerm, setSearchTerm] = useState('');
    const [cases, setCases] = useState<HospitalCase[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCases = async () => {
            try {
                const res = await fetch('/api/hospital/cases?status=all');
                if (res.ok) {
                    const data = await res.json();

                    // Map API data to component simplified format
                    const mappedCases: HospitalCase[] = data.cases.map((c: any) => ({
                        id: c.id,
                        caseId: c.caseId,
                        ref: c.ref,
                        patientName: c.patientName || 'Unknown',
                        patientEmail: c.patientEmail,
                        destinationCity: c.destinationCity || 'Unknown',
                        treatmentType: c.treatmentType || 'General',
                        status: c.status as CaseStatusType,
                        priority: 'NORMAL',
                        assignedTo: 'N/A',
                        hospitalName: c.hospitalName,
                        assignmentStatus: c.assignmentStatus,
                        instructions: c.instructions,
                        dueDate: c.dueDate,
                        createdAt: new Date(c.createdAt).toLocaleDateString()
                    }));
                    setCases(mappedCases);
                }
            } catch (error) {
                console.error('Failed to load cases', error);
            } finally {
                setLoading(false);
            }
        };
        fetchCases();
    }, []);

    const filteredCases = cases.filter(c =>
        (c.patientName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.ref.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const KanbanBoard = () => (
        <div className={styles.kanbanBoard}>
            {CASE_LIFECYCLE.map(status => {
                const columnCases = filteredCases.filter(c => (c.status as CaseStatus) === status);

                return (
                    <div key={status} className={styles.column}>
                        <div className={styles.columnHeader}>
                            <div className="flex items-center gap-2">
                                <div
                                    className="w-2 h-2 rounded-full"
                                    style={{ backgroundColor: STATUS_COLORS[status] }}
                                />
                                <span>{STATUS_LABELS[status]}</span>
                            </div>
                            <span className={styles.columnCount}>{columnCases.length}</span>
                        </div>

                        {columnCases.map(c => (
                            <div
                                key={c.id}
                                className={styles.kanbanCard}
                                onClick={() => router.push(`/hospital/cases/${c.id}`)}
                            >
                                <div className={styles.cardHeader}>
                                    <span className={styles.cardRef}>{c.ref}</span>
                                    <span className={`${styles.priorityFlag} ${styles['priority' + c.priority]}`}>
                                        {c.priority}
                                    </span>
                                </div>
                                <h4 className={styles.patientName}>{c.patientName}</h4>
                                <p className="text-sm text-gray-500 mb-2">{c.treatmentType}</p>
                                <div className="flex items-center justify-between text-xs text-gray-400 mt-2 pt-2 border-t border-gray-100">
                                    <span>{c.destinationCity}</span>
                                    <span>{c.assignedTo}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                );
            })}
        </div>
    );

    const TableView = () => (
        <div className={styles.tableContainer}>
            <table className={styles.table}>
                <thead>
                    <tr>
                        <th className={styles.th}>Reference</th>
                        <th className={styles.th}>Patient</th>
                        <th className={styles.th}>Country</th>
                        <th className={styles.th}>Treatment</th>
                        <th className={styles.th}>Status</th>
                        <th className={styles.th}>Assigned To</th>
                        <th className={styles.th}>Priority</th>
                        <th className={styles.th}>Date</th>
                        <th className={styles.th}></th>
                    </tr>
                </thead>
                <tbody>
                    {filteredCases.map(c => (
                        <tr
                            key={c.id}
                            className={styles.tr}
                            onClick={() => router.push(`/hospital/cases/${c.id}`)}
                        >
                            <td className={styles.td}>{c.ref}</td>
                            <td className={styles.td}>
                                <div className="font-medium text-slate-700">{c.patientName}</div>
                            </td>
                            <td className={styles.td}>{c.destinationCity}</td>
                            <td className={styles.td}>{c.treatmentType}</td>
                            <td className={styles.td}>
                                <span
                                    className={styles.statusPill}
                                    style={{
                                        backgroundColor: STATUS_COLORS[c.status as CaseStatus] ? STATUS_COLORS[c.status as CaseStatus] + '20' : '#e2e8f0',
                                        color: STATUS_COLORS[c.status as CaseStatus] || '#64748b'
                                    }}
                                >
                                    {STATUS_LABELS[c.status as CaseStatus] || c.status}
                                </span>
                            </td>
                            <td className={styles.td}>{c.assignedTo}</td>
                            <td className={styles.td}>
                                <span className={`${styles.priorityFlag} ${styles['priority' + c.priority]}`}>
                                    {c.priority}
                                </span>
                            </td>
                            <td className={styles.td}>{c.createdAt as string}</td>
                            <td className={styles.td}>
                                <button className="p-1 hover:bg-slate-100 rounded">
                                    <MoreHorizontal size={16} className="text-slate-400" />
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div>
                    <h1 className={styles.title}>Case Management</h1>
                    <p className="text-slate-500">Manage patient inquiries and treatment lifecycles.</p>
                </div>

                <div className="flex gap-4">
                    <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 hover:bg-indigo-700 transition-colors shadow-sm">
                        <Plus size={20} />
                        New Case
                    </button>
                    <div className={styles.viewToggle}>
                        <button
                            className={`${styles.toggleButton} ${viewMode === 'list' ? styles.activeToggle : ''}`}
                            onClick={() => setViewMode('list')}
                        >
                            <LayoutList size={20} />
                        </button>
                        <button
                            className={`${styles.toggleButton} ${viewMode === 'kanban' ? styles.activeToggle : ''}`}
                            onClick={() => setViewMode('kanban')}
                        >
                            <Kanban size={20} />
                        </button>
                    </div>
                </div>
            </div>

            <div className="flex justify-between items-center mb-6">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                    <input
                        type="text"
                        placeholder="Search cases..."
                        className="pl-10 pr-4 py-2 border border-slate-200 rounded-lg w-80 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <button className="flex items-center gap-2 px-4 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50">
                    <Filter size={18} />
                    Filter
                </button>
            </div>

            {viewMode === 'kanban' ? <KanbanBoard /> : <TableView />}
        </div>
    );
}
