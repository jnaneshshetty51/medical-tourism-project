'use client';

import { useState, useEffect } from 'react';
import styles from './DuplicateManager.module.css';

interface DuplicateCase {
    id: string;
    treatmentType?: string | null;
    destinationCity?: string | null;
    status: string;
    createdAt: string;
    similarityScore: number;
    similarityReasons: string[];
    patient?: {
        name?: string;
        email?: string;
    };
    quotes?: Array<{ id: string; totalAmount?: number; status: string }>;
    assignedTo?: {
        name?: string;
    };
}

interface DuplicateManagerProps {
    caseId: string;
    onMergeComplete?: () => void;
}

export default function DuplicateManager({ caseId, onMergeComplete }: DuplicateManagerProps) {
    const [duplicates, setDuplicates] = useState<DuplicateCase[]>([]);
    const [loading, setLoading] = useState(true);
    const [merging, setMerging] = useState(false);
    const [selectedDuplicates, setSelectedDuplicates] = useState<Set<string>>(new Set());
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    useEffect(() => {
        fetchDuplicates();
    }, [caseId]);

    const fetchDuplicates = async () => {
        try {
            setLoading(true);
            const res = await fetch(`/api/admin/cases/duplicates?caseId=${caseId}`);
            const data = await res.json();
            if (res.ok) {
                setDuplicates(data.duplicates || []);
            } else {
                setError(data.error || 'Failed to fetch duplicates');
            }
        } catch (error) {
            console.error('Error fetching duplicates:', error);
            setError('Failed to fetch duplicates');
        } finally {
            setLoading(false);
        }
    };

    const handleToggleDuplicate = (duplicateId: string) => {
        const newSelected = new Set(selectedDuplicates);
        if (newSelected.has(duplicateId)) {
            newSelected.delete(duplicateId);
        } else {
            newSelected.add(duplicateId);
        }
        setSelectedDuplicates(newSelected);
    };

    const handleMerge = async () => {
        if (selectedDuplicates.size === 0) {
            setError('Please select at least one duplicate case to merge');
            return;
        }

        if (!confirm(`Are you sure you want to merge ${selectedDuplicates.size} duplicate case(s) into this case? This action cannot be undone.`)) {
            return;
        }

        try {
            setMerging(true);
            setError(null);
            setSuccess(null);

            const res = await fetch('/api/admin/cases/merge', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    originalCaseId: caseId,
                    duplicateCaseIds: Array.from(selectedDuplicates),
                    mergeStrategy: 'keep_original',
                }),
            });

            const data = await res.json();

            if (res.ok) {
                setSuccess(data.message || 'Successfully merged duplicate cases');
                setSelectedDuplicates(new Set());
                fetchDuplicates();
                if (onMergeComplete) {
                    onMergeComplete();
                }
            } else {
                setError(data.error || 'Failed to merge cases');
            }
        } catch (error) {
            console.error('Error merging cases:', error);
            setError('Failed to merge cases');
        } finally {
            setMerging(false);
        }
    };

    if (loading) {
        return (
            <div className={styles.container}>
                <div className={styles.loading}>Loading duplicate cases...</div>
            </div>
        );
    }

    if (duplicates.length === 0) {
        return (
            <div className={styles.container}>
                <div className={styles.empty}>
                    <span className={styles.emptyIcon}>✅</span>
                    <p>No duplicate cases found for this case.</p>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div>
                    <h3 className={styles.title}>
                        <span className={styles.icon}>🔄</span>
                        Potential Duplicate Cases
                    </h3>
                    <p className={styles.subtitle}>
                        Found {duplicates.length} similar case(s) from the same patient
                    </p>
                </div>
                {selectedDuplicates.size > 0 && (
                    <button
                        onClick={handleMerge}
                        disabled={merging}
                        className={styles.mergeButton}
                    >
                        {merging ? 'Merging...' : `Merge ${selectedDuplicates.size} Selected`}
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

            <div className={styles.duplicatesList}>
                {duplicates.map((duplicate) => (
                    <div
                        key={duplicate.id}
                        className={`${styles.duplicateCard} ${selectedDuplicates.has(duplicate.id) ? styles.selected : ''}`}
                    >
                        <div className={styles.duplicateHeader}>
                            <label className={styles.checkbox}>
                                <input
                                    type="checkbox"
                                    checked={selectedDuplicates.has(duplicate.id)}
                                    onChange={() => handleToggleDuplicate(duplicate.id)}
                                />
                                <span>Select for merge</span>
                            </label>
                            <div className={styles.similarityScore}>
                                <span className={styles.scoreLabel}>Similarity:</span>
                                <span className={styles.scoreValue}>{duplicate.similarityScore}%</span>
                            </div>
                        </div>

                        <div className={styles.duplicateContent}>
                            <div className={styles.caseInfo}>
                                <div className={styles.caseId}>
                                    <strong>Case ID:</strong> #{duplicate.id.slice(0, 8)}
                                </div>
                                <div className={styles.caseDetails}>
                                    <div>
                                        <strong>Treatment:</strong> {duplicate.treatmentType || 'N/A'}
                                    </div>
                                    <div>
                                        <strong>Destination:</strong> {duplicate.destinationCity || 'N/A'}
                                    </div>
                                    <div>
                                        <strong>Status:</strong> {duplicate.status}
                                    </div>
                                    <div>
                                        <strong>Created:</strong>{' '}
                                        {new Date(duplicate.createdAt).toLocaleDateString()}
                                    </div>
                                    {duplicate.assignedTo && (
                                        <div>
                                            <strong>Assigned to:</strong> {duplicate.assignedTo.name}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className={styles.similarityReasons}>
                                <strong>Similarity reasons:</strong>
                                <ul>
                                    {duplicate.similarityReasons.map((reason, idx) => (
                                        <li key={idx}>{reason}</li>
                                    ))}
                                </ul>
                            </div>

                            {duplicate.quotes && duplicate.quotes.length > 0 && (
                                <div className={styles.quotesInfo}>
                                    <strong>Quotes:</strong> {duplicate.quotes.length} quote(s)
                                </div>
                            )}

                            <div className={styles.actions}>
                                <a
                                    href={`/admin/cases/${duplicate.id}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={styles.viewButton}
                                >
                                    View Case →
                                </a>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

