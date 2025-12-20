'use client';

import { useState, useEffect } from 'react';
import styles from './MedicalOpinionsSection.module.css';

interface MedicalOpinion {
    id: string;
    providedBy: string;
    credentials?: string;
    specialization?: string;
    clinicalAssessment: string;
    diagnosis?: string;
    treatmentRecommendation?: string;
    treatmentPlan?: string;
    risksAndBenefits?: string;
    alternatives?: string;
    urgency?: string;
    status: string;
    moderationStatus: string;
    isPrimary: boolean;
    isSecondOpinion: boolean;
    doctor?: {
        id: string;
        name: string;
        specialization: string;
    };
    hospital?: {
        id: string;
        name: string;
        city: string;
    };
    createdAt: string;
    approvedAt?: string;
    sharedWithPatientAt?: string;
}

interface MedicalOpinionsSectionProps {
    caseId: string;
}

export default function MedicalOpinionsSection({ caseId }: MedicalOpinionsSectionProps) {
    const [opinions, setOpinions] = useState<MedicalOpinion[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        providedBy: '',
        credentials: '',
        specialization: '',
        clinicalAssessment: '',
        diagnosis: '',
        treatmentRecommendation: '',
        urgency: 'MODERATE',
    });

    useEffect(() => {
        fetchOpinions();
    }, [caseId]);

    const fetchOpinions = async () => {
        try {
            setLoading(true);
            const res = await fetch(`/api/admin/cases/${caseId}/medical-opinions`);
            const data = await res.json();
            if (res.ok) {
                setOpinions(data.opinions || []);
            }
        } catch (error) {
            console.error('Error fetching medical opinions:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await fetch(`/api/admin/cases/${caseId}/medical-opinions`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (res.ok) {
                setShowForm(false);
                setFormData({
                    providedBy: '',
                    credentials: '',
                    specialization: '',
                    clinicalAssessment: '',
                    diagnosis: '',
                    treatmentRecommendation: '',
                    urgency: 'MODERATE',
                });
                fetchOpinions();
            }
        } catch (error) {
            console.error('Error creating medical opinion:', error);
        }
    };

    const handleApprove = async (opinionId: string) => {
        try {
            const res = await fetch(`/api/admin/cases/${caseId}/medical-opinions/${opinionId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ moderationStatus: 'APPROVED' }),
            });

            if (res.ok) {
                fetchOpinions();
            }
        } catch (error) {
            console.error('Error approving opinion:', error);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'SHARED_WITH_PATIENT':
                return '#10b981';
            case 'APPROVED':
                return '#3b82f6';
            case 'SUBMITTED':
                return '#f59e0b';
            default:
                return '#6b7280';
        }
    };

    if (loading) {
        return <div className={styles.loading}>Loading medical opinions...</div>;
    }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div>
                    <h4 className={styles.title}>Clinical Assessments</h4>
                    <p className={styles.subtitle}>
                        Medical opinions and treatment recommendations from doctors
                    </p>
                </div>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className={styles.addButton}
                >
                    {showForm ? 'Cancel' : '+ Add Medical Opinion'}
                </button>
            </div>

            {showForm && (
                <form onSubmit={handleSubmit} className={styles.form}>
                    <div className={styles.formGrid}>
                        <div className={styles.formGroup}>
                            <label>Doctor/Medical Professional Name *</label>
                            <input
                                type="text"
                                value={formData.providedBy}
                                onChange={(e) => setFormData({ ...formData, providedBy: e.target.value })}
                                required
                            />
                        </div>
                        <div className={styles.formGroup}>
                            <label>Credentials</label>
                            <input
                                type="text"
                                value={formData.credentials}
                                onChange={(e) => setFormData({ ...formData, credentials: e.target.value })}
                                placeholder="MD, MBBS, etc."
                            />
                        </div>
                        <div className={styles.formGroup}>
                            <label>Specialization</label>
                            <input
                                type="text"
                                value={formData.specialization}
                                onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                            />
                        </div>
                        <div className={styles.formGroup}>
                            <label>Urgency</label>
                            <select
                                value={formData.urgency}
                                onChange={(e) => setFormData({ ...formData, urgency: e.target.value })}
                            >
                                <option value="URGENT">Urgent</option>
                                <option value="MODERATE">Moderate</option>
                                <option value="ROUTINE">Routine</option>
                            </select>
                        </div>
                    </div>
                    <div className={styles.formGroup}>
                        <label>Diagnosis</label>
                        <input
                            type="text"
                            value={formData.diagnosis}
                            onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
                        />
                    </div>
                    <div className={styles.formGroup}>
                        <label>Clinical Assessment *</label>
                        <textarea
                            value={formData.clinicalAssessment}
                            onChange={(e) => setFormData({ ...formData, clinicalAssessment: e.target.value })}
                            rows={6}
                            required
                            placeholder="Detailed clinical assessment and medical opinion..."
                        />
                    </div>
                    <div className={styles.formGroup}>
                        <label>Treatment Recommendation</label>
                        <textarea
                            value={formData.treatmentRecommendation}
                            onChange={(e) => setFormData({ ...formData, treatmentRecommendation: e.target.value })}
                            rows={4}
                            placeholder="Recommended treatment approach..."
                        />
                    </div>
                    <button type="submit" className={styles.submitButton}>
                        Submit Medical Opinion
                    </button>
                </form>
            )}

            {opinions.length === 0 ? (
                <div className={styles.empty}>
                    <span className={styles.emptyIcon}>🩺</span>
                    <p>No medical opinions yet.</p>
                    <p className={styles.emptySubtext}>
                        Medical opinions provide clinical assessments and treatment recommendations. 
                        These are separate from commercial pricing quotes.
                    </p>
                </div>
            ) : (
                <div className={styles.opinionsList}>
                    {opinions.map((opinion) => (
                        <div key={opinion.id} className={styles.opinionCard}>
                            <div className={styles.opinionHeader}>
                                <div>
                                    <h5 className={styles.opinionTitle}>
                                        {opinion.isPrimary && <span className={styles.badge}>Primary</span>}
                                        {opinion.isSecondOpinion && <span className={styles.badge}>Second Opinion</span>}
                                        Medical Opinion by {opinion.providedBy}
                                    </h5>
                                    <div className={styles.opinionMeta}>
                                        {opinion.credentials && (
                                            <span>{opinion.credentials}</span>
                                        )}
                                        {opinion.specialization && (
                                            <span>• {opinion.specialization}</span>
                                        )}
                                        {opinion.hospital && (
                                            <span>• {opinion.hospital.name}</span>
                                        )}
                                    </div>
                                </div>
                                <div className={styles.statusBadge} style={{ backgroundColor: getStatusColor(opinion.status) + '20', color: getStatusColor(opinion.status) }}>
                                    {opinion.status.replace(/_/g, ' ')}
                                </div>
                            </div>

                            {opinion.diagnosis && (
                                <div className={styles.section}>
                                    <strong>Diagnosis:</strong> {opinion.diagnosis}
                                </div>
                            )}

                            <div className={styles.section}>
                                <strong>Clinical Assessment:</strong>
                                <p>{opinion.clinicalAssessment}</p>
                            </div>

                            {opinion.treatmentRecommendation && (
                                <div className={styles.section}>
                                    <strong>Treatment Recommendation:</strong>
                                    <p>{opinion.treatmentRecommendation}</p>
                                </div>
                            )}

                            {opinion.urgency && (
                                <div className={styles.urgency}>
                                    <strong>Urgency:</strong> {opinion.urgency}
                                </div>
                            )}

                            {opinion.moderationStatus === 'PENDING' && (
                                <div className={styles.actions}>
                                    <button
                                        onClick={() => handleApprove(opinion.id)}
                                        className={styles.approveButton}
                                    >
                                        Approve & Share with Patient
                                    </button>
                                </div>
                            )}

                            <div className={styles.footer}>
                                <span>Created: {new Date(opinion.createdAt).toLocaleDateString()}</span>
                                {opinion.sharedWithPatientAt && (
                                    <span>Shared with patient: {new Date(opinion.sharedWithPatientAt).toLocaleDateString()}</span>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

