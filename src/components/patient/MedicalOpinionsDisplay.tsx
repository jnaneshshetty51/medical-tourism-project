'use client';

import { useState } from 'react';
import { Stethoscope, ChevronDown, ChevronUp, User, Building2, Calendar, AlertCircle, CheckCircle2, FileText } from 'lucide-react';
import styles from './MedicalOpinionsDisplay.module.css';

interface Doctor {
    id: string;
    name: string;
    specialization: string;
    credentials?: string | null;
}

interface Hospital {
    id: string;
    name: string;
    city?: string | null;
}

interface MedicalOpinion {
    id: string;
    title: string;
    clinicalAssessment: string | null;
    diagnosis: string | null;
    treatmentRecommendation: string | null;
    risksBenefits: string | null;
    alternativeTreatments: string | null;
    estimatedTimeline: string | null;
    urgency: string | null;
    status: string;
    isPrimaryOpinion: boolean;
    doctor: Doctor | null;
    hospital: Hospital | null;
    createdAt: string;
}

interface MedicalOpinionsDisplayProps {
    opinions: MedicalOpinion[];
}

export default function MedicalOpinionsDisplay({ opinions }: MedicalOpinionsDisplayProps) {
    const [expandedIds, setExpandedIds] = useState<Set<string>>(
        new Set(opinions.map(o => o.id))
    );

    const toggleExpand = (id: string) => {
        const newSet = new Set(expandedIds);
        if (newSet.has(id)) {
            newSet.delete(id);
        } else {
            newSet.add(id);
        }
        setExpandedIds(newSet);
    };

    if (!opinions || opinions.length === 0) {
        return null;
    }

    const getUrgencyColor = (urgency: string | null) => {
        if (!urgency) return 'var(--urgency-default)';
        switch (urgency.toUpperCase()) {
            case 'HIGH':
            case 'URGENT':
                return 'var(--urgency-high)';
            case 'MEDIUM':
                return 'var(--urgency-medium)';
            case 'LOW':
                return 'var(--urgency-low)';
            default:
                return 'var(--urgency-default)';
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div className={styles.headerIcon}>
                    <Stethoscope size={24} />
                </div>
                <div className={styles.headerContent}>
                    <h2 className={styles.title}>Medical Opinions & Clinical Assessments</h2>
                    <p className={styles.subtitle}>
                        <strong>Clinical Advice:</strong> These are medical assessments and treatment recommendations from qualified doctors.
                        This is separate from commercial pricing quotes shown below.
                    </p>
                </div>
            </div>

            <div className={styles.opinionsList}>
                {opinions.map((opinion) => {
                    const isExpanded = expandedIds.has(opinion.id);
                    const providerName = opinion.doctor 
                        ? `Dr. ${opinion.doctor.name}`
                        : opinion.hospital?.name || 'Medical Professional';

                    return (
                        <div key={opinion.id} className={styles.opinionCard}>
                            {/* Card Header - Always Visible */}
                            <div 
                                className={styles.cardHeader}
                                onClick={() => toggleExpand(opinion.id)}
                            >
                                <div className={styles.headerLeft}>
                                    <div className={styles.providerInfo}>
                                        <div className={styles.providerIcon}>
                                            {opinion.doctor ? (
                                                <User size={20} />
                                            ) : (
                                                <Building2 size={20} />
                                            )}
                                        </div>
                                        <div className={styles.providerDetails}>
                                            <div className={styles.providerName}>
                                                {providerName}
                                                {opinion.isPrimaryOpinion && (
                                                    <span className={styles.primaryBadge}>Primary</span>
                                                )}
                                            </div>
                                            <div className={styles.providerMeta}>
                                                {opinion.doctor && (
                                                    <>
                                                        {opinion.doctor.specialization && (
                                                            <span className={styles.specialization}>
                                                                {opinion.doctor.specialization}
                                                            </span>
                                                        )}
                                                        {opinion.doctor.credentials && (
                                                            <span className={styles.credentials}>
                                                                {opinion.doctor.credentials}
                                                            </span>
                                                        )}
                                                    </>
                                                )}
                                                {opinion.hospital && (
                                                    <span className={styles.hospital}>
                                                        {opinion.hospital.name}
                                                        {opinion.hospital.city && `, ${opinion.hospital.city}`}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className={styles.headerRight}>
                                    <div className={styles.metaInfo}>
                                        <div className={styles.date}>
                                            <Calendar size={14} />
                                            {formatDate(opinion.createdAt)}
                                        </div>
                                        {opinion.urgency && (
                                            <div 
                                                className={styles.urgencyBadge}
                                                style={{ 
                                                    backgroundColor: getUrgencyColor(opinion.urgency) + '20',
                                                    color: getUrgencyColor(opinion.urgency),
                                                    borderColor: getUrgencyColor(opinion.urgency) + '40'
                                                }}
                                            >
                                                <AlertCircle size={12} />
                                                {opinion.urgency}
                                            </div>
                                        )}
                                    </div>
                                    <button className={styles.expandButton}>
                                        {isExpanded ? (
                                            <ChevronUp size={20} />
                                        ) : (
                                            <ChevronDown size={20} />
                                        )}
                                    </button>
                                </div>
                            </div>

                            {/* Card Content - Expandable */}
                            {isExpanded && (
                                <div className={styles.cardContent}>
                                    {opinion.title && (
                                        <div className={styles.section}>
                                            <h3 className={styles.sectionTitle}>
                                                <FileText size={16} />
                                                Opinion Title
                                            </h3>
                                            <p className={styles.sectionContent}>{opinion.title}</p>
                                        </div>
                                    )}

                                    {opinion.diagnosis && (
                                        <div className={styles.section}>
                                            <h3 className={styles.sectionTitle}>
                                                <CheckCircle2 size={16} />
                                                Diagnosis
                                            </h3>
                                            <p className={styles.sectionContent}>{opinion.diagnosis}</p>
                                        </div>
                                    )}

                                    {opinion.clinicalAssessment && (
                                        <div className={styles.section}>
                                            <h3 className={styles.sectionTitle}>
                                                <Stethoscope size={16} />
                                                Clinical Assessment
                                            </h3>
                                            <div className={styles.sectionContent}>
                                                {opinion.clinicalAssessment.split('\n').map((paragraph, idx) => (
                                                    paragraph.trim() && (
                                                        <p key={idx} className={styles.paragraph}>
                                                            {paragraph.trim()}
                                                        </p>
                                                    )
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {opinion.treatmentRecommendation && (
                                        <div className={styles.section}>
                                            <h3 className={styles.sectionTitle}>
                                                <CheckCircle2 size={16} />
                                                Treatment Recommendation
                                            </h3>
                                            <div className={styles.sectionContent}>
                                                {opinion.treatmentRecommendation.split('\n').map((paragraph, idx) => (
                                                    paragraph.trim() && (
                                                        <p key={idx} className={styles.paragraph}>
                                                            {paragraph.trim()}
                                                        </p>
                                                    )
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {opinion.risksBenefits && (
                                        <div className={styles.section}>
                                            <h3 className={styles.sectionTitle}>
                                                <AlertCircle size={16} />
                                                Risks & Benefits
                                            </h3>
                                            <div className={styles.sectionContent}>
                                                {opinion.risksBenefits.split('\n').map((paragraph, idx) => (
                                                    paragraph.trim() && (
                                                        <p key={idx} className={styles.paragraph}>
                                                            {paragraph.trim()}
                                                        </p>
                                                    )
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {opinion.alternativeTreatments && (
                                        <div className={styles.section}>
                                            <h3 className={styles.sectionTitle}>
                                                <FileText size={16} />
                                                Alternative Treatments
                                            </h3>
                                            <div className={styles.sectionContent}>
                                                {opinion.alternativeTreatments.split('\n').map((paragraph, idx) => (
                                                    paragraph.trim() && (
                                                        <p key={idx} className={styles.paragraph}>
                                                            {paragraph.trim()}
                                                        </p>
                                                    )
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {opinion.estimatedTimeline && (
                                        <div className={styles.section}>
                                            <h3 className={styles.sectionTitle}>
                                                <Calendar size={16} />
                                                Estimated Timeline
                                            </h3>
                                            <div className={styles.sectionContent}>
                                                {(() => {
                                                    try {
                                                        const timeline = JSON.parse(opinion.estimatedTimeline);
                                                        if (typeof timeline === 'object' && timeline !== null) {
                                                            return (
                                                                <div className={styles.timelineGrid}>
                                                                    {Object.entries(timeline).map(([key, value]) => (
                                                                        <div key={key} className={styles.timelineItem}>
                                                                            <strong>{key}:</strong> {String(value)}
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            );
                                                        }
                                                        return <p>{opinion.estimatedTimeline}</p>;
                                                    } catch {
                                                        return <p>{opinion.estimatedTimeline}</p>;
                                                    }
                                                })()}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

