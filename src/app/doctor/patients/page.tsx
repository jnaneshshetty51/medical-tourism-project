'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Users, Search, User } from 'lucide-react';
import { DashboardLayout, NavItem } from '@/components/layouts';
import styles from '../cases/page.module.css';

const doctorNavItems: NavItem[] = [
    { id: 'dashboard', label: 'Dashboard', href: '/doctor', icon: <User size={18} /> },
    { id: 'cases', label: 'My Cases', href: '/doctor/cases', icon: <User size={18} /> },
    { id: 'patients', label: 'Patients', href: '/doctor/patients', icon: <Users size={18} /> },
];

interface Patient {
    id: string;
    name: string;
    email: string;
    country: string | null;
    caseCount: number;
    lastCaseDate: string | null;
}

export default function DoctorPatientsPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [patients, setPatients] = useState<Patient[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login');
        }
    }, [status, router]);

    useEffect(() => {
        if (status === 'authenticated' && session?.user?.role === 'DOCTOR') {
            fetchPatients();
        }
    }, [status, session]);

    const fetchPatients = async () => {
        try {
            const res = await fetch('/api/doctor/cases', {
                credentials: 'include',
            });
            if (res.ok) {
                const data = await res.json();
                // Extract unique patients from cases
                const patientMap = new Map<string, Patient>();
                data.cases?.forEach((caseItem: any) => {
                    if (caseItem.patient) {
                        const patientId = caseItem.patient.id || caseItem.patientId;
                        if (!patientMap.has(patientId)) {
                            patientMap.set(patientId, {
                                id: patientId,
                                name: caseItem.patient.name || 'Unknown',
                                email: caseItem.patient.email || '',
                                country: caseItem.patient.country || null,
                                caseCount: 0,
                                lastCaseDate: caseItem.createdAt || null,
                            });
                        }
                        const patient = patientMap.get(patientId)!;
                        patient.caseCount += 1;
                        if (caseItem.createdAt && (!patient.lastCaseDate || caseItem.createdAt > patient.lastCaseDate)) {
                            patient.lastCaseDate = caseItem.createdAt;
                        }
                    }
                });
                setPatients(Array.from(patientMap.values()));
            } else {
                const errorData = await res.json();
                setError(errorData.error || 'Failed to load patients');
            }
        } catch (err) {
            console.error('Error fetching patients:', err);
            setError('An error occurred while loading patients');
        } finally {
            setLoading(false);
        }
    };

    const filteredPatients = patients.filter((patient) =>
        patient.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        patient.email.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (status === 'loading' || loading) {
        return (
            <DashboardLayout role="doctor" navItems={doctorNavItems} title="My Patients">
                <div className={styles.loading}>Loading patients...</div>
            </DashboardLayout>
        );
    }

    if (error) {
        return (
            <DashboardLayout role="doctor" navItems={doctorNavItems} title="My Patients">
                <div className={styles.error}>
                    <p>{error}</p>
                    <button onClick={fetchPatients}>Retry</button>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout role="doctor" navItems={doctorNavItems} title="My Patients">
            <div className={styles.container}>
                <div className={styles.header}>
                    <div>
                        <h1>My Patients</h1>
                        <p>View all patients from your assigned cases</p>
                    </div>
                </div>

                <div className={styles.searchBar}>
                    <Search size={20} />
                    <input
                        type="text"
                        placeholder="Search patients by name or email..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                {filteredPatients.length === 0 ? (
                    <div className={styles.empty}>
                        <Users size={48} />
                        <p>No patients found</p>
                        {searchQuery && <p className={styles.emptySubtext}>Try adjusting your search</p>}
                    </div>
                ) : (
                    <div className={styles.tableWrapper}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th>Patient</th>
                                    <th>Email</th>
                                    <th>Country</th>
                                    <th>Cases</th>
                                    <th>Last Case</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredPatients.map((patient) => (
                                    <tr key={patient.id}>
                                        <td>
                                            <div className={styles.patientInfo}>
                                                <div className={styles.avatar}>
                                                    {patient.name[0]?.toUpperCase() || 'U'}
                                                </div>
                                                <span>{patient.name}</span>
                                            </div>
                                        </td>
                                        <td>{patient.email}</td>
                                        <td>{patient.country || '—'}</td>
                                        <td>{patient.caseCount}</td>
                                        <td>
                                            {patient.lastCaseDate
                                                ? new Date(patient.lastCaseDate).toLocaleDateString()
                                                : '—'}
                                        </td>
                                        <td>
                                            <button
                                                className={styles.viewButton}
                                                onClick={() => router.push(`/doctor/cases?patientId=${patient.id}`)}
                                            >
                                                View Cases
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}
