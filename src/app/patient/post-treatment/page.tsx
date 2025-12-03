'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { patientNavLinks } from '@/lib/patientNav';
import styles from './post-treatment.module.css';
import {
    Star,
    MessageSquareQuote,
    Share2,
    FileArchive,
    CalendarClock,
    ShieldCheck,
    Receipt,
    ClipboardCheck,
    Copy,
    FileText,
    CheckCircle2,
} from 'lucide-react';

interface CaseSummary {
    id: string;
    treatmentType: string | null;
    destinationCity: string | null;
    status?: string;
    quotes?: Array<{ hospital?: { name?: string | null; city?: string | null } | null }>;
}

interface CaseReview {
    id: string;
    ratingHospital: number;
    ratingService: number;
    comment?: string | null;
    wouldRecommend: boolean;
    consentToPublish: boolean;
    createdAt: string;
    case: CaseSummary;
}

interface PatientTestimonial {
    id: string;
    title: string;
    story: string;
    mediaUrl?: string | null;
    status: string;
    consentToPublish: boolean;
    createdAt: string;
    case: CaseSummary;
}

interface CaseClosure {
    id: string;
    caseId: string;
    summary?: string | null;
    documents: any[];
    status: string;
    closedAt?: string | null;
    patientAcknowledged: boolean;
    case: CaseSummary & { status?: string };
}

interface MedicalRecordArchiveEntry {
    id: string;
    title: string;
    description?: string | null;
    documentUrl?: string | null;
    category?: string | null;
    retentionPeriod?: string | null;
    createdAt: string;
    case: CaseSummary;
}

interface RevisitPlan {
    id: string;
    preferredDate?: string | null;
    status: string;
    notes?: string | null;
    travelNeeds?: string | null;
    case: CaseSummary;
}

interface InsuranceClaim {
    id: string;
    providerName?: string | null;
    policyNumber?: string | null;
    claimNumber?: string | null;
    status: string;
    amountClaimed?: number | null;
    amountApproved?: number | null;
    contactEmail?: string | null;
    documents: any[];
    notes?: string | null;
    submittedAt?: string | null;
    case: CaseSummary;
}

interface TaxDocument {
    id: string;
    fiscalYear: string;
    status: string;
    description?: string | null;
    requestedAt: string;
    documentUrl?: string | null;
    case: CaseSummary;
}

interface ReferralInfo {
    code: string;
    totalReferrals: number;
    completedReferrals: number;
    totalRewards: number;
    shareUrl: string;
    activity: Array<{ id: string; status: string; reward: number; createdAt: string }>;
}

interface PostTreatmentData {
    cases: CaseSummary[];
    reviews: CaseReview[];
    testimonials: PatientTestimonial[];
    caseClosures: CaseClosure[];
    archives: MedicalRecordArchiveEntry[];
    revisitPlans: RevisitPlan[];
    insuranceClaims: InsuranceClaim[];
    taxDocuments: TaxDocument[];
    referral: ReferralInfo;
}

const ratingScale = [1, 2, 3, 4, 5];

export default function PostTreatmentPage() {
    const router = useRouter();
    const { status } = useSession();
    const [data, setData] = useState<PostTreatmentData | null>(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState<string | null>(null);
    const [banner, setBanner] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

    const [feedbackForm, setFeedbackForm] = useState({
        caseId: '',
        ratingHospital: 5,
        ratingService: 5,
        comment: '',
        wouldRecommend: true,
        consentToPublish: false,
    });

    const [testimonialForm, setTestimonialForm] = useState({
        caseId: '',
        title: '',
        story: '',
        mediaUrl: '',
        consentToPublish: false,
    });

    const [archiveForm, setArchiveForm] = useState({
        caseId: '',
        title: '',
        description: '',
        documentUrl: '',
        category: '',
        retentionPeriod: '',
    });

    const [revisitForm, setRevisitForm] = useState({
        caseId: '',
        preferredDate: '',
        notes: '',
        travelNeeds: '',
    });

    const [insuranceForm, setInsuranceForm] = useState({
        caseId: '',
        providerName: '',
        policyNumber: '',
        claimNumber: '',
        amountClaimed: '',
        contactEmail: '',
        notes: '',
    });

    const [taxForm, setTaxForm] = useState({
        caseId: '',
        fiscalYear: '',
        description: '',
    });

    const hasCases = (data?.cases?.length || 0) > 0;

    const setDefaultCases = (casesList: CaseSummary[]) => {
        if (!casesList || casesList.length === 0) return;
        const defaultCaseId = casesList[0].id;
        setFeedbackForm((prev) => ({ ...prev, caseId: prev.caseId || defaultCaseId }));
        setTestimonialForm((prev) => ({ ...prev, caseId: prev.caseId || defaultCaseId }));
        setArchiveForm((prev) => ({ ...prev, caseId: prev.caseId || defaultCaseId }));
        setRevisitForm((prev) => ({ ...prev, caseId: prev.caseId || defaultCaseId }));
        setInsuranceForm((prev) => ({ ...prev, caseId: prev.caseId || defaultCaseId }));
        setTaxForm((prev) => ({ ...prev, caseId: prev.caseId || defaultCaseId }));
    };

    const fetchData = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/patient/post-treatment');
            if (!res.ok) {
                throw new Error('Failed to load post-treatment data');
            }
            const payload: PostTreatmentData = await res.json();
            setData(payload);
            setDefaultCases(payload.cases);
        } catch (error: any) {
            console.error(error);
            setBanner({ type: 'error', message: error?.message || 'Unable to load data' });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login');
            return;
        }

        if (status === 'authenticated') {
            fetchData();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [status]);

    const handleRequest = async (
        url: string,
        method: 'POST' | 'PUT' | 'PATCH',
        payload: Record<string, any>,
        successMessage: string,
        loadingKey: string,
        reset?: () => void,
    ) => {
        try {
            setActionLoading(loadingKey);
            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                throw new Error(err.error || 'Something went wrong');
            }

            setBanner({ type: 'success', message: successMessage });
            reset?.();
            await fetchData();
        } catch (error: any) {
            console.error(error);
            setBanner({ type: 'error', message: error?.message || 'Action failed' });
        } finally {
            setActionLoading(null);
        }
    };

    const handleCopyReferral = async () => {
        if (!data?.referral?.shareUrl) return;
        try {
            await navigator.clipboard.writeText(data.referral.shareUrl);
            setBanner({ type: 'success', message: 'Referral link copied to clipboard' });
        } catch (error) {
            console.error('Failed to copy referral link', error);
            setBanner({ type: 'error', message: 'Unable to copy referral link' });
        }
    };

    const renderCaseOptions = () => {
        if (!data?.cases) return null;
        return data.cases.map((caseItem) => (
            <option key={caseItem.id} value={caseItem.id}>
                {caseItem.treatmentType || 'Treatment'} — {caseItem.destinationCity || 'Destination'}
            </option>
        ));
    };

    if (loading) {
        return (
            <DashboardLayout navLinks={patientNavLinks} title="Post-Treatment">
                <div className={styles.loading}>Loading your post-treatment workspace...</div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout navLinks={patientNavLinks} title="Post-Treatment">
            <div className={styles.pageHeader}>
                <h1 className={styles.pageTitle}>Post-Treatment Hub</h1>
                <p className={styles.pageDescription}>
                    Share feedback, manage follow-ups, store long-term records, and wrap up your case.
                </p>
            </div>

            {banner && (
                <div
                    className={`${styles.banner} ${banner.type === 'success' ? styles.bannerSuccess : styles.bannerError}`}
                >
                    {banner.message}
                </div>
            )}

            {!hasCases && (
                <div className={styles.emptyState}>
                    You do not have any treatment cases yet. Start with a treatment plan to unlock post-treatment tools.
                </div>
            )}

            {hasCases && (
                <>
                    <section className={styles.gridTwo}>
                        <div className={styles.sectionCard}>
                            <div className={styles.sectionHeader}>
                                <Star className="text-yellow-500" />
                                <div>
                                    <h2 className={styles.sectionTitle}>Feedback & Reviews</h2>
                                    <p className={styles.sectionDescription}>Rate your hospital experience and our care team.</p>
                                </div>
                            </div>

                            <form
                                className={styles.formGrid}
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    if (!feedbackForm.caseId) {
                                        setBanner({ type: 'error', message: 'Please pick a case for your feedback.' });
                                        return;
                                    }
                                    handleRequest(
                                        '/api/patient/post-treatment/feedback',
                                        'POST',
                                        feedbackForm,
                                        'Thanks for sharing your feedback!',
                                        'feedback',
                                        () => setFeedbackForm((prev) => ({ ...prev, comment: '' })),
                                    );
                                }}
                            >
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Case</label>
                                    <select
                                        className={styles.select}
                                        value={feedbackForm.caseId}
                                        onChange={(event) =>
                                            setFeedbackForm((prev) => ({ ...prev, caseId: event.target.value }))
                                        }
                                    >
                                        {renderCaseOptions()}
                                    </select>
                                </div>

                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Hospital Experience</label>
                                    <select
                                        className={styles.select}
                                        value={feedbackForm.ratingHospital}
                                        onChange={(event) =>
                                            setFeedbackForm((prev) => ({
                                                ...prev,
                                                ratingHospital: Number(event.target.value),
                                            }))
                                        }
                                    >
                                        {ratingScale.map((rating) => (
                                            <option key={`hospital-${rating}`} value={rating}>
                                                {rating} / 5
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className={styles.formGroup}>
                                    <label className={styles.label}>AstraVeda Global Care Support</label>
                                    <select
                                        className={styles.select}
                                        value={feedbackForm.ratingService}
                                        onChange={(event) =>
                                            setFeedbackForm((prev) => ({
                                                ...prev,
                                                ratingService: Number(event.target.value),
                                            }))
                                        }
                                    >
                                        {ratingScale.map((rating) => (
                                            <option key={`service-${rating}`} value={rating}>
                                                {rating} / 5
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Comments</label>
                                    <textarea
                                        className={styles.textarea}
                                        placeholder="Share highlights, suggestions, or concerns..."
                                        value={feedbackForm.comment}
                                        onChange={(event) =>
                                            setFeedbackForm((prev) => ({ ...prev, comment: event.target.value }))
                                        }
                                    />
                                </div>

                                <label className={styles.checkboxRow}>
                                    <input
                                        type="checkbox"
                                        checked={feedbackForm.wouldRecommend}
                                        onChange={(event) =>
                                            setFeedbackForm((prev) => ({
                                                ...prev,
                                                wouldRecommend: event.target.checked,
                                            }))
                                        }
                                    />
                                    I would recommend this hospital/service to others
                                </label>

                                <label className={styles.checkboxRow}>
                                    <input
                                        type="checkbox"
                                        checked={feedbackForm.consentToPublish}
                                        onChange={(event) =>
                                            setFeedbackForm((prev) => ({
                                                ...prev,
                                                consentToPublish: event.target.checked,
                                            }))
                                        }
                                    />
                                    I allow AstraVeda Global Care to use this feedback as a testimonial
                                </label>

                                <button
                                    type="submit"
                                    className={styles.buttonPrimary}
                                    disabled={actionLoading === 'feedback'}
                                >
                                    {actionLoading === 'feedback' ? 'Saving...' : 'Submit Feedback'}
                                </button>
                            </form>

                            <div>
                                <h3 className={styles.sectionTitle}>Past Reviews</h3>
                                {data?.reviews?.length ? (
                                    <div className={styles.list}>
                                        {data.reviews.map((review) => (
                                            <div key={review.id} className={styles.listItem}>
                                                <div className={styles.listTitle}>
                                                    {review.case.treatmentType || 'Treatment'} —{' '}
                                                    {review.case.destinationCity || 'Destination'}
                                                </div>
                                                <div className={styles.listMeta}>
                                                    Submitted on {new Date(review.createdAt).toLocaleDateString()}
                                                </div>
                                                <div className={styles.statsRow}>
                                                    <div className={styles.badge}>Hospital {review.ratingHospital}/5</div>
                                                    <div className={styles.badge}>Service {review.ratingService}/5</div>
                                                    {review.wouldRecommend && <div className={styles.badge}>Would recommend</div>}
                                                    {review.consentToPublish && <div className={styles.badge}>Publishable</div>}
                                                </div>
                                                {review.comment && (
                                                    <p className={styles.sectionDescription}>{review.comment}</p>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className={styles.emptyState}>No feedback submitted yet.</div>
                                )}
                            </div>
                        </div>

                        <div className={styles.sectionCard}>
                            <div className={styles.sectionHeader}>
                                <MessageSquareQuote className="text-rose-500" />
                                <div>
                                    <h2 className={styles.sectionTitle}>Patient Story</h2>
                                    <p className={styles.sectionDescription}>
                                        Share your journey as a testimonial and inspire other patients.
                                    </p>
                                </div>
                            </div>

                            <form
                                className={styles.formGrid}
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    if (!testimonialForm.caseId) {
                                        setBanner({ type: 'error', message: 'Please pick a case for your story.' });
                                        return;
                                    }
                                    handleRequest(
                                        '/api/patient/post-treatment/testimonials',
                                        'POST',
                                        testimonialForm,
                                        'Thanks for telling your story! Our team will review it shortly.',
                                        'testimonial',
                                        () =>
                                            setTestimonialForm((prev) => ({
                                                ...prev,
                                                title: '',
                                                story: '',
                                                mediaUrl: '',
                                            })),
                                    );
                                }}
                            >
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Case</label>
                                    <select
                                        className={styles.select}
                                        value={testimonialForm.caseId}
                                        onChange={(event) =>
                                            setTestimonialForm((prev) => ({ ...prev, caseId: event.target.value }))
                                        }
                                    >
                                        {renderCaseOptions()}
                                    </select>
                                </div>

                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Headline</label>
                                    <input
                                        className={styles.input}
                                        placeholder="Example: Life-changing spine surgery journey"
                                        value={testimonialForm.title}
                                        onChange={(event) =>
                                            setTestimonialForm((prev) => ({ ...prev, title: event.target.value }))
                                        }
                                    />
                                </div>

                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Story</label>
                                    <textarea
                                        className={styles.textarea}
                                        placeholder="Walk us through your diagnosis, treatment, and recovery..."
                                        value={testimonialForm.story}
                                        onChange={(event) =>
                                            setTestimonialForm((prev) => ({ ...prev, story: event.target.value }))
                                        }
                                    />
                                </div>

                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Photo or Video URL (optional)</label>
                                    <input
                                        className={styles.input}
                                        placeholder="https://..."
                                        value={testimonialForm.mediaUrl}
                                        onChange={(event) =>
                                            setTestimonialForm((prev) => ({ ...prev, mediaUrl: event.target.value }))
                                        }
                                    />
                                </div>

                                <label className={styles.checkboxRow}>
                                    <input
                                        type="checkbox"
                                        checked={testimonialForm.consentToPublish}
                                        onChange={(event) =>
                                            setTestimonialForm((prev) => ({
                                                ...prev,
                                                consentToPublish: event.target.checked,
                                            }))
                                        }
                                    />
                                    I give AstraVeda Global Care permission to publish this story
                                </label>

                                <button
                                    type="submit"
                                    className={styles.buttonPrimary}
                                    disabled={actionLoading === 'testimonial'}
                                >
                                    {actionLoading === 'testimonial' ? 'Submitting...' : 'Share Story'}
                                </button>
                            </form>

                            <div>
                                <h3 className={styles.sectionTitle}>Your Submissions</h3>
                                {data?.testimonials?.length ? (
                                    <div className={styles.list}>
                                        {data.testimonials.map((testimonial) => (
                                            <div key={testimonial.id} className={styles.listItem}>
                                                <div className={styles.listTitle}>{testimonial.title}</div>
                                                <div className={styles.listMeta}>
                                                    {testimonial.case.treatmentType || 'Treatment'} •{' '}
                                                    {testimonial.case.destinationCity || 'Destination'} •{' '}
                                                    {testimonial.status}
                                                </div>
                                                <p className={styles.sectionDescription}>{testimonial.story}</p>
                                                {testimonial.mediaUrl && (
                                                    <a
                                                        href={testimonial.mediaUrl}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className={styles.buttonGhost}
                                                    >
                                                        View Media
                                                    </a>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className={styles.emptyState}>No testimonials submitted yet.</div>
                                )}
                            </div>
                        </div>
                    </section>

                    <section className={styles.gridTwo}>
                        <div className={styles.sectionCard}>
                            <div className={styles.sectionHeader}>
                                <Share2 className="text-emerald-500" />
                                <div>
                                    <h2 className={styles.sectionTitle}>Referral Rewards</h2>
                                    <p className={styles.sectionDescription}>
                                        Invite friends to AstraVeda Global Care and earn loyalty rewards.
                                    </p>
                                </div>
                            </div>

                            <div className={styles.formGrid}>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Your Referral Code</label>
                                    <input
                                        className={styles.input}
                                        value={data?.referral?.code || ''}
                                        readOnly
                                        onFocus={(event) => event.currentTarget.select()}
                                    />
                                </div>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Share Link</label>
                                    <div className={styles.shareRow}>
                                        <input
                                            className={styles.input}
                                            value={data?.referral?.shareUrl || ''}
                                            readOnly
                                            onFocus={(event) => event.currentTarget.select()}
                                        />
                                        <button type="button" className={styles.buttonGhost} onClick={handleCopyReferral}>
                                            <Copy className="w-4 h-4" />
                                            Copy
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div className={styles.statsRow}>
                                <div className={styles.statBubble}>
                                    <div className={styles.statLabel}>Total Referrals</div>
                                    <div className={styles.statValue}>{data?.referral?.totalReferrals || 0}</div>
                                </div>
                                <div className={styles.statBubble}>
                                    <div className={styles.statLabel}>Completed</div>
                                    <div className={styles.statValue}>{data?.referral?.completedReferrals || 0}</div>
                                </div>
                                <div className={styles.statBubble}>
                                    <div className={styles.statLabel}>Rewards</div>
                                    <div className={styles.statValue}>
                                        ₹{data?.referral?.totalRewards?.toLocaleString() || 0}
                                    </div>
                                </div>
                            </div>

                            <div>
                                <h3 className={styles.sectionTitle}>Referral Activity</h3>
                                {data?.referral?.activity?.length ? (
                                    <div className={styles.list}>
                                        {data.referral.activity.map((ref) => (
                                            <div key={ref.id} className={styles.listItem}>
                                                <div className={styles.listTitle}>{ref.status}</div>
                                                <div className={styles.listMeta}>
                                                    {new Date(ref.createdAt).toLocaleDateString()} • Reward ₹
                                                    {ref.reward}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className={styles.emptyState}>No referrals yet.</div>
                                )}
                            </div>
                        </div>

                        <div className={styles.sectionCard}>
                            <div className={styles.sectionHeader}>
                                <FileArchive className="text-indigo-500" />
                                <div>
                                    <h2 className={styles.sectionTitle}>Medical Records Archive</h2>
                                    <p className={styles.sectionDescription}>Store discharge summaries and vital documents.</p>
                                </div>
                            </div>

                            <form
                                className={styles.formGrid}
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    if (!archiveForm.caseId || !archiveForm.title) {
                                        setBanner({
                                            type: 'error',
                                            message: 'Please select a case and give the record a title.',
                                        });
                                        return;
                                    }
                                    handleRequest(
                                        '/api/patient/post-treatment/archives',
                                        'POST',
                                        archiveForm,
                                        'Record archived for long-term access.',
                                        'archive',
                                        () =>
                                            setArchiveForm((prev) => ({
                                                ...prev,
                                                title: '',
                                                description: '',
                                                documentUrl: '',
                                                category: '',
                                                retentionPeriod: '',
                                            })),
                                    );
                                }}
                            >
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Case</label>
                                    <select
                                        className={styles.select}
                                        value={archiveForm.caseId}
                                        onChange={(event) =>
                                            setArchiveForm((prev) => ({ ...prev, caseId: event.target.value }))
                                        }
                                    >
                                        {renderCaseOptions()}
                                    </select>
                                </div>

                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Record Title</label>
                                    <input
                                        className={styles.input}
                                        placeholder="Discharge Summary, MRI, etc."
                                        value={archiveForm.title}
                                        onChange={(event) =>
                                            setArchiveForm((prev) => ({ ...prev, title: event.target.value }))
                                        }
                                    />
                                </div>

                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Category</label>
                                    <input
                                        className={styles.input}
                                        placeholder="Lab Report, Imaging, Billing..."
                                        value={archiveForm.category}
                                        onChange={(event) =>
                                            setArchiveForm((prev) => ({ ...prev, category: event.target.value }))
                                        }
                                    />
                                </div>

                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Document URL</label>
                                    <input
                                        className={styles.input}
                                        placeholder="https://secure-storage/record.pdf"
                                        value={archiveForm.documentUrl}
                                        onChange={(event) =>
                                            setArchiveForm((prev) => ({ ...prev, documentUrl: event.target.value }))
                                        }
                                    />
                                </div>

                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Retention (e.g., 7 years)</label>
                                    <input
                                        className={styles.input}
                                        value={archiveForm.retentionPeriod}
                                        onChange={(event) =>
                                            setArchiveForm((prev) => ({ ...prev, retentionPeriod: event.target.value }))
                                        }
                                    />
                                </div>

                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Notes</label>
                                    <textarea
                                        className={styles.textarea}
                                        value={archiveForm.description}
                                        onChange={(event) =>
                                            setArchiveForm((prev) => ({ ...prev, description: event.target.value }))
                                        }
                                    />
                                </div>

                                <button
                                    type="submit"
                                    className={styles.buttonPrimary}
                                    disabled={actionLoading === 'archive'}
                                >
                                    {actionLoading === 'archive' ? 'Saving...' : 'Archive Record'}
                                </button>
                            </form>

                            <div>
                                <h3 className={styles.sectionTitle}>Archived Records</h3>
                                {data?.archives?.length ? (
                                    <div className={styles.list}>
                                        {data.archives.map((record) => (
                                            <div key={record.id} className={styles.listItem}>
                                                <div className={styles.listTitle}>{record.title}</div>
                                                <div className={styles.listMeta}>
                                                    {record.case.treatmentType || 'Treatment'} •{' '}
                                                    {new Date(record.createdAt).toLocaleDateString()}
                                                </div>
                                                <div className={styles.statsRow}>
                                                    {record.category && <span className={styles.badge}>{record.category}</span>}
                                                    {record.retentionPeriod && (
                                                        <span className={styles.badge}>
                                                            Retain {record.retentionPeriod}
                                                        </span>
                                                    )}
                                                </div>
                                                {record.documentUrl && (
                                                    <a
                                                        href={record.documentUrl}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className={styles.buttonGhost}
                                                    >
                                                        <FileText className="w-4 h-4" />
                                                        Open File
                                                    </a>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className={styles.emptyState}>No archived records yet.</div>
                                )}
                            </div>
                        </div>
                    </section>

                    <section className={styles.gridTwo}>
                        <div className={styles.sectionCard}>
                            <div className={styles.sectionHeader}>
                                <CalendarClock className="text-sky-500" />
                                <div>
                                    <h2 className={styles.sectionTitle}>Revisit Planning</h2>
                                    <p className={styles.sectionDescription}>Request future check-ins or follow-up trips.</p>
                                </div>
                            </div>

                            <form
                                className={styles.formGrid}
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    if (!revisitForm.caseId) {
                                        setBanner({ type: 'error', message: 'Please choose a case.' });
                                        return;
                                    }
                                    handleRequest(
                                        '/api/patient/post-treatment/revisit-plan',
                                        'POST',
                                        revisitForm,
                                        'Revisit request logged. Our care team will review it.',
                                        'revisit',
                                        () =>
                                            setRevisitForm((prev) => ({
                                                ...prev,
                                                preferredDate: '',
                                                notes: '',
                                                travelNeeds: '',
                                            })),
                                    );
                                }}
                            >
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Case</label>
                                    <select
                                        className={styles.select}
                                        value={revisitForm.caseId}
                                        onChange={(event) =>
                                            setRevisitForm((prev) => ({ ...prev, caseId: event.target.value }))
                                        }
                                    >
                                        {renderCaseOptions()}
                                    </select>
                                </div>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Preferred Date</label>
                                    <input
                                        type="date"
                                        className={styles.input}
                                        value={revisitForm.preferredDate}
                                        onChange={(event) =>
                                            setRevisitForm((prev) => ({ ...prev, preferredDate: event.target.value }))
                                        }
                                    />
                                </div>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Visit Goals</label>
                                    <textarea
                                        className={styles.textarea}
                                        placeholder="Describe symptoms, tests, doctors you wish to meet..."
                                        value={revisitForm.notes}
                                        onChange={(event) =>
                                            setRevisitForm((prev) => ({ ...prev, notes: event.target.value }))
                                        }
                                    />
                                </div>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Travel Needs</label>
                                    <textarea
                                        className={styles.textarea}
                                        placeholder="Flights, hotels, interpreters..."
                                        value={revisitForm.travelNeeds}
                                        onChange={(event) =>
                                            setRevisitForm((prev) => ({ ...prev, travelNeeds: event.target.value }))
                                        }
                                    />
                                </div>
                                <button
                                    type="submit"
                                    className={styles.buttonPrimary}
                                    disabled={actionLoading === 'revisit'}
                                >
                                    {actionLoading === 'revisit' ? 'Requesting...' : 'Submit Revisit Request'}
                                </button>
                            </form>

                            <div>
                                <h3 className={styles.sectionTitle}>Revisit Plans</h3>
                                {data?.revisitPlans?.length ? (
                                    <div className={styles.list}>
                                        {data.revisitPlans.map((plan) => (
                                            <div key={plan.id} className={styles.listItem}>
                                                <div className={styles.listTitle}>
                                                    {plan.case.treatmentType || 'Treatment'} — {plan.status}
                                                </div>
                                                {plan.preferredDate && (
                                                    <div className={styles.listMeta}>
                                                        Preferred: {new Date(plan.preferredDate).toLocaleDateString()}
                                                    </div>
                                                )}
                                                {plan.notes && <p className={styles.sectionDescription}>{plan.notes}</p>}
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className={styles.emptyState}>No revisit plans yet.</div>
                                )}
                            </div>
                        </div>

                        <div className={styles.sectionCard}>
                            <div className={styles.sectionHeader}>
                                <ShieldCheck className="text-teal-500" />
                                <div>
                                    <h2 className={styles.sectionTitle}>Insurance Claims</h2>
                                    <p className={styles.sectionDescription}>
                                        Track and submit insurance paperwork for reimbursements.
                                    </p>
                                </div>
                            </div>

                            <form
                                className={styles.formGrid}
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    if (!insuranceForm.caseId) {
                                        setBanner({ type: 'error', message: 'Please choose a case.' });
                                        return;
                                    }
                                    handleRequest(
                                        '/api/patient/post-treatment/insurance-claims',
                                        'POST',
                                        {
                                            ...insuranceForm,
                                            amountClaimed: insuranceForm.amountClaimed
                                                ? Number(insuranceForm.amountClaimed)
                                                : undefined,
                                        },
                                        'Insurance claim recorded. Our billing desk will validate it.',
                                        'insurance',
                                        () =>
                                            setInsuranceForm((prev) => ({
                                                ...prev,
                                                providerName: '',
                                                policyNumber: '',
                                                claimNumber: '',
                                                amountClaimed: '',
                                                contactEmail: '',
                                                notes: '',
                                            })),
                                    );
                                }}
                            >
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Case</label>
                                    <select
                                        className={styles.select}
                                        value={insuranceForm.caseId}
                                        onChange={(event) =>
                                            setInsuranceForm((prev) => ({ ...prev, caseId: event.target.value }))
                                        }
                                    >
                                        {renderCaseOptions()}
                                    </select>
                                </div>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Insurance Provider</label>
                                    <input
                                        className={styles.input}
                                        value={insuranceForm.providerName}
                                        onChange={(event) =>
                                            setInsuranceForm((prev) => ({ ...prev, providerName: event.target.value }))
                                        }
                                    />
                                </div>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Policy Number</label>
                                    <input
                                        className={styles.input}
                                        value={insuranceForm.policyNumber}
                                        onChange={(event) =>
                                            setInsuranceForm((prev) => ({ ...prev, policyNumber: event.target.value }))
                                        }
                                    />
                                </div>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Claim Number</label>
                                    <input
                                        className={styles.input}
                                        value={insuranceForm.claimNumber}
                                        onChange={(event) =>
                                            setInsuranceForm((prev) => ({ ...prev, claimNumber: event.target.value }))
                                        }
                                    />
                                </div>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Claim Amount (USD)</label>
                                    <input
                                        className={styles.input}
                                        type="number"
                                        min="0"
                                        value={insuranceForm.amountClaimed}
                                        onChange={(event) =>
                                            setInsuranceForm((prev) => ({ ...prev, amountClaimed: event.target.value }))
                                        }
                                    />
                                </div>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Contact Email</label>
                                    <input
                                        className={styles.input}
                                        type="email"
                                        value={insuranceForm.contactEmail}
                                        onChange={(event) =>
                                            setInsuranceForm((prev) => ({ ...prev, contactEmail: event.target.value }))
                                        }
                                    />
                                </div>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Notes</label>
                                    <textarea
                                        className={styles.textarea}
                                        value={insuranceForm.notes}
                                        onChange={(event) =>
                                            setInsuranceForm((prev) => ({ ...prev, notes: event.target.value }))
                                        }
                                    />
                                </div>
                                <button
                                    type="submit"
                                    className={styles.buttonPrimary}
                                    disabled={actionLoading === 'insurance'}
                                >
                                    {actionLoading === 'insurance' ? 'Submitting...' : 'Submit Claim'}
                                </button>
                            </form>

                            <div className={styles.tableWrapper}>
                                <table className={styles.table}>
                                    <thead>
                                        <tr>
                                            <th>Case</th>
                                            <th>Provider</th>
                                            <th>Status</th>
                                            <th>Claimed</th>
                                            <th>Submitted</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {data?.insuranceClaims?.length ? (
                                            data.insuranceClaims.map((claim) => (
                                                <tr key={claim.id}>
                                                    <td>{claim.case.treatmentType || 'Treatment'}</td>
                                                    <td>{claim.providerName || '—'}</td>
                                                    <td>{claim.status}</td>
                                                    <td>{claim.amountClaimed ? `$${claim.amountClaimed.toFixed(2)}` : '—'}</td>
                                                    <td>
                                                        {claim.submittedAt
                                                            ? new Date(claim.submittedAt).toLocaleDateString()
                                                            : '—'}
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan={5} className={styles.emptyState}>
                                                    No insurance claims filed yet.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </section>

                    <section className={styles.gridTwo}>
                        <div className={styles.sectionCard}>
                            <div className={styles.sectionHeader}>
                                <Receipt className="text-amber-500" />
                                <div>
                                    <h2 className={styles.sectionTitle}>Tax Documents</h2>
                                    <p className={styles.sectionDescription}>
                                        Request medical invoices for reimbursement or tax deduction purposes.
                                    </p>
                                </div>
                            </div>

                            <form
                                className={styles.formGrid}
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    if (!taxForm.caseId || !taxForm.fiscalYear) {
                                        setBanner({ type: 'error', message: 'Case and fiscal year are mandatory.' });
                                        return;
                                    }
                                    handleRequest(
                                        '/api/patient/post-treatment/tax-documents',
                                        'POST',
                                        taxForm,
                                        'Tax document request submitted.',
                                        'tax',
                                        () =>
                                            setTaxForm((prev) => ({
                                                ...prev,
                                                fiscalYear: '',
                                                description: '',
                                            })),
                                    );
                                }}
                            >
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Case</label>
                                    <select
                                        className={styles.select}
                                        value={taxForm.caseId}
                                        onChange={(event) => setTaxForm((prev) => ({ ...prev, caseId: event.target.value }))}
                                    >
                                        {renderCaseOptions()}
                                    </select>
                                </div>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Fiscal Year</label>
                                    <input
                                        className={styles.input}
                                        placeholder="2024-2025"
                                        value={taxForm.fiscalYear}
                                        onChange={(event) =>
                                            setTaxForm((prev) => ({ ...prev, fiscalYear: event.target.value }))
                                        }
                                    />
                                </div>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Notes</label>
                                    <textarea
                                        className={styles.textarea}
                                        placeholder="Describe which receipts or certificates you need."
                                        value={taxForm.description}
                                        onChange={(event) =>
                                            setTaxForm((prev) => ({ ...prev, description: event.target.value }))
                                        }
                                    />
                                </div>
                                <button type="submit" className={styles.buttonPrimary} disabled={actionLoading === 'tax'}>
                                    {actionLoading === 'tax' ? 'Requesting...' : 'Request Documents'}
                                </button>
                            </form>

                            <div className={styles.tableWrapper}>
                                <table className={styles.table}>
                                    <thead>
                                        <tr>
                                            <th>Case</th>
                                            <th>Fiscal Year</th>
                                            <th>Status</th>
                                            <th>Requested On</th>
                                            <th>File</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {data?.taxDocuments?.length ? (
                                            data.taxDocuments.map((doc) => (
                                                <tr key={doc.id}>
                                                    <td>{doc.case.treatmentType || 'Treatment'}</td>
                                                    <td>{doc.fiscalYear}</td>
                                                    <td>{doc.status}</td>
                                                    <td>{new Date(doc.requestedAt).toLocaleDateString()}</td>
                                                    <td>
                                                        {doc.documentUrl ? (
                                                            <a href={doc.documentUrl} target="_blank" rel="noreferrer">
                                                                Download
                                                            </a>
                                                        ) : (
                                                            'Pending'
                                                        )}
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan={5} className={styles.emptyState}>
                                                    No tax document requests yet.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <div className={styles.sectionCard}>
                            <div className={styles.sectionHeader}>
                                <ClipboardCheck className="text-violet-500" />
                                <div>
                                    <h2 className={styles.sectionTitle}>Case Closure</h2>
                                    <p className={styles.sectionDescription}>Review final documents and close your case formally.</p>
                                </div>
                            </div>

                            {data?.caseClosures?.length ? (
                                <div className={styles.list}>
                                    {data.caseClosures.map((closure) => (
                                        <div key={closure.id} className={styles.listItem}>
                                            <div className={styles.listTitle}>
                                                {closure.case.treatmentType || 'Treatment'} — {closure.status}
                                            </div>
                                            <div className={styles.listMeta}>
                                                Closed on{' '}
                                                {closure.closedAt
                                                    ? new Date(closure.closedAt).toLocaleDateString()
                                                    : 'Awaiting closure'}
                                            </div>
                                            {closure.summary && (
                                                <p className={styles.sectionDescription}>{closure.summary}</p>
                                            )}
                                            {closure.documents?.length ? (
                                                <div className={styles.statsRow}>
                                                    {closure.documents.map((doc: any, index: number) => (
                                                        <a
                                                            key={`${closure.id}-${index}`}
                                                            href={doc.url}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className={styles.buttonGhost}
                                                        >
                                                            <FileText className="w-4 h-4" />
                                                            {doc.name || 'Document'}
                                                        </a>
                                                    ))}
                                                </div>
                                            ) : null}
                                            {!closure.patientAcknowledged && (
                                                <button
                                                    type="button"
                                                    className={styles.buttonPrimary}
                                                    disabled={actionLoading === `closure-${closure.caseId}`}
                                                    onClick={() =>
                                                        handleRequest(
                                                            '/api/patient/post-treatment/closure',
                                                            'PATCH',
                                                            { caseId: closure.caseId },
                                                            'Case marked as closed. Thank you!',
                                                            `closure-${closure.caseId}`,
                                                        )
                                                    }
                                                >
                                                    {actionLoading === `closure-${closure.caseId}`
                                                        ? 'Confirming...'
                                                        : 'Acknowledge Closure'}
                                                </button>
                                            )}
                                            {closure.patientAcknowledged && (
                                                <div className={styles.statsRow}>
                                                    <div className={styles.badge}>
                                                        <CheckCircle2 className="w-4 h-4" /> Acknowledged
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className={styles.emptyState}>
                                    No cases have been closed yet. Once your treatment concludes, documents will appear here.
                                </div>
                            )}
                        </div>
                    </section>
                </>
            )}
        </DashboardLayout>
    );
}

