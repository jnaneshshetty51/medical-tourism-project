'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import StatusBadge from '@/components/dashboard/StatusBadge';
import styles from './caseDetail.module.css';

interface CaseData {
    id: string;
    status: string;
    treatmentType: string;
    destinationCity: string;
    medicalInfo: string;
    documents: string;
    createdAt: string;
    updatedAt: string;
    patient: {
        user: {
            name: string;
            email: string;
        };
    };
    quotes: any[];
    payments: any[];
    notes: any[];
}

export default function CaseDetail() {
    const router = useRouter();
    const params = useParams();
    const { status: sessionStatus } = useSession();
    const [caseData, setCaseData] = useState<CaseData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (sessionStatus === 'unauthenticated') {
            router.push('/login');
            return;
        }

        if (sessionStatus === 'authenticated' && params.id) {
            fetchCase();
        }
    }, [sessionStatus, params.id, router]);

    const fetchCase = async () => {
        try {
            const res = await fetch(`/api/patient/cases/${params.id}`);
            if (res.ok) {
                const data = await res.json();
                setCaseData(data.case);
            } else if (res.status === 404) {
                router.push('/patient/cases');
            }
        } catch (error) {
            console.error('Error fetching case:', error);
        } finally {
            setLoading(false);
        }
    };

    if (sessionStatus === 'loading' || loading) {
        return (
            <DashboardLayout
                navLinks={[
                    { href: '/patient/dashboard', label: 'Dashboard', icon: '📊' },
                    { href: '/patient/cases', label: 'My Cases', icon: '📋' },
                ]}
                title="Patient Portal"
            >
                <div>Loading...</div>
            </DashboardLayout>
        );
    }

    if (!caseData) {
        return (
            <DashboardLayout
                navLinks={[
                    { href: '/patient/dashboard', label: 'Dashboard', icon: '📊' },
                    { href: '/patient/cases', label: 'My Cases', icon: '📋' },
                ]}
                title="Patient Portal"
            >
                <div>Case not found</div>
            </DashboardLayout>
        );
    }

    const medicalInfo = caseData.medicalInfo ? JSON.parse(caseData.medicalInfo) : {};
    const documents = caseData.documents ? JSON.parse(caseData.documents) : [];

    return (
        <DashboardLayout
            navLinks={[
                { href: '/patient/dashboard', label: 'Dashboard', icon: '📊' },
                { href: '/patient/cases', label: 'My Cases', icon: '📋' },
            ]}
            title="Patient Portal"
        >
            <div className={styles.backLink}>
                <a href="/patient/cases">← Back to Cases</a>
            </div>

            <div className={styles.pageHeader}>
                <div>
                    <h1 className={styles.pageTitle}>Case #{caseData.id.slice(0, 8)}</h1>
                    <p className={styles.pageDescription}>
                        Created on {new Date(caseData.createdAt).toLocaleDateString()}
                    </p>
                </div>
                <StatusBadge status={caseData.status} />
            </div>

            <div className={styles.grid}>
                {/* Case Summary */}
                <div className={styles.card}>
                    <h2 className={styles.cardTitle}>Case Summary</h2>
                    <div className={styles.infoGrid}>
                        <div className={styles.infoItem}>
                            <span className={styles.infoLabel}>Treatment Type</span>
                            <span className={styles.infoValue}>{caseData.treatmentType || 'Not specified'}</span>
                        </div>
                        <div className={styles.infoItem}>
                            <span className={styles.infoLabel}>Destination</span>
                            <span className={styles.infoValue}>{caseData.destinationCity || 'Not specified'}</span>
                        </div>
                        <div className={styles.infoItem}>
                            <span className={styles.infoLabel}>Status</span>
                            <span className={styles.infoValue}>
                                <StatusBadge status={caseData.status} />
                            </span>
                        </div>
                        <div className={styles.infoItem}>
                            <span className={styles.infoLabel}>Last Updated</span>
                            <span className={styles.infoValue}>
                                {new Date(caseData.updatedAt).toLocaleDateString()}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Medical Information */}
                {medicalInfo.diagnosis && (
                    <div className={styles.card}>
                        <h2 className={styles.cardTitle}>Medical Information</h2>
                        <div className={styles.infoItem}>
                            <span className={styles.infoLabel}>Diagnosis</span>
                            <span className={styles.infoValue}>{medicalInfo.diagnosis}</span>
                        </div>
                    </div>
                )}

                {/* Quotes */}
                <div className={styles.card}>
                    <h2 className={styles.cardTitle}>Quotes ({caseData.quotes.length})</h2>
                    {caseData.quotes.length === 0 ? (
                        <p className={styles.emptyText}>No quotes yet. Our team is reviewing your case.</p>
                    ) : (
                        <div className={styles.quotesList}>
                            {caseData.quotes.map((quote) => (
                                <div key={quote.id} className={styles.quoteItem}>
                                    <div className={styles.quoteHeader}>
                                        <span className={styles.quoteAmount}>
                                            ${quote.amount?.toLocaleString() || 'N/A'}
                                        </span>
                                        <span className={styles.quoteDate}>
                                            {new Date(quote.createdAt).toLocaleDateString()}
                                        </span>
                                    </div>
                                    {quote.description && (
                                        <p className={styles.quoteDescription}>{quote.description}</p>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Documents */}
                {documents.length > 0 && (
                    <div className={styles.card}>
                        <h2 className={styles.cardTitle}>Documents ({documents.length})</h2>
                        <div className={styles.documentsList}>
                            {documents.map((doc: any, index: number) => (
                                <div key={index} className={styles.documentItem}>
                                    <span>📄 {doc.name || `Document ${index + 1}`}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Notes */}
                {caseData.notes.length > 0 && (
                    <div className={styles.card}>
                        <h2 className={styles.cardTitle}>Updates & Notes</h2>
                        <div className={styles.notesList}>
                            {caseData.notes.map((note) => (
                                <div key={note.id} className={styles.noteItem}>
                                    <div className={styles.noteHeader}>
                                        <span className={styles.noteDate}>
                                            {new Date(note.createdAt).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <p className={styles.noteContent}>{note.content}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}
