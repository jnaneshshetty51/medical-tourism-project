'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import StatusBadge from '@/components/dashboard/StatusBadge';
import { getCaseUnifiedStatus } from '@/lib/case-status';
import { CaseTimeline } from '@/components/dashboard/CaseTimeline';
import { UnifiedTimeline } from '@/components/dashboard/UnifiedTimeline';
import QuoteComparison from '@/components/patient/QuoteComparison';
import ClinicalOpinionsList from '@/components/patient/ClinicalOpinionsList';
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
    referenceNumber?: string;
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
    const [showCancelModal, setShowCancelModal] = useState(false);
    const [cancelReason, setCancelReason] = useState('');
    const [cancelReason, setCancelReason] = useState('');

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

    const handleCancelTreatment = async () => {
        if (!cancelReason.trim()) {
            alert('Please provide a reason for cancellation.');
            return;
        }
        if (!caseData) return;

        try {
            const res = await fetch(`/api/patient/cases/${caseData.id}/cancel`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ reason: cancelReason }),
            });

            if (res.ok) {
                alert('Treatment cancelled. Refund requests have been submitted for review.');
                setShowCancelModal(false);
                fetchCase();
            } else {
                const data = await res.json();
                alert(data.error || 'Failed to cancel treatment.');
            }
        } catch (error) {
            console.error('Error cancelling treatment:', error);
            alert('An error occurred. Please try again.');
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
                    <h1 className={styles.pageTitle}>Case #{caseData.referenceNumber || caseData.id.slice(0, 8).toUpperCase()}</h1>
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

            {/* Cancellation Call-to-Action */}
            {caseData.status !== 'COMPLETED' && caseData.status !== 'CANCELLED_BY_PATIENT' && (
                <div className="mb-6 flex justify-end">
                    <button
                        onClick={() => setShowCancelModal(true)}
                        className="text-red-600 font-medium hover:text-red-700 text-sm underline"
                    >
                        Cancel Treatment
                    </button>
                </div>
            )}

            {/* Cancelled Status Banner */}
            {caseData.status === 'CANCELLED_BY_PATIENT' && (
                <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-6 shadow-sm">
                    <h2 className="text-xl font-bold text-red-700">Treatment Cancelled</h2>
                    <p className="mt-1 text-red-600">
                        You have cancelled this treatment. Our team is reviewing any eligible refunds.
                    </p>
                </div>
            )}

            {/* Cancellation Call-to-Action */}
            {caseData.status !== 'COMPLETED' && caseData.status !== 'CANCELLED_BY_PATIENT' && (
                <div className="mb-6 flex justify-end">
                    <button
                        onClick={() => setShowCancelModal(true)}
                        className="text-red-600 font-medium hover:text-red-700 text-sm underline"
                    >
                        Cancel Treatment
                    </button>
                </div>
            )}

            {/* Cancelled Status Banner */}
            {caseData.status === 'CANCELLED_BY_PATIENT' && (
                <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-6 shadow-sm">
                    <h2 className="text-xl font-bold text-red-700">Treatment Cancelled</h2>
                    <p className="mt-1 text-red-600">
                        You have cancelled this treatment. Our team is reviewing any eligible refunds.
                    </p>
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

                {/* Travel & Logistics Coordination */}
                {(caseData.travelPlan || caseData.travelCoordination) && (
                    <div className={styles.card} style={{ border: '2px solid #10b981', background: 'linear-gradient(135deg, #d1fae5 0%, #ecfdf5 100%)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                            <span style={{ fontSize: '1.5rem' }}>✈️</span>
                            <h2 className={styles.cardTitle} style={{ color: '#065f46' }}>Travel & Logistics Coordination</h2>
                        </div>
                        <p style={{ fontSize: '0.875rem', color: '#047857', marginBottom: '1rem', fontStyle: 'italic' }}>
                            Your travel arrangements are being coordinated. Updates will appear here as they are confirmed.
                        </p>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
                            {caseData.travelPlan && (
                                <>
                                    <div style={{ background: 'white', padding: '1rem', borderRadius: '8px', border: '1px solid #a7f3d0' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                            <span>📋</span>
                                            <strong style={{ fontSize: '0.875rem', color: '#065f46' }}>Visa Status</strong>
                                        </div>
                                        <div style={{ fontSize: '1rem', fontWeight: 600, color: caseData.travelPlan.visaStatus === 'APPROVED' ? '#10b981' : caseData.travelPlan.visaStatus === 'IN_PROGRESS' ? '#f59e0b' : '#6b7280' }}>
                                            {caseData.travelPlan.visaStatus || 'Pending'}
                                        </div>
                                    </div>

                                    <div style={{ background: 'white', padding: '1rem', borderRadius: '8px', border: '1px solid #a7f3d0' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                            <span>✈️</span>
                                            <strong style={{ fontSize: '0.875rem', color: '#065f46' }}>Flight Status</strong>
                                        </div>
                                        <div style={{ fontSize: '1rem', fontWeight: 600, color: caseData.travelPlan.flightStatus === 'BOOKED' ? '#10b981' : caseData.travelPlan.flightStatus === 'REQUESTED' ? '#f59e0b' : '#6b7280' }}>
                                            {caseData.travelPlan.flightStatus === 'NOT_BOOKED' ? 'Not Booked' : caseData.travelPlan.flightStatus || 'Pending'}
                                        </div>
                                    </div>

                                    <div style={{ background: 'white', padding: '1rem', borderRadius: '8px', border: '1px solid #a7f3d0' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                            <span>🏨</span>
                                            <strong style={{ fontSize: '0.875rem', color: '#065f46' }}>Hotel Status</strong>
                                        </div>
                                        <div style={{ fontSize: '1rem', fontWeight: 600, color: caseData.travelPlan.hotelStatus === 'BOOKED' ? '#10b981' : caseData.travelPlan.hotelStatus === 'REQUESTED' ? '#f59e0b' : '#6b7280' }}>
                                            {caseData.travelPlan.hotelStatus === 'NOT_BOOKED' ? 'Not Booked' : caseData.travelPlan.hotelStatus || 'Pending'}
                                        </div>
                                    </div>

                                    <div style={{ background: 'white', padding: '1rem', borderRadius: '8px', border: '1px solid #a7f3d0' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                                            <span>🚗</span>
                                            <strong style={{ fontSize: '0.875rem', color: '#065f46' }}>Pickup Status</strong>
                                        </div>
                                        <div style={{ fontSize: '1rem', fontWeight: 600, color: caseData.travelPlan.airportPickupStatus === 'SCHEDULED' || caseData.travelPlan.airportPickupStatus === 'CONFIRMED' ? '#10b981' : '#6b7280' }}>
                                            {caseData.travelPlan.airportPickupStatus === 'NOT_SCHEDULED' ? 'Not Scheduled' : caseData.travelPlan.airportPickupStatus || 'Pending'}
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>

                        {caseData.travelCoordination && (
                            <div style={{ background: 'white', padding: '1rem', borderRadius: '8px', border: '1px solid #a7f3d0' }}>
                                <h3 style={{ margin: '0 0 1rem 0', color: '#065f46', fontSize: '1rem' }}>Travel Details</h3>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                    {caseData.travelCoordination.arrivalDate && (
                                        <div>
                                            <strong style={{ color: '#047857' }}>Arrival Date:</strong>{' '}
                                            {new Date(caseData.travelCoordination.arrivalDate).toLocaleDateString()}
                                            {caseData.travelCoordination.arrivalFlightNo && ` • Flight: ${caseData.travelCoordination.arrivalFlightNo}`}
                                            {caseData.travelCoordination.arrivalAirport && ` • Airport: ${caseData.travelCoordination.arrivalAirport}`}
                                        </div>
                                    )}
                                    {caseData.travelCoordination.hotelName && (
                                        <div>
                                            <strong style={{ color: '#047857' }}>Hotel:</strong> {caseData.travelCoordination.hotelName}
                                            {caseData.travelCoordination.hotelCheckIn && ` • Check-in: ${new Date(caseData.travelCoordination.hotelCheckIn).toLocaleDateString()}`}
                                            {caseData.travelCoordination.hotelCheckOut && ` • Check-out: ${new Date(caseData.travelCoordination.hotelCheckOut).toLocaleDateString()}`}
                                        </div>
                                    )}
                                    {caseData.travelCoordination.pickupArranged && caseData.travelCoordination.pickupDriver && (
                                        <div>
                                            <strong style={{ color: '#047857' }}>Airport Pickup:</strong> Arranged • Driver: {caseData.travelCoordination.pickupDriver}
                                        </div>
                                    )}
                                    {caseData.travelCoordination.visaStatus && (
                                        <div>
                                            <strong style={{ color: '#047857' }}>Visa:</strong> {caseData.travelCoordination.visaStatus}
                                            {caseData.travelCoordination.visaApprovalDate && ` • Approved: ${new Date(caseData.travelCoordination.visaApprovalDate).toLocaleDateString()}`}
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Case Timeline */}
                {caseData.history && caseData.history.length > 0 && (
                    <div className={styles.card}>
                        <h2 className={styles.cardTitle}>Case Timeline</h2>
                        <UnifiedTimeline events={caseData.unifiedTimeline} />
                    </div>
                )}

                {/* Medical Opinions Section - Clinical Advice */}
                {caseData.medicalOpinions && caseData.medicalOpinions.length > 0 && (
                    <div className={styles.card} style={{ border: '2px solid #0284c7', background: 'linear-gradient(135deg, #e0f2fe 0%, #f0f9ff 100%)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                            <span style={{ fontSize: '1.5rem' }}>🩺</span>
                            <h2 className={styles.cardTitle} style={{ color: '#0c4a6e' }}>Medical Opinions & Clinical Assessments</h2>
                        </div>
                        <p style={{ fontSize: '0.875rem', color: '#075985', marginBottom: '1rem', fontStyle: 'italic' }}>
                            <strong>Clinical Advice:</strong> These are medical assessments and treatment recommendations from qualified doctors.
                            This is separate from commercial pricing quotes shown below.
                        </p>
                        {caseData.medicalOpinions.map((opinion: any) => (
                            <div key={opinion.id} style={{
                                background: 'white',
                                padding: '1rem',
                                borderRadius: '8px',
                                marginBottom: '1rem',
                                border: '1px solid #bae6fd'
                            }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '0.75rem' }}>
                                    <div>
                                        <h3 style={{ margin: 0, color: '#111827' }}>
                                            {opinion.isPrimary && <span style={{
                                                display: 'inline-block',
                                                padding: '0.125rem 0.5rem',
                                                background: '#dbeafe',
                                                color: '#1e40af',
                                                borderRadius: '4px',
                                                fontSize: '0.75rem',
                                                marginRight: '0.5rem'
                                            }}>Primary</span>}
                                            {opinion.providedBy}
                                        </h3>
                                        <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.875rem', color: '#6b7280' }}>
                                            {opinion.credentials && `${opinion.credentials} • `}
                                            {opinion.specialization}
                                            {opinion.hospital && ` • ${opinion.hospital.name}`}
                                        </p>
                                    </div>
                                </div>
                                {opinion.diagnosis && (
                                    <div style={{ marginBottom: '0.75rem' }}>
                                        <strong style={{ color: '#374151' }}>Diagnosis:</strong>
                                        <p style={{ margin: '0.25rem 0 0 0', color: '#4b5563' }}>{opinion.diagnosis}</p>
                                    </div>
                                )}
                                <div style={{ marginBottom: '0.75rem' }}>
                                    <strong style={{ color: '#374151' }}>Clinical Assessment:</strong>
                                    <p style={{ margin: '0.25rem 0 0 0', color: '#4b5563', lineHeight: '1.6' }}>{opinion.clinicalAssessment}</p>
                                </div>
                                {opinion.treatmentRecommendation && (
                                    <div style={{ marginBottom: '0.75rem' }}>
                                        <strong style={{ color: '#374151' }}>Treatment Recommendation:</strong>
                                        <p style={{ margin: '0.25rem 0 0 0', color: '#4b5563', lineHeight: '1.6' }}>{opinion.treatmentRecommendation}</p>
                                    </div>
                                )}
                                {opinion.urgency && (
                                    <div style={{
                                        padding: '0.5rem',
                                        background: '#fef3c7',
                                        borderRadius: '6px',
                                        marginTop: '0.75rem'
                                    }}>
                                        <strong style={{ color: '#92400e' }}>Urgency:</strong> {opinion.urgency}
                                    </div>
                                )}
                            </div>
                        ))}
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

                {/* Quotes Section - Commercial Pricing */}
                <div className={styles.card} style={{ border: '2px solid #f59e0b', background: 'linear-gradient(135deg, #fef3c7 0%, #fffbeb 100%)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                        <span style={{ fontSize: '1.5rem' }}>💰</span>
                        <h2 className={styles.cardTitle} style={{ color: '#92400e' }}>Commercial Quotes & Pricing ({caseData.quotes.length})</h2>
                    </div>
                    <p style={{ fontSize: '0.875rem', color: '#78350f', marginBottom: '1rem', fontStyle: 'italic' }}>
                        <strong>Pricing Information:</strong> These are commercial quotations from hospitals with cost estimates.
                        Medical opinions and clinical assessments are shown above.
                    </p>
                    <div className={styles.quotesHeader}>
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
                                            <div key={quote.id} className={styles.quoteItem} style={{ borderLeft: '4px solid #f59e0b' }}>
                                                <div className={styles.quoteHeader}>
                                                    <div>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                                                            <span style={{ fontSize: '1.25rem' }}>💰</span>
                                                            <span className={styles.quoteAmount}>{costText}</span>
                                                            <span style={{ fontSize: '0.75rem', color: '#92400e', fontStyle: 'italic', fontWeight: 500 }}>
                                                                Commercial Quote
                                                            </span>
                                                        </div>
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
            {showCancelModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 animate-in fade-in zoom-in-95 duration-200">
                        <h3 className="text-xl font-bold text-gray-900 mb-2">Cancel Treatment?</h3>
                        <p className="text-sm text-gray-500 mb-4">
                            Are you sure you want to cancel your treatment? This will trigger a refund review process for any payments made.
                        </p>

                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Reason for Cancellation
                        </label>
                        <textarea
                            className="w-full p-3 border border-gray-200 rounded-xl mb-4 text-sm focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none"
                            rows={3}
                            placeholder="Please tell us why you are cancelling..."
                            value={cancelReason}
                            onChange={(e) => setCancelReason(e.target.value)}
                        />

                        <div className="flex gap-3 justify-end">
                            <button
                                onClick={() => setShowCancelModal(false)}
                                className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                            >
                                Go Back
                            </button>
                            <button
                                onClick={handleCancelTreatment}
                                className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg shadow-sm transition-colors"
                            >
                                Confirm Cancellation
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {showCancelModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 animate-in fade-in zoom-in-95 duration-200">
                        <h3 className="text-xl font-bold text-gray-900 mb-2">Cancel Treatment?</h3>
                        <p className="text-sm text-gray-500 mb-4">
                            Are you sure you want to cancel your treatment? This will trigger a refund review process for any payments made.
                        </p>

                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Reason for Cancellation
                        </label>
                        <textarea
                            className="w-full p-3 border border-gray-200 rounded-xl mb-4 text-sm focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none"
                            rows={3}
                            placeholder="Please tell us why you are cancelling..."
                            value={cancelReason}
                            onChange={(e) => setCancelReason(e.target.value)}
                        />

                        <div className="flex gap-3 justify-end">
                            <button
                                onClick={() => setShowCancelModal(false)}
                                className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                            >
                                Go Back
                            </button>
                            <button
                                onClick={handleCancelTreatment}
                                className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg shadow-sm transition-colors"
                            >
                                Confirm Cancellation
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
