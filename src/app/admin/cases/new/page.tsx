'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { saveToSession, restoreFromSession, clearSession } from '@/lib/autosave';
import styles from './cases-new.module.css';

interface Patient {
    id: string;
    name: string | null;
    email: string | null;
}

function NewCaseForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const initialPatientId = searchParams.get('patientId') || '';
    const [loading, setLoading] = useState(false);
    const [patients, setPatients] = useState<Patient[]>([]);
    const [searching, setSearching] = useState(false);

    // Form State
    const [patientId, setPatientId] = useState(initialPatientId);
    const [treatmentType, setTreatmentType] = useState('');
    const [destinationCity, setDestinationCity] = useState('');
    const [medicalInfo, setMedicalInfo] = useState('');
    const [status, setStatus] = useState('NEW');
    const [error, setError] = useState('');

    const STORAGE_KEY = 'admin-new-case-draft';

    // Restore saved form data on mount
    useEffect(() => {
        const saved = restoreFromSession<{
            patientId: string;
            treatmentType: string;
            destinationCity: string;
            medicalInfo: string;
            status: string;
        }>(STORAGE_KEY);
        
        if (saved) {
            if (saved.patientId && !initialPatientId) setPatientId(saved.patientId);
            if (saved.treatmentType) setTreatmentType(saved.treatmentType);
            if (saved.destinationCity) setDestinationCity(saved.destinationCity);
            if (saved.medicalInfo) setMedicalInfo(saved.medicalInfo);
            if (saved.status) setStatus(saved.status);
        }
    }, []);

    // Autosave form data whenever it changes
    useEffect(() => {
        const formData = {
            patientId,
            treatmentType,
            destinationCity,
            medicalInfo,
            status,
        };
        
        // Only save if there's meaningful data
        if (patientId || treatmentType || destinationCity || medicalInfo) {
            saveToSession(STORAGE_KEY, formData);
        }
    }, [patientId, treatmentType, destinationCity, medicalInfo, status]);

    // Warn before leaving with unsaved changes
    useEffect(() => {
        const handleBeforeUnload = (e: BeforeUnloadEvent) => {
            if (patientId || treatmentType || destinationCity || medicalInfo) {
                e.preventDefault();
                e.returnValue = 'You have unsaved form data. Are you sure you want to leave?';
                return e.returnValue;
            }
        };

        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => {
            window.removeEventListener('beforeunload', handleBeforeUnload);
        };
    }, [patientId, treatmentType, destinationCity, medicalInfo]);

    // Fetch patients on mount
    useEffect(() => {
        fetchPatients();
    }, []);

    const fetchPatients = async (search = '') => {
        setSearching(true);
        try {
            const res = await fetch(`/api/admin/patients${search ? `?search=${search}` : ''}`);
            const data = await res.json();
            if (data.patients) {
                setPatients(data.patients);
            }
        } catch (err) {
            console.error('Error fetching patients:', err);
        } finally {
            setSearching(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        if (!patientId) {
            setError('Please select a patient');
            setLoading(false);
            return;
        }

        try {
            const res = await fetch('/api/admin/cases', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    patientId,
                    treatmentType,
                    destinationCity,
                    medicalInfo: medicalInfo ? { description: medicalInfo } : null,
                    status,
                }),
            });

            if (!res.ok) {
                throw new Error('Failed to create case');
            }

            const data = await res.json();
            // Clear draft after successful submission
            clearSession(STORAGE_KEY);
            router.push(`/admin/cases/${data.case.id}`);
            router.refresh();
        } catch (err) {
            console.error('Error creating case:', err);
            setError('Failed to create case. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h1>Create New Case</h1>
                <p className={styles.subtitle}>Start a new medical tourism case for a patient.</p>
            </div>

            <div className={styles.formCard}>
                <form onSubmit={handleSubmit}>
                    <div className={styles.formGroup}>
                        <label className={styles.label}>Patient</label>
                        <select
                            className={styles.select}
                            value={patientId}
                            onChange={(e) => setPatientId(e.target.value)}
                            required
                        >
                            <option value="">Select a patient...</option>
                            {patients.map((p) => (
                                <option key={p.id} value={p.id}>
                                    {p.name || 'Unknown'} ({p.email})
                                </option>
                            ))}
                        </select>
                        <div style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: '#666' }}>
                            Can't find the patient? <Link href="/admin/users/new" style={{ color: 'var(--color-primary)', textDecoration: 'underline' }}>Create a new user first</Link>.
                        </div>
                    </div>

                    <div className={styles.formGroup}>
                        <label className={styles.label}>Treatment Type</label>
                        <input
                            type="text"
                            className={styles.input}
                            value={treatmentType}
                            onChange={(e) => setTreatmentType(e.target.value)}
                            placeholder="e.g. Knee Replacement, Hair Transplant"
                            required
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label className={styles.label}>Destination City</label>
                        <input
                            type="text"
                            className={styles.input}
                            value={destinationCity}
                            onChange={(e) => setDestinationCity(e.target.value)}
                            placeholder="e.g. Mumbai, Delhi, Bangalore"
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label className={styles.label}>Initial Status</label>
                        <select
                            className={styles.select}
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                        >
                            <option value="NEW">New</option>
                            <option value="QUOTE_SHARED">Quote Shared</option>
                            <option value="IN_PROGRESS">In Progress</option>
                        </select>
                    </div>

                    <div className={styles.formGroup}>
                        <label className={styles.label}>Medical Notes (Optional)</label>
                        <textarea
                            className={styles.textarea}
                            value={medicalInfo}
                            onChange={(e) => setMedicalInfo(e.target.value)}
                            placeholder="Enter any initial medical details or requirements..."
                        />
                    </div>

                    {error && <div className={styles.error}>{error}</div>}

                    <div className={styles.actions}>
                        <Link href="/admin/cases" className={styles.cancelBtn}>
                            Cancel
                        </Link>
                        <button type="submit" className={styles.submitBtn} disabled={loading}>
                            {loading ? 'Creating...' : 'Create Case'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default function NewCasePage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <NewCaseForm />
        </Suspense>
    );
}
