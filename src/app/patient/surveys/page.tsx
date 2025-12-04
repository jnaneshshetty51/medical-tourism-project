'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { patientNavLinks } from '@/lib/patientNav';
import styles from './surveys.module.css';

interface Question {
    id: string;
    question: string;
    type: string;
    options?: string[];
    required?: boolean;
}

interface Survey {
    id: string;
    surveyType: string;
    sentAt: string | null;
    respondedAt: string | null;
    questions: Question[];
    template: {
        name: string;
        description: string | null;
        hasNPS: boolean;
    };
    case: {
        id: string;
        treatmentType: string | null;
    } | null;
    hospital: {
        name: string;
    };
    responses: any[];
}

export default function PatientSurveysPage() {
    const router = useRouter();
    const { data: session, status } = useSession();
    const [surveys, setSurveys] = useState<Survey[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');
    const [selectedSurvey, setSelectedSurvey] = useState<Survey | null>(null);
    const [responses, setResponses] = useState<Record<string, any>>({});
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login');
            return;
        }

        if (status === 'authenticated') {
            fetchSurveys();
        }
    }, [status, router, filter]);

    const fetchSurveys = async () => {
        try {
            setLoading(true);
            const params = filter !== 'all' ? `?status=${filter}` : '';
            const res = await fetch(`/api/patient/surveys${params}`);
            if (res.ok) {
                const data = await res.json();
                setSurveys(data.surveys || []);
            }
        } catch (error) {
            console.error('Error fetching surveys:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleStartSurvey = async (surveyId: string) => {
        try {
            const res = await fetch(`/api/patient/surveys/${surveyId}`);
            if (res.ok) {
                const data = await res.json();
                setSelectedSurvey(data.survey);
                setResponses({});
            }
        } catch (error) {
            console.error('Error fetching survey:', error);
        }
    };

    const handleResponseChange = (questionId: string, value: any) => {
        setResponses(prev => ({
            ...prev,
            [questionId]: value,
        }));
    };

    const handleSubmit = async () => {
        if (!selectedSurvey) return;

        // Validate required questions
        const requiredQuestions = selectedSurvey.questions.filter(q => q.required);
        for (const question of requiredQuestions) {
            if (!responses[question.id]) {
                alert(`Please answer: ${question.question}`);
                return;
            }
        }

        try {
            setSubmitting(true);
            const responseArray = Object.entries(responses).map(([questionId, answer]) => ({
                questionId,
                answer,
            }));

            const res = await fetch('/api/patient/surveys', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    surveyId: selectedSurvey.id,
                    responses: responseArray,
                }),
            });

            if (res.ok) {
                alert('Survey submitted successfully! Thank you for your feedback.');
                setSelectedSurvey(null);
                setResponses({});
                fetchSurveys();
            } else {
                const data = await res.json();
                alert(data.error || 'Failed to submit survey');
            }
        } catch (error) {
            console.error('Error submitting survey:', error);
            alert('Failed to submit survey. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    const renderQuestion = (question: Question) => {
        const value = responses[question.id];

        switch (question.type) {
            case 'TEXT':
                return (
                    <textarea
                        value={value || ''}
                        onChange={(e) => handleResponseChange(question.id, e.target.value)}
                        className={styles.textInput}
                        placeholder="Your answer..."
                        required={question.required}
                    />
                );

            case 'RATING':
                return (
                    <div className={styles.ratingInput}>
                        {[1, 2, 3, 4, 5].map((rating) => (
                            <button
                                key={rating}
                                type="button"
                                onClick={() => handleResponseChange(question.id, rating)}
                                className={`${styles.ratingButton} ${value === rating ? styles.active : ''}`}
                            >
                                {rating} ⭐
                            </button>
                        ))}
                    </div>
                );

            case 'NPS':
                return (
                    <div className={styles.npsInput}>
                        <div className={styles.npsLabels}>
                            <span>Not Likely</span>
                            <span>Very Likely</span>
                        </div>
                        <div className={styles.npsScale}>
                            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((score) => (
                                <button
                                    key={score}
                                    type="button"
                                    onClick={() => handleResponseChange(question.id, score)}
                                    className={`${styles.npsButton} ${value === score ? styles.active : ''}`}
                                >
                                    {score}
                                </button>
                            ))}
                        </div>
                    </div>
                );

            case 'MULTIPLE_CHOICE':
                return (
                    <div className={styles.optionsInput}>
                        {question.options?.map((option) => (
                            <label key={option} className={styles.optionLabel}>
                                <input
                                    type="radio"
                                    name={question.id}
                                    value={option}
                                    checked={value === option}
                                    onChange={(e) => handleResponseChange(question.id, e.target.value)}
                                    required={question.required}
                                />
                                {option}
                            </label>
                        ))}
                    </div>
                );

            default:
                return (
                    <input
                        type="text"
                        value={value || ''}
                        onChange={(e) => handleResponseChange(question.id, e.target.value)}
                        className={styles.textInput}
                        required={question.required}
                    />
                );
        }
    };

    if (status === 'loading' || loading) {
        return (
            <DashboardLayout navLinks={patientNavLinks} title="Patient Portal">
                <div>Loading surveys...</div>
            </DashboardLayout>
        );
    }

    if (selectedSurvey) {
        return (
            <DashboardLayout navLinks={patientNavLinks} title="Patient Portal">
                <div className={styles.surveyContainer}>
                    <div className={styles.surveyHeader}>
                        <button
                            onClick={() => setSelectedSurvey(null)}
                            className={styles.backButton}
                        >
                            ← Back to Surveys
                        </button>
                        <h1 className={styles.surveyTitle}>{selectedSurvey.template.name}</h1>
                        <p className={styles.surveyDescription}>
                            {selectedSurvey.template.description || 'Please share your feedback'}
                        </p>
                    </div>

                    <div className={styles.questionsContainer}>
                        {selectedSurvey.questions.map((question) => (
                            <div key={question.id} className={styles.questionCard}>
                                <label className={styles.questionLabel}>
                                    {question.question}
                                    {question.required && <span className={styles.required}>*</span>}
                                </label>
                                {renderQuestion(question)}
                            </div>
                        ))}
                    </div>

                    <div className={styles.surveyActions}>
                        <button
                            onClick={handleSubmit}
                            disabled={submitting}
                            className={styles.submitButton}
                        >
                            {submitting ? 'Submitting...' : 'Submit Survey'}
                        </button>
                    </div>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout navLinks={patientNavLinks} title="Patient Portal">
            <div className={styles.pageHeader}>
                <div>
                    <h1 className={styles.pageTitle}>Patient Surveys</h1>
                    <p className={styles.pageDescription}>
                        Share your feedback and help us improve our services.
                    </p>
                </div>
            </div>

            {/* Filters */}
            <div className={styles.filters}>
                <button
                    className={`${styles.filterButton} ${filter === 'all' ? styles.active : ''}`}
                    onClick={() => setFilter('all')}
                >
                    All ({surveys.length})
                </button>
                <button
                    className={`${styles.filterButton} ${filter === 'pending' ? styles.active : ''}`}
                    onClick={() => setFilter('pending')}
                >
                    Pending ({surveys.filter(s => !s.respondedAt).length})
                </button>
                <button
                    className={`${styles.filterButton} ${filter === 'completed' ? styles.active : ''}`}
                    onClick={() => setFilter('completed')}
                >
                    Completed ({surveys.filter(s => s.respondedAt).length})
                </button>
            </div>

            {/* Surveys List */}
            {surveys.length === 0 ? (
                <div className={styles.emptyState}>
                    <div className={styles.emptyIcon}>📋</div>
                    <h3>No surveys available</h3>
                    <p>You don't have any surveys at the moment. Check back later!</p>
                </div>
            ) : (
                <div className={styles.surveysList}>
                    {surveys.map((survey) => (
                        <div key={survey.id} className={styles.surveyCard}>
                            <div className={styles.surveyCardHeader}>
                                <h3 className={styles.surveyCardTitle}>
                                    {survey.template.name}
                                </h3>
                                <span
                                    className={`${styles.statusBadge} ${
                                        survey.respondedAt ? styles.completed : styles.pending
                                    }`}
                                >
                                    {survey.respondedAt ? 'Completed' : 'Pending'}
                                </span>
                            </div>
                            <p className={styles.surveyCardDescription}>
                                {survey.template.description || 'Share your feedback'}
                            </p>
                            <div className={styles.surveyCardMeta}>
                                <span>Hospital: {survey.hospital.name}</span>
                                {survey.case && (
                                    <span>Case: {survey.case.treatmentType || 'N/A'}</span>
                                )}
                                {survey.sentAt && (
                                    <span>
                                        Sent: {new Date(survey.sentAt).toLocaleDateString()}
                                    </span>
                                )}
                            </div>
                            {!survey.respondedAt && (
                                <button
                                    onClick={() => handleStartSurvey(survey.id)}
                                    className={styles.startButton}
                                >
                                    Start Survey
                                </button>
                            )}
                            {survey.respondedAt && (
                                <div className={styles.completedInfo}>
                                    Completed on {new Date(survey.respondedAt).toLocaleDateString()}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </DashboardLayout>
    );
}

