'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import StatusBadge from '@/components/dashboard/StatusBadge';
import { getCaseUnifiedStatus } from '@/lib/case-status';
import { CaseTimeline } from '@/components/dashboard/CaseTimeline';
import { UnifiedTimeline } from '@/components/dashboard/UnifiedTimeline';
import QuoteComparison from '@/components/patient/QuoteComparison';
import QuoteActions from '@/components/patient/QuoteActions';
import QuoteBreakdown from '@/components/patient/QuoteBreakdown';
import CaseComments from '@/components/patient/CaseComments';
import DocumentUploadModal from '@/components/patient/DocumentUploadModal';
import { TreatmentTimeline } from '@/components/patient/care/TreatmentTimeline';
import { PreTreatmentChecklist } from '@/components/patient/care/PreTreatmentChecklist';
import { HospitalAdmissionGuide } from '@/components/patient/care/HospitalAdmissionGuide';
import { PostTreatmentCare } from '@/components/patient/care/PostTreatmentCare';
import { FollowUpSchedule } from '@/components/patient/care/FollowUpSchedule';
import { MedicationTracker } from '@/components/patient/care/MedicationTracker';
import { RecoveryProgress } from '@/components/patient/care/RecoveryProgress';
import { DischargeSummary } from '@/components/patient/care/DischargeSummary';
import { TestResults } from '@/components/patient/care/TestResults';
import { CarePlanData, FollowUpItem, buildDefaultCarePlan } from '@/lib/carePlan';
import WhatsAppChatWidget from '@/components/patient/WhatsAppChatWidget';
import { ExternalLink, Calendar, FileText } from 'lucide-react';
import styles from './caseDetail.module.css';

interface Quote {
    id: string;
    procedureName: string;
    costMin: number;
    costMax: number;
    currency: string;
    hospitalStayDays?: number | null;
    totalStayDays?: number | null;
    roomType?: string | null;
    inclusions?: string | null;
    exclusions?: string | null;
    notes?: string | null;
    costBreakdown?: string | null;
    validUntil?: string | null;
    termsAndConditions?: string | null;
    isPreferred?: boolean;
    isAlternative?: boolean;
    hospital?: {
        id: string;
        slug: string;
        name: string;
        city?: string | null;
    } | null;
    isRecommended?: boolean;
    status?: string;
    createdAt: string;
}

interface HistoryEvent {
    id: string;
    action: string;
    details: string | null;
    performedBy: string | null;
    createdAt: string;
}

interface Comment {
    id: string;
    content: string;
    authorId: string;
    createdAt: string;
}

interface CaseDocument {
    id: string;
    name: string;
    url: string;
    type: string;
    category?: string | null;
    size?: number | null;
    createdAt: string;
}

interface CaseData {
    id: string;
    status: string;
    treatmentType: string;
    destinationCity: string;
    medicalInfo: string;
    documents?: string | null;
    createdAt: string;
    updatedAt: string;
    treatmentTimeline?: string | null;
    preTreatmentChecklist?: string | null;
    admissionGuide?: string | null;
    postTreatmentCare?: string | null;
    followUpSchedule?: string | null;
    medicationPlan?: string | null;
    recoveryProgress?: string | null;
    dischargeSummary?: string | null;
    testResults?: string | null;
    files?: CaseDocument[];
    translatedCarePlan?: any;
    patient: {
        user: {
            id: string;
            name: string;
            email: string;
        };
    };
    quotes: Quote[];
    hospitalAssignments?: {
        medicalOpinion?: string;
        treatmentPlan?: string;
        hospital: {
            id: string;
            name: string;
            city: string;
            gallery?: string;
        }
    }[];
    caseAssignments?: {
        doctor: {
            id: string;
            name: string;
            specialization: string;
            photoUrl?: string;
            hospitalId: string;
            yearsExperience?: number;
            medicalDegree?: string;
        }
        role: string;
    }[];
    payments: any[];
    notes: Comment[];
    history?: HistoryEvent[];
    review?: any | null;
    unifiedTimeline: any[];
}

const carePlanFieldMap: Record<keyof CarePlanData, keyof CaseData> = {
    treatmentTimeline: 'treatmentTimeline',
    preTreatmentChecklist: 'preTreatmentChecklist',
    admissionGuide: 'admissionGuide',
    postTreatmentCare: 'postTreatmentCare',
    followUpSchedule: 'followUpSchedule',
    medicationPlan: 'medicationPlan',
    recoveryProgress: 'recoveryProgress',
    dischargeSummary: 'dischargeSummary',
    testResults: 'testResults',
};

export default function CaseDetail() {
    const router = useRouter();
    const params = useParams();
    const { data: session, status: sessionStatus } = useSession();
    const [caseData, setCaseData] = useState<CaseData | null>(null);
    const [loading, setLoading] = useState(true);
    const [showComparison, setShowComparison] = useState(false);
    const [carePlan, setCarePlan] = useState<CarePlanData | null>(null);
    const [savingSection, setSavingSection] = useState<string | null>(null);
    const [showUploadModal, setShowUploadModal] = useState(false);
    const [showTranslation, setShowTranslation] = useState(false);

    const fetchCase = useCallback(async () => {
        try {
            const res = await fetch(`/api/patient/cases/${params.id}`);
            if (res.ok) {
                const data = await res.json();
                setCaseData(data.case);
                setCarePlan(buildDefaultCarePlan(data.case));
                if (data.case.translatedCarePlan) {
                    setShowTranslation(true);
                    setCarePlan(data.case.translatedCarePlan);
                }
            } else if (res.status === 404) {
                router.push('/patient/cases');
            }
        } catch (error) {
            console.error('Error fetching case:', error);
        } finally {
            setLoading(false);
        }
    }, [params.id, router]);

    useEffect(() => {
        if (sessionStatus === 'unauthenticated') {
            router.push('/login');
            return;
        }

        if (sessionStatus === 'authenticated' && params.id) {
            fetchCase();
        }
    }, [sessionStatus, params.id, router, fetchCase]);

    useEffect(() => {
        if (sessionStatus !== 'authenticated' || !params.id || typeof window === 'undefined') {
            return;
        }

        const eventSource = new EventSource(`/api/patient/cases/${params.id}/stream`);
        eventSource.onmessage = (event) => {
            try {
                const payload = JSON.parse(event.data);
                if (payload.type === 'case_update') {
                    fetchCase();
                }
            } catch (error) {
                console.error('Error parsing case update event:', error);
            }
        };

        eventSource.onerror = () => {
            eventSource.close();
            // Attempt a lightweight refetch on error to avoid stale data
            fetchCase();
        };

        return () => {
            eventSource.close();
        };
    }, [sessionStatus, params.id, fetchCase]);


    const handleQuoteAccept = async (quoteId: string) => {
        try {
            const res = await fetch(`/api/patient/quotes/${quoteId}/accept`, {
                method: 'POST',
            });
            const data = await res.json().catch(() => ({}));
            if (res.ok) {
                fetchCase(); // Refresh case data
                if (data?.nextPaymentId) {
                    alert(data?.message || 'Quote accepted! Redirecting you to complete the booking payment.');
                    router.push(`/patient/payments?paymentId=${data.nextPaymentId}`);
                } else {
                    alert(data?.message || 'Quote accepted successfully!');
                }
            } else {
                alert(data?.error || 'Failed to accept quote. Please try again.');
            }
        } catch (error) {
            console.error('Error accepting quote:', error);
            alert('Failed to accept quote. Please try again.');
        }
    };

    const handleQuoteReject = async (quoteId: string, reason?: string) => {
        try {
            const res = await fetch(`/api/patient/quotes/${quoteId}/reject`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ reason }),
            });
            if (res.ok) {
                fetchCase(); // Refresh case data
            } else {
                alert('Failed to reject quote. Please try again.');
            }
        } catch (error) {
            console.error('Error rejecting quote:', error);
            alert('Failed to reject quote. Please try again.');
        }
    };

    const handleQuoteRevision = async (quoteId: string, reason?: string) => {
        try {
            const res = await fetch(`/api/patient/quotes/${quoteId}/request-revision`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ reason: reason || '' }),
            });
            if (res.ok) {
                fetchCase(); // Refresh case data
                alert('Revision request sent successfully!');
            } else {
                alert('Failed to request revision. Please try again.');
            }
        } catch (error) {
            console.error('Error requesting revision:', error);
            alert('Failed to request revision. Please try again.');
        }
    };

    const handleDownloadPDF = (quoteId: string) => {
        window.open(`/api/patient/quotes/${quoteId}/pdf`, '_blank');
    };

    const handleQuoteNegotiate = async (quoteId: string, reason?: string, amount?: string) => {
        try {
            const res = await fetch(`/api/patient/quotes/${quoteId}/negotiate`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ reason: reason || '', requestedAmount: amount }),
            });
            if (res.ok) {
                fetchCase(); // Refresh case data
                alert('Negotiation request sent successfully!');
            } else {
                alert('Failed to request negotiation. Please try again.');
            }
        } catch (error) {
            console.error('Error requesting negotiation:', error);
            alert('Failed to request negotiation. Please try again.');
        }
    };

    const handleQuoteSelect = async (quoteId: string, isPreferred: boolean, isAlternative: boolean) => {
        try {
            const res = await fetch(`/api/patient/quotes/${quoteId}/select`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ isPreferred, isAlternative }),
            });
            if (res.ok) {
                fetchCase(); // Refresh case data
            } else {
                alert('Failed to update quote selection. Please try again.');
            }
        } catch (error) {
            console.error('Error updating quote selection:', error);
            alert('Failed to update quote selection. Please try again.');
        }
    };

    const handleAskQuestion = (quoteId: string) => {
        // Scroll to comments section and pre-fill with quote reference
        const commentsSection = document.getElementById('comments-section');
        if (commentsSection) {
            commentsSection.scrollIntoView({ behavior: 'smooth' });
            // You could also set a state to pre-fill the comment with quote reference
        }
    };

    const updateCarePlanSection = async <K extends keyof CarePlanData>(
        section: K,
        sectionData: CarePlanData[K]
    ) => {
        if (!caseData) return;
        setCarePlan((prev) => (prev ? { ...prev, [section]: sectionData } : prev));
        setSavingSection(section as string);
        try {
            await fetch(`/api/patient/cases/${caseData.id}/care-plan`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ section, data: sectionData }),
            });
            setCaseData((prev) =>
                prev
                    ? {
                        ...prev,
                        [carePlanFieldMap[section]]: JSON.stringify(sectionData),
                    }
                    : prev
            );
        } catch (error) {
            console.error('Error updating care plan:', error);
        } finally {
            setSavingSection(null);
        }
    };

    if (sessionStatus === 'loading' || loading) {
        return (
            <div>Loading...</div>
        );
    }

    if (!caseData || !session?.user) {
        return (
            <div>Case not found</div>
        );
    }

    // Enrich quotes with clinical info and doctors for comparison
    const enrichedQuotes = caseData.quotes.map(quote => {
        const hospitalId = quote.hospital?.id;
        const assignment = caseData.hospitalAssignments?.find(ha => ha.hospital.id === hospitalId);
        const doctors = caseData.caseAssignments
            ?.filter(ca => ca.doctor.hospitalId === hospitalId)
            ?.map(ca => ({
                ...ca.doctor,
                role: ca.role
            })) || [];

        return {
            ...quote,
            medicalOpinion: assignment?.medicalOpinion,
            treatmentPlan: assignment?.treatmentPlan,
            doctors: doctors
        };
    });

    const medicalInfo = caseData.medicalInfo ? JSON.parse(caseData.medicalInfo) : {};
    let legacyDocuments: any[] = [];
    if (caseData.documents) {
        try {
            const parsed = JSON.parse(caseData.documents);
            if (Array.isArray(parsed)) {
                legacyDocuments = parsed;
            }
        } catch {
            legacyDocuments = [];
        }
    }
    const relationalDocuments = (caseData.files || []).map((doc) => ({
        id: doc.id,
        name: doc.name,
        url: doc.url,
        type: doc.type,
        category: doc.category,
        createdAt: doc.createdAt,
    }));
    const documents = [...legacyDocuments, ...relationalDocuments];
    const teleconsultations = carePlan?.followUpSchedule.filter((item) => item.type === 'TELECONSULT') || [];

    return (
        <>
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
                <StatusBadge status={getCaseUnifiedStatus(caseData)} />
            </div>

            {caseData.status === 'COMPLETED' && !caseData.review && (
                <div className="mb-6 rounded-2xl border border-primary-light bg-primary-dark/5 p-6 shadow-sm">
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                        <div>
                            <h2 className="text-xl font-bold text-primary-dark">Treatment Completed! 🌟</h2>
                            <p className="mt-1 text-gray-700">
                                Your hospital has marked your treatment as completed. Please share your feedback to help us improve and officially close your case.
                            </p>
                        </div>
                        <a
                            href="/patient/post-treatment"
                            className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 font-semibold text-white shadow-md hover:bg-primary-dark transition-all"
                        >
                            Share Feedback
                        </a>
                    </div>
                </div>
            )}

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
                                <StatusBadge status={getCaseUnifiedStatus(caseData)} />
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

                {/* Case Timeline */}
                {caseData.history && caseData.history.length > 0 && (
                    <div className={styles.card}>
                        <h2 className={styles.cardTitle}>Case Timeline</h2>
                        <UnifiedTimeline events={caseData.unifiedTimeline} />
                    </div>
                )}

                {/* Clinical Expert Reviews */}
                {caseData.hospitalAssignments && caseData.hospitalAssignments.length > 0 && (
                    <div className={styles.card} style={{ borderLeft: '4px solid #3b82f6' }}>
                        <h2 className={styles.cardTitle} style={{ color: '#1e40af' }}>Clinical Expert Reviews</h2>
                        <div className="space-y-6">
                            {caseData.hospitalAssignments.map((assignment, idx) => (
                                <div key={idx} className="bg-blue-50/50 p-6 rounded-2xl border border-blue-100">
                                    <div className="flex items-center gap-2 mb-4">
                                        <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                                            {assignment.hospital.name.charAt(0)}
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-slate-900">{assignment.hospital.name}</h3>
                                            <p className="text-xs text-slate-500">{assignment.hospital.city}</p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <h4 className="text-xs font-bold text-blue-800 uppercase tracking-wider">Medical Opinion</h4>
                                            <p className="text-sm text-slate-700 leading-relaxed font-medium">
                                                {assignment.medicalOpinion || 'Review in progress...'}
                                            </p>
                                        </div>
                                        <div className="space-y-2">
                                            <h4 className="text-xs font-bold text-blue-800 uppercase tracking-wider">Treatment Plan</h4>
                                            <p className="text-sm text-slate-700 leading-relaxed font-medium">
                                                {assignment.treatmentPlan || 'Details forthcoming...'}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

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

                {/* Quotes Section */}
                <div className={styles.card}>
                    <div className={styles.quotesHeader}>
                        <h2 className={styles.cardTitle}>Quotes ({caseData.quotes.length})</h2>
                        {caseData.quotes.length > 1 && (
                            <button
                                onClick={() => setShowComparison(!showComparison)}
                                className={styles.toggleButton}
                            >
                                {showComparison ? 'Hide Comparison' : 'Compare Quotes'}
                            </button>
                        )}
                    </div>
                    {caseData.quotes.length === 0 ? (
                        <p className={styles.emptyText}>No quotes yet. Our team is reviewing your case.</p>
                    ) : (
                        <>
                            {showComparison && caseData.quotes.length > 1 ? (
                                <QuoteComparison
                                    quotes={enrichedQuotes}
                                    onSelectQuote={(quoteId) => {
                                        const quote = caseData.quotes.find(q => q.id === quoteId);
                                        if (quote) {
                                            handleQuoteAccept(quoteId);
                                        }
                                    }}
                                />
                            ) : (
                                <div className={styles.quotesList}>
                                    {caseData.quotes.map((quote) => {
                                        const costText = quote.costMin === quote.costMax
                                            ? `${quote.currency} ${quote.costMin.toLocaleString()}`
                                            : `${quote.currency} ${quote.costMin.toLocaleString()} - ${quote.costMax.toLocaleString()}`;
                                        const isExpired = quote.validUntil && new Date(quote.validUntil) < new Date();
                                        return (
                                            <div key={quote.id} className={styles.quoteItem}>
                                                <div className={styles.quoteHeader}>
                                                    <div>
                                                        <span className={styles.quoteAmount}>{costText}</span>
                                                        {quote.hospital && (
                                                            <div className={styles.quoteHospital}>
                                                                {quote.hospital.name}
                                                                {quote.hospital.city && ` - ${quote.hospital.city}`}
                                                                {quote.hospital.slug && (
                                                                    <a
                                                                        href={`/hospitals/${quote.hospital.slug}`}
                                                                        target="_blank"
                                                                        rel="noopener noreferrer"
                                                                        className={styles.hospitalLink}
                                                                    >
                                                                        <ExternalLink className={styles.linkIcon} />
                                                                        View Hospital Profile
                                                                    </a>
                                                                )}
                                                            </div>
                                                        )}
                                                        <div className={styles.quoteBadges}>
                                                            {quote.isRecommended && (
                                                                <span className={styles.recommendedBadge}>⭐ Recommended</span>
                                                            )}
                                                            {isExpired && (
                                                                <span className={styles.expiredBadge}>⚠️ Expired</span>
                                                            )}
                                                            {quote.validUntil && !isExpired && (
                                                                <span className={styles.validBadge}>
                                                                    <Calendar className={styles.badgeIcon} />
                                                                    Valid until {new Date(quote.validUntil).toLocaleDateString()}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <span className={styles.quoteDate}>
                                                        {new Date(quote.createdAt).toLocaleDateString()}
                                                    </span>
                                                </div>
                                                <div className={styles.quoteDetails}>
                                                    <div><strong>Procedure:</strong> {quote.procedureName}</div>
                                                    {quote.hospitalStayDays && (
                                                        <div><strong>Hospital Stay:</strong> {quote.hospitalStayDays} days</div>
                                                    )}
                                                    {quote.totalStayDays && (
                                                        <div><strong>Total Stay:</strong> {quote.totalStayDays} days</div>
                                                    )}
                                                    {quote.roomType && (
                                                        <div><strong>Room Type:</strong> {quote.roomType}</div>
                                                    )}
                                                    {quote.notes && (
                                                        <div className={styles.quoteNotes}>
                                                            <strong>Notes:</strong> {quote.notes}
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Cost Breakdown */}
                                                <QuoteBreakdown
                                                    costMin={quote.costMin}
                                                    costMax={quote.costMax}
                                                    currency={quote.currency}
                                                    costBreakdown={quote.costBreakdown}
                                                />

                                                {/* Terms & Conditions */}
                                                {quote.termsAndConditions && (
                                                    <div className={styles.termsSection}>
                                                        <div className={styles.termsHeader}>
                                                            <FileText className={styles.termsIcon} />
                                                            <strong>Terms & Conditions</strong>
                                                        </div>
                                                        <div className={styles.termsContent}>
                                                            {quote.termsAndConditions}
                                                        </div>
                                                    </div>
                                                )}

                                                <QuoteActions
                                                    quoteId={quote.id}
                                                    status={quote.status || 'PENDING'}
                                                    isPreferred={quote.isPreferred || false}
                                                    isAlternative={quote.isAlternative || false}
                                                    onAccept={() => handleQuoteAccept(quote.id)}
                                                    onReject={(reason) => handleQuoteReject(quote.id, reason)}
                                                    onRequestRevision={(reason) => handleQuoteRevision(quote.id, reason)}
                                                    onNegotiate={(reason, amount) => handleQuoteNegotiate(quote.id, reason, amount)}
                                                    onSelectAsPreferred={() => handleQuoteSelect(quote.id, true, false)}
                                                    onSelectAsAlternative={() => handleQuoteSelect(quote.id, false, true)}
                                                    onDownloadPDF={() => handleDownloadPDF(quote.id)}
                                                    onAskQuestion={() => handleAskQuestion(quote.id)}
                                                />
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </>
                    )}
                </div>

                {/* Documents */}
                <div className={styles.card}>
                    <div className={styles.quotesHeader}>
                        <h2 className={styles.cardTitle}>Documents ({documents.length})</h2>
                        <button
                            onClick={() => setShowUploadModal(true)}
                            className={styles.toggleButton}
                        >
                            Upload Document
                        </button>
                    </div>
                    {documents.length === 0 ? (
                        <p className={styles.emptyText}>
                            No documents uploaded yet. Share reports, prescriptions, or travel documents securely with your care team.
                        </p>
                    ) : (
                        <div className={styles.documentsList}>
                            {documents.map((doc: any, index: number) => (
                                <div key={doc.id || index} className={styles.documentItem}>
                                    <div>
                                        <span>📄 {doc.name || `Document ${index + 1}`}</span>
                                        {doc.category && (
                                            <span className={styles.docBadge}>
                                                {doc.category.replace(/_/g, ' ')}
                                            </span>
                                        )}
                                    </div>
                                    <div className={styles.documentActions}>
                                        <a href={doc.url} target="_blank" rel="noopener noreferrer">
                                            View
                                        </a>
                                        <a href={doc.url} download>
                                            Download
                                        </a>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {carePlan && (
                    <>
                        <div className="flex justify-between items-center mb-4 px-2">
                            <h2 className="text-xl font-bold text-slate-900">Treatment & Care Plan</h2>
                            {caseData?.translatedCarePlan && (
                                <button
                                    onClick={() => {
                                        const next = !showTranslation;
                                        setShowTranslation(next);
                                        if (next) {
                                            setCarePlan(caseData.translatedCarePlan);
                                        } else {
                                            setCarePlan(buildDefaultCarePlan(caseData));
                                        }
                                    }}
                                    className="px-4 py-2 text-sm font-medium rounded-xl border border-blue-200 bg-white text-blue-600 hover:bg-blue-50 transition-colors shadow-sm flex items-center gap-2"
                                >
                                    <span>🌐</span>
                                    {showTranslation ? 'View English Original' : 'View Native Translation'}
                                </button>
                            )}
                        </div>

                        {showTranslation && caseData?.translatedCarePlan?.disclaimer && (
                            <div className="mb-6 mx-2 p-4 bg-amber-50 border border-amber-100 rounded-2xl flex items-start gap-3">
                                <span className="text-lg">ℹ️</span>
                                <div>
                                    <p className="text-sm font-medium text-amber-900">AI-Generated Summary</p>
                                    <p className="text-xs text-amber-700/80 leading-relaxed">{caseData.translatedCarePlan.disclaimer}</p>
                                </div>
                            </div>
                        )}

                        <div className={styles.card}>
                            <div className={styles.sectionHeader}>
                                <h2 className={styles.cardTitle}>Treatment Timeline</h2>
                                {savingSection === 'treatmentTimeline' && (
                                    <span className={styles.sectionStatus}>Saving…</span>
                                )}
                            </div>
                            <TreatmentTimeline
                                steps={carePlan.treatmentTimeline}
                                onUpdate={(steps) => updateCarePlanSection('treatmentTimeline', steps)}
                            />
                        </div>

                        <div className={styles.grid} style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
                            <div className={styles.card}>
                                <div className={styles.sectionHeader}>
                                    <h2 className={styles.cardTitle}>Pre-treatment Checklist</h2>
                                    {savingSection === 'preTreatmentChecklist' && (
                                        <span className={styles.sectionStatus}>Saving…</span>
                                    )}
                                </div>
                                <PreTreatmentChecklist
                                    items={carePlan.preTreatmentChecklist}
                                    onUpdate={(items) => updateCarePlanSection('preTreatmentChecklist', items)}
                                />
                            </div>
                            <div className={styles.card}>
                                <h2 className={styles.cardTitle}>Hospital Admission Guide</h2>
                                <HospitalAdmissionGuide guide={carePlan.admissionGuide} />
                            </div>
                        </div>

                        <div className={styles.card}>
                            <h2 className={styles.cardTitle}>Post-treatment Care</h2>
                            <PostTreatmentCare plan={carePlan.postTreatmentCare} />
                        </div>

                        <div className={styles.grid} style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))' }}>
                            <div className={styles.card}>
                                <div className={styles.sectionHeader}>
                                    <h2 className={styles.cardTitle}>Follow-up Schedule</h2>
                                    {savingSection === 'followUpSchedule' && (
                                        <span className={styles.sectionStatus}>Saving…</span>
                                    )}
                                </div>
                                <FollowUpSchedule
                                    items={carePlan.followUpSchedule}
                                    onUpdate={(items) => updateCarePlanSection('followUpSchedule', items)}
                                />
                            </div>
                            <div className={styles.card}>
                                <div className={styles.sectionHeader}>
                                    <h2 className={styles.cardTitle}>Medication Tracking</h2>
                                    {savingSection === 'medicationPlan' && (
                                        <span className={styles.sectionStatus}>Saving…</span>
                                    )}
                                </div>
                                <MedicationTracker
                                    medications={carePlan.medicationPlan}
                                    onUpdate={(meds) => updateCarePlanSection('medicationPlan', meds)}
                                />
                            </div>
                        </div>

                        <div className={styles.grid} style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))' }}>
                            <div className={styles.card}>
                                <div className={styles.sectionHeader}>
                                    <h2 className={styles.cardTitle}>Recovery Progress</h2>
                                    {savingSection === 'recoveryProgress' && (
                                        <span className={styles.sectionStatus}>Saving…</span>
                                    )}
                                </div>
                                <RecoveryProgress
                                    data={carePlan.recoveryProgress}
                                    onUpdate={(data) => updateCarePlanSection('recoveryProgress', data)}
                                />
                            </div>
                            <div className={styles.card}>
                                <h2 className={styles.cardTitle}>Teleconsultations</h2>
                                {teleconsultations.length === 0 ? (
                                    <p className={styles.emptyText}>No teleconsultations scheduled yet.</p>
                                ) : (
                                    <div className="space-y-3">
                                        {teleconsultations.map((item: FollowUpItem) => (
                                            <div key={item.id} className="border border-gray-200 rounded-lg p-3">
                                                <p className="text-sm font-semibold text-gray-900">{item.title}</p>
                                                <p className="text-xs text-gray-500">{new Date(item.date).toLocaleString()}</p>
                                                <a
                                                    href={item.videoLink}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 mt-2"
                                                >
                                                    Join Call
                                                </a>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className={styles.grid} style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))' }}>
                            <div className={styles.card}>
                                <h2 className={styles.cardTitle}>Discharge Summary</h2>
                                <DischargeSummary summary={carePlan.dischargeSummary} />
                            </div>
                            <div className={styles.card}>
                                <h2 className={styles.cardTitle}>Test Results</h2>
                                <TestResults results={carePlan.testResults} />
                            </div>
                        </div>
                    </>
                )}

                {/* Comments & Questions */}
                <div id="comments-section" className={styles.card}>
                    <CaseComments
                        caseId={caseData.id}
                        comments={caseData.notes}
                        currentUserId={session.user.id}
                        onCommentAdded={fetchCase}
                    />
                </div>
            </div>

            {showUploadModal && (
                <DocumentUploadModal
                    caseId={caseData.id}
                    onClose={() => setShowUploadModal(false)}
                    onUploaded={fetchCase}
                />
            )}

            {/* WhatsApp Widget with Case Context */}
            <WhatsAppChatWidget
                caseId={caseData.id}
                caseTitle={`${caseData.treatmentType || 'Treatment'} - ${caseData.destinationCity || 'Destination'}`}
            />
        </>
    );
}
