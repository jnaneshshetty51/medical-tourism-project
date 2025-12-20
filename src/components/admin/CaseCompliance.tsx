'use client';

import { useState, useEffect } from 'react';
import styles from './CaseCompliance.module.css';

interface ComplianceData {
    id: string;
    status: string;
    complianceScore: number;
    documentsRequired: string[];
    documentsSubmitted: string[];
    documentsMissing: string[];
    consentsRequired: string[];
    consentsSigned: string[];
    consentsMissing: string[];
    disclaimersAcknowledged: string[];
    notes?: string;
    complianceRule: {
        countryCode: string;
        countryName: string;
        requiredDocuments: string;
        consentForms?: string;
        legalDisclaimers?: string;
    };
}

interface CaseComplianceProps {
    caseId: string;
    destinationCountry?: string | null;
    treatmentType?: string | null;
}

export default function CaseCompliance({ caseId, destinationCountry, treatmentType }: CaseComplianceProps) {
    const [compliance, setCompliance] = useState<ComplianceData[]>([]);
    const [loading, setLoading] = useState(true);
    const [applying, setApplying] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    useEffect(() => {
        fetchCompliance();
    }, [caseId]);

    const fetchCompliance = async () => {
        try {
            setLoading(true);
            const res = await fetch(`/api/admin/cases/${caseId}/compliance`);
            const data = await res.json();
            if (res.ok) {
                setCompliance(data.compliance || []);
            } else {
                setError(data.error || 'Failed to fetch compliance status');
            }
        } catch (error) {
            console.error('Error fetching compliance:', error);
            setError('Failed to fetch compliance status');
        } finally {
            setLoading(false);
        }
    };

    const handleApplyRules = async () => {
        if (!destinationCountry) {
            setError('Destination country is required to apply compliance rules');
            return;
        }

        setApplying(true);
        setError(null);
        setSuccess(null);

        try {
            const res = await fetch(`/api/admin/cases/${caseId}/compliance`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    countryCode: destinationCountry,
                    treatmentType: treatmentType,
                }),
            });

            const data = await res.json();

            if (res.ok) {
                setSuccess(data.message || 'Compliance rules applied successfully');
                fetchCompliance();
            } else {
                setError(data.error || 'Failed to apply compliance rules');
            }
        } catch (error) {
            console.error('Error applying compliance rules:', error);
            setError('Failed to apply compliance rules');
        } finally {
            setApplying(false);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'COMPLIANT':
                return '#10b981';
            case 'NON_COMPLIANT':
                return '#ef4444';
            case 'IN_PROGRESS':
                return '#f59e0b';
            default:
                return '#6b7280';
        }
    };

    const getStatusLabel = (status: string) => {
        return status.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
    };

    if (loading) {
        return (
            <div className={styles.container}>
                <div className={styles.loading}>Loading compliance status...</div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div>
                    <h3 className={styles.title}>
                        <span className={styles.icon}>⚖️</span>
                        Compliance Requirements
                    </h3>
                    <p className={styles.subtitle}>
                        Country-specific compliance rules and requirements
                    </p>
                </div>
                {compliance.length === 0 && destinationCountry && (
                    <button
                        onClick={handleApplyRules}
                        disabled={applying}
                        className={styles.applyButton}
                    >
                        {applying ? 'Applying...' : 'Apply Compliance Rules'}
                    </button>
                )}
            </div>

            {error && (
                <div className={styles.alertError}>
                    <span>⚠️</span>
                    {error}
                </div>
            )}

            {success && (
                <div className={styles.alertSuccess}>
                    <span>✅</span>
                    {success}
                </div>
            )}

            {compliance.length === 0 ? (
                <div className={styles.empty}>
                    <span className={styles.emptyIcon}>📋</span>
                    <p>No compliance rules applied yet.</p>
                    {!destinationCountry && (
                        <p className={styles.emptySubtext}>
                            Set a destination country to apply compliance rules automatically.
                        </p>
                    )}
                </div>
            ) : (
                <div className={styles.complianceList}>
                    {compliance.map((comp) => {
                        const requiredDocs = JSON.parse(comp.complianceRule.requiredDocuments || '[]');
                        const consentForms = comp.complianceRule.consentForms
                            ? JSON.parse(comp.complianceRule.consentForms)
                            : [];
                        const disclaimers = comp.complianceRule.legalDisclaimers
                            ? JSON.parse(comp.complianceRule.legalDisclaimers)
                            : [];

                        return (
                            <div key={comp.id} className={styles.complianceCard}>
                                <div className={styles.complianceHeader}>
                                    <div>
                                        <h4 className={styles.countryName}>
                                            {comp.complianceRule.countryName} ({comp.complianceRule.countryCode})
                                        </h4>
                                        <div className={styles.statusRow}>
                                            <span
                                                className={styles.statusBadge}
                                                style={{ backgroundColor: getStatusColor(comp.status) + '20', color: getStatusColor(comp.status) }}
                                            >
                                                {getStatusLabel(comp.status)}
                                            </span>
                                            <span className={styles.score}>
                                                Compliance Score: <strong>{comp.complianceScore}%</strong>
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Required Documents */}
                                <div className={styles.section}>
                                    <h5 className={styles.sectionTitle}>
                                        📄 Required Documents ({comp.documentsRequired.length})
                                    </h5>
                                    <div className={styles.requirementsList}>
                                        {requiredDocs.map((doc: any, idx: number) => {
                                            const isSubmitted = comp.documentsSubmitted.includes(doc.type);
                                            return (
                                                <div
                                                    key={idx}
                                                    className={`${styles.requirementItem} ${isSubmitted ? styles.completed : styles.pending}`}
                                                >
                                                    <span className={styles.checkIcon}>
                                                        {isSubmitted ? '✅' : '⏳'}
                                                    </span>
                                                    <div className={styles.requirementContent}>
                                                        <strong>{doc.type}</strong>
                                                        <p>{doc.description}</p>
                                                        {doc.mandatory && (
                                                            <span className={styles.mandatoryBadge}>Mandatory</span>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Consent Forms */}
                                {consentForms.length > 0 && (
                                    <div className={styles.section}>
                                        <h5 className={styles.sectionTitle}>
                                            ✍️ Consent Forms ({consentForms.length})
                                        </h5>
                                        <div className={styles.requirementsList}>
                                            {consentForms.map((consent: any, idx: number) => {
                                                const isSigned = comp.consentsSigned.includes(consent.name);
                                                return (
                                                    <div
                                                        key={idx}
                                                        className={`${styles.requirementItem} ${isSigned ? styles.completed : styles.pending}`}
                                                    >
                                                        <span className={styles.checkIcon}>
                                                            {isSigned ? '✅' : '⏳'}
                                                        </span>
                                                        <div className={styles.requirementContent}>
                                                            <strong>{consent.name}</strong>
                                                            {consent.mandatory && (
                                                                <span className={styles.mandatoryBadge}>Mandatory</span>
                                                            )}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}

                                {/* Legal Disclaimers */}
                                {disclaimers.length > 0 && (
                                    <div className={styles.section}>
                                        <h5 className={styles.sectionTitle}>
                                            ⚖️ Legal Disclaimers ({disclaimers.length})
                                        </h5>
                                        <div className={styles.requirementsList}>
                                            {disclaimers.map((disclaimer: any, idx: number) => {
                                                const isAcknowledged = comp.disclaimersAcknowledged?.includes(disclaimer.title);
                                                return (
                                                    <div
                                                        key={idx}
                                                        className={`${styles.requirementItem} ${isAcknowledged ? styles.completed : styles.pending}`}
                                                    >
                                                        <span className={styles.checkIcon}>
                                                            {isAcknowledged ? '✅' : '⏳'}
                                                        </span>
                                                        <div className={styles.requirementContent}>
                                                            <strong>{disclaimer.title}</strong>
                                                            <p>{disclaimer.content.substring(0, 200)}...</p>
                                                            {disclaimer.mustAcknowledge && (
                                                                <span className={styles.mandatoryBadge}>Must Acknowledge</span>
                                                            )}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}

                                {comp.notes && (
                                    <div className={styles.notes}>
                                        <strong>Admin Notes:</strong>
                                        <p>{comp.notes}</p>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

