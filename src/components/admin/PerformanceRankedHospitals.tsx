'use client';

import { useState, useEffect } from 'react';
import styles from './PerformanceRankedHospitals.module.css';

interface RankedHospital {
    hospital: {
        id: string;
        name: string;
        city: string;
        isPartner: boolean;
    };
    performanceScore: number;
    rank: number;
    reasons: string[];
}

interface PerformanceRankedHospitalsProps {
    caseId: string;
    onSelectHospital: (hospitalId: string) => void;
}

export default function PerformanceRankedHospitals({ caseId, onSelectHospital }: PerformanceRankedHospitalsProps) {
    const [rankedHospitals, setRankedHospitals] = useState<RankedHospital[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchRankedHospitals();
    }, [caseId]);

    const fetchRankedHospitals = async () => {
        try {
            setLoading(true);
            const res = await fetch(`/api/admin/cases/${caseId}/hospitals/ranked`);
            const data = await res.json();
            if (res.ok) {
                setRankedHospitals(data.hospitals || []);
            }
        } catch (error) {
            console.error('Error fetching ranked hospitals:', error);
        } finally {
            setLoading(false);
        }
    };

    const getScoreColor = (score: number) => {
        if (score >= 85) return '#10b981'; // Green
        if (score >= 70) return '#3b82f6'; // Blue
        if (score >= 50) return '#f59e0b'; // Yellow
        return '#ef4444'; // Red
    };

    const getTierBadge = (score: number) => {
        if (score >= 85) return { label: 'PREMIUM', color: '#10b981' };
        if (score >= 70) return { label: 'STANDARD', color: '#3b82f6' };
        if (score >= 50) return { label: 'BASIC', color: '#f59e0b' };
        return { label: 'UNDER REVIEW', color: '#ef4444' };
    };

    if (loading) {
        return <div className={styles.loading}>Loading performance-ranked hospitals...</div>;
    }

    if (rankedHospitals.length === 0) {
        return (
            <div className={styles.empty}>
                <p>No hospitals found matching case criteria.</p>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h4 className={styles.title}>Performance-Ranked Hospitals</h4>
                <p className={styles.subtitle}>
                    Hospitals ranked by performance metrics (response time, acceptance rate, patient feedback, quote quality)
                </p>
            </div>

            <div className={styles.hospitalsList}>
                {rankedHospitals.map((item) => {
                    const tier = getTierBadge(item.performanceScore);
                    return (
                        <div key={item.hospital.id} className={styles.hospitalCard}>
                            <div className={styles.rankBadge}>#{item.rank}</div>
                            <div className={styles.hospitalInfo}>
                                <div className={styles.hospitalHeader}>
                                    <h5 className={styles.hospitalName}>{item.hospital.name}</h5>
                                    <div className={styles.tierBadge} style={{ backgroundColor: tier.color + '20', color: tier.color }}>
                                        {tier.label}
                                    </div>
                                </div>
                                <p className={styles.hospitalLocation}>{item.hospital.city}</p>
                                <div className={styles.performanceScore}>
                                    <span className={styles.scoreLabel}>Performance Score:</span>
                                    <span className={styles.scoreValue} style={{ color: getScoreColor(item.performanceScore) }}>
                                        {item.performanceScore.toFixed(1)}/100
                                    </span>
                                </div>
                                {item.reasons.length > 0 && (
                                    <div className={styles.reasons}>
                                        {item.reasons.map((reason, idx) => (
                                            <span key={idx} className={styles.reasonTag}>
                                                ✓ {reason}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>
                            <button
                                onClick={() => onSelectHospital(item.hospital.id)}
                                className={styles.selectButton}
                            >
                                Select
                            </button>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

