'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import styles from '../cases.module.css';
import { DocumentUploader } from '@/components/documents/DocumentUploader';
import { DocumentList } from '@/components/documents/DocumentList';
import { CaseTimeline } from '@/components/dashboard/CaseTimeline';
import { UnifiedTimeline } from '@/components/dashboard/UnifiedTimeline';
import StatusBadge from '@/components/dashboard/StatusBadge';
import { getCaseUnifiedStatus } from '@/lib/case-status';
import DuplicateManager from '@/components/admin/DuplicateManager';
import CaseCompliance from '@/components/admin/CaseCompliance';
import MedicalOpinionsSection from '@/components/admin/MedicalOpinionsSection';
import TravelCoordinationSection from '@/components/admin/TravelCoordinationSection';
import PerformanceRankedHospitals from '@/components/admin/PerformanceRankedHospitals';
import CaseExportButton from '@/components/admin/CaseExportButton';
import ManualActivityLogModal from '@/components/admin/ManualActivityLogModal';
import AdminMessaging from '@/components/admin/AdminMessaging';
import { History, Plus, StickyNote } from 'lucide-react';

export default function CaseDetailPage() {
    const params = useParams();
    const [caseData, setCaseData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');
    const [showDeclineModal, setShowDeclineModal] = useState(false);
    const [showLogActivityModal, setShowLogActivityModal] = useState(false);
    const [declineAssignmentId, setDeclineAssignmentId] = useState<string | null>(null);
    const [declineReason, setDeclineReason] = useState('');
    const [saving, setSaving] = useState(false);

    const [medicalInfo, setMedicalInfo] = useState('');
    const [newTaskTitle, setNewTaskTitle] = useState('');
    const [newTaskDate, setNewTaskDate] = useState('');

    const [hospitals, setHospitals] = useState<any[]>([]);
    const [quoteForm, setQuoteForm] = useState({
        hospitalId: '',
        procedureName: '',
        costMin: '',
        costMax: '',
        currency: 'USD',
        isRecommended: false
    });

    const [paymentForm, setPaymentForm] = useState({
        amount: '',
        currency: 'USD',
        label: '',
        type: 'booking_advance',
        description: ''
    });
    const [assignmentForm, setAssignmentForm] = useState({
        hospitalId: '',
        instructions: '',
        dueDate: ''
    });
    const [assigning, setAssigning] = useState(false);
    const [moderating, setModerating] = useState<string | null>(null);

    useEffect(() => {
        if (params.id) {
            fetchCaseDetails();
            fetchHospitals();
        }
    }, [params.id]);

    const fetchHospitals = async () => {
        try {
            const res = await fetch('/api/admin/hospitals');
            const data = await res.json();
            setHospitals(data.hospitals || []);
        } catch (error) {
            console.error('Error fetching hospitals:', error);
        }
    };

    const fetchCaseDetails = async () => {
        try {
            const res = await fetch(`/api/admin/cases/${params.id}`);
            const data = await res.json();
            setCaseData(data.case);
            // Initialize medical info state
            if (data.case?.medicalInfo?.description) {
                setMedicalInfo(data.case.medicalInfo.description);
            }
        } catch (error) {
            console.error('Error fetching case details:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = async (newStatus: string) => {
        try {
            const res = await fetch(`/api/admin/cases/${params.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus }),
            });
            if (res.ok) {
                fetchCaseDetails();
            }
        } catch (error) {
            console.error('Error updating status:', error);
        }
    };

    const saveMedicalInfo = async () => {
        setSaving(true);
        try {
            const res = await fetch(`/api/admin/cases/${params.id}/medical`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ description: medicalInfo }),
            });
            if (res.ok) {
                fetchCaseDetails();
                alert('Medical info saved');
            }
        } catch (error) {
            console.error('Error saving medical info:', error);
        } finally {
            setSaving(false);
        }
    };

    const addTask = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newTaskTitle) return;

        try {
            const res = await fetch(`/api/admin/cases/${params.id}/tasks`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    title: newTaskTitle,
                    dueDate: newTaskDate,
                }),
            });
            if (res.ok) {
                setNewTaskTitle('');
                setNewTaskDate('');
                fetchCaseDetails();
            }
        } catch (error) {
            console.error('Error adding task:', error);
        }
    };

    const toggleTask = async (taskId: string, currentStatus: string) => {
        const newStatus = currentStatus === 'DONE' ? 'PENDING' : 'DONE';
        try {
            const res = await fetch(`/api/admin/cases/${params.id}/tasks`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ taskId, status: newStatus }),
            });
            if (res.ok) {
                fetchCaseDetails();
            }
        } catch (error) {
            console.error('Error updating task:', error);
        }
    };

    const generateQuote = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await fetch(`/api/admin/cases/${params.id}/quotes`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(quoteForm),
            });
            if (res.ok) {
                setQuoteForm({
                    hospitalId: '',
                    procedureName: '',
                    costMin: '',
                    costMax: '',
                    currency: 'USD',
                    isRecommended: false
                });
                fetchCaseDetails();
                alert('Quote generated successfully');
            }
        } catch (error) {
            console.error('Error generating quote:', error);
        }
    };

    const requestPayment = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await fetch(`/api/admin/cases/${params.id}/payments`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(paymentForm),
            });
            if (res.ok) {
                setPaymentForm({
                    amount: '',
                    currency: 'USD',
                    label: '',
                    type: 'booking_advance',
                    description: ''
                });
                fetchCaseDetails();
                alert('Payment request created');
            }
        } catch (error) {
            console.error('Error requesting payment:', error);
        }
    };

    const assignHospital = async () => {
        if (!assignmentForm.hospitalId) return;
        setAssigning(true);
        try {
            const res = await fetch(`/api/admin/cases/${params.id}/hospitals`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(assignmentForm),
            });
            if (res.ok) {
                setAssignmentForm({
                    hospitalId: '',
                    instructions: '',
                    dueDate: ''
                });
                fetchCaseDetails();
                alert('Hospital assigned successfully');
            } else {
                const payload = await res.json().catch(() => ({}));
                alert(payload.error || 'Unable to assign hospital');
            }
        } catch (error) {
            console.error('Error assigning hospital:', error);
        } finally {
            setAssigning(false);
        }
    };

    const simulatePayment = async (paymentId: string) => {
        if (!confirm('Simulate successful payment?')) return;
        try {
            const res = await fetch(`/api/admin/cases/${params.id}/payments`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ paymentId, status: 'SUCCESS' }),
            });
            if (res.ok) {
                fetchCaseDetails();
            }
        } catch (error) {
            console.error('Error simulating payment:', error);
        }
    };

    const handleToggleOverride = async (override: boolean) => {
        if (!caseData?.patientId) return;
        try {
            const res = await fetch(`/api/admin/users/${caseData.patientId}/override`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ override }),
            });
            if (res.ok) {
                fetchCaseDetails();
            } else {
                const data = await res.json();
                alert(data.error || 'Failed to toggle override');
            }
        } catch (error) {
            console.error('Error in override toggle:', error);
        }
    };

    const handleModerate = async (type: 'ASSIGNMENT' | 'QUOTE', targetId: string, action: 'APPROVE' | 'REJECT' | 'REVISE', reason?: string) => {
        setModerating(targetId);
        try {
            const res = await fetch(`/api/admin/cases/${params.id}/moderation`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ type, targetId, action, reason }),
            });
            if (res.ok) {
                fetchCaseDetails();
            } else {
                const data = await res.json();
                alert(data.error || 'Moderation failed');
            }
        } catch (error) {
            console.error('Error in moderation:', error);
        } finally {
            setModerating(null);
        }
    };

    const handleIntervention = async (action: string, data: any) => {
        if (!confirm(`Are you sure you want to proceed with: ${action}?`)) return;
        setSaving(true);
        try {
            const res = await fetch(`/api/admin/cases/${params.id}/intervention`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action, ...data }),
            });
            if (res.ok) {
                fetchCaseDetails();
                alert('Action executed successfully');
            } else {
                const err = await res.json();
                alert(err.error || 'Intervention failed');
            }
        } catch (error) {
            console.error('Error in intervention:', error);
        } finally {
            setSaving(false);
        }
    };

    const handleDeclineAssignment = async () => {
        if (!declineAssignmentId) return;
        try {
            const res = await fetch(`/api/admin/cases/${params.id}/assignments/${declineAssignmentId}/decline`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ reason: declineReason }),
            });
            if (res.ok) {
                fetchCaseDetails();
                setShowDeclineModal(false);
                setDeclineAssignmentId(null);
                setDeclineReason('');
            } else {
                const data = await res.json();
                alert(data.error || 'Failed to decline assignment');
            }
        } catch (error) {
            console.error('Error declining assignment:', error);
        }
    };

    if (loading) {
        return (
            <div className={styles.loading}>Loading case details...</div>
        );
    }

    if (!caseData) {
        return (
            <div className={styles.loading}>Case not found</div>
        );
    }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div className={styles.title}>
                    <h1>{caseData.patient?.name}</h1>
                    <p className="text-sm text-gray-500 mb-1">
                        Case ID: {caseData.referenceNumber || caseData.id.slice(0, 8).toUpperCase()}
                    </p>
                    <p className={styles.subtitle}>
                        {caseData.treatmentType} • {caseData.destinationCity}
                    </p>
                    <div style={{ marginTop: '0.5rem' }}>
                        <StatusBadge status={getCaseUnifiedStatus(caseData)} />
                    </div>
                </div>
                {caseData.profileValidation?.isOverridden && (
                    <span className={styles.overriddenBadge}>Admin Overridden</span>
                )}
                <div className={styles.headerControls}>
                    <select
                        value={caseData.status}
                        onChange={(e) => handleStatusChange(e.target.value)}
                        className={styles.statusSelect}
                    >
                        <option value="PENDING_REVIEW">Pending Review</option>
                        <option value="NEW">New</option>
                        <option value="ACTIVE">Active</option>
                        <option value="QUOTE_SHARED">Quote Shared</option>
                        <option value="CLOSED">Closed</option>
                    </select>
                </div>
            </div>

            {/* Profile Completeness Warning */}
            {caseData.profileValidation && !caseData.profileValidation.isValid && (
                <div className={styles.profileWarning}>
                    <div className={styles.profileWarningHeader}>
                        <div className={styles.warningTitle}>
                            <span className={styles.warningIcon}>⚠️</span>
                            Incomplete Patient Profile
                        </div>
                        {caseData.profileValidation.isOverridden && (
                            <span className={styles.overriddenBadge}>Requirements Bypassed by Admin</span>
                        )}
                    </div>
                    <div className={styles.warningContent}>
                        This patient's profile is missing mandatory information.
                        <strong> Hospital assignment is restricted</strong> until these requirements are met.
                    </div>
                    <div className={styles.missingList}>
                        {caseData.profileValidation.missingFields.map((field: string) => (
                            <span key={field} className={styles.missingTag}>
                                {field}
                            </span>
                        ))}
                    </div>
                    <div className={styles.overrideSection}>
                        <label className={`${styles.overrideToggle} ${caseData.profileValidation.isOverridden ? styles.overrideActive : ''}`}>
                            <input
                                type="checkbox"
                                className={styles.toggleInput}
                                checked={caseData.profileValidation.isOverridden}
                                onChange={(e) => handleToggleOverride(e.target.checked)}
                            />
                            <span className={styles.toggleSwitch}></span>
                            Admin Override (Bypass Restrictions)
                        </label>
                    </div>
                </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', gap: '1rem' }}>
                <div className={styles.tabs} style={{ flex: 1 }}>
                    {['overview', 'messages', 'intervention', 'medical', 'documents', 'notes', 'payments', 'tasks', 'medical-opinions', 'quotes', 'hospitals', 'travel-coordination', 'timeline', 'duplicates', 'compliance', ...(caseData.review ? ['feedback'] : [])].map((tab) => (
                        <button
                            key={tab}
                            className={`${styles.tab} ${activeTab === tab ? styles.activeTab : ''}`}
                            onClick={() => setActiveTab(tab)}
                        >
                            {tab.charAt(0).toUpperCase() + tab.slice(1)}
                        </button>
                    ))}
                </div>
                <CaseExportButton caseId={params.id as string} />
            </div>

            <div className={styles.content}>
                {activeTab === 'messages' && caseData && (
                    <div className={styles.tabContent}>
                        <AdminMessaging
                            recipientId={caseData.patientId}
                            recipientType="PATIENT"
                            recipientName={caseData.patient?.name || caseData.patient?.email}
                            caseId={caseData.id}
                            onMessageSent={() => fetchCaseDetails()}
                        />
                    </div>
                )}

                {activeTab === 'intervention' && (
                    <div className={styles.section}>
                        <h3 className={styles.sectionTitle}>Admin Intervention & Dispute Resolution</h3>

                        <div className={styles.interventionGrid}>
                            <div className={styles.interventionCard}>
                                <h4>Communication Control</h4>
                                <p>Temporarily pause or resume messaging between all parties.</p>
                                <button
                                    className={caseData.isCommunicationPaused ? styles.btnSuccess : styles.btnDanger}
                                    onClick={() => handleIntervention(caseData.isCommunicationPaused ? 'RESUME_COMM' : 'PAUSE_COMM', {})}
                                >
                                    {caseData.isCommunicationPaused ? '▶️ Resume Communication' : '⏸️ Pause Communication'}
                                </button>
                                {caseData.isCommunicationPaused && (
                                    <p className={styles.interventionWarning}>Communications are currently PAUSED.</p>
                                )}
                            </div>

                            <div className={styles.interventionCard}>
                                <h4>Dispute Management</h4>
                                <p>Flag case as being in dispute or resolve an active dispute.</p>
                                <div className={styles.formGroup}>
                                    <label>Dispute Category</label>
                                    <select id="disputeCategory" className={styles.select}>
                                        <option value="PAYMENT">Payment Issue</option>
                                        <option value="CLINICAL">Clinical Quality</option>
                                        <option value="SERVICE">Service Standards</option>
                                        <option value="LOGISTICS">Travel/Logistics</option>
                                    </select>
                                </div>
                                <div className={styles.formGroup}>
                                    <label>Resolution Notes</label>
                                    <textarea id="disputeNotes" className={styles.textarea} placeholder="Summary of dispute or resolution..."></textarea>
                                </div>
                                <div className={styles.btnGroup}>
                                    <button
                                        className={styles.secondaryBtn}
                                        onClick={() => {
                                            const cat = (document.getElementById('disputeCategory') as HTMLSelectElement).value;
                                            const notes = (document.getElementById('disputeNotes') as HTMLTextAreaElement).value;
                                            handleIntervention('OPEN_DISPUTE', { category: cat, notes });
                                        }}
                                    >
                                        ⚠️ Open Dispute
                                    </button>
                                    <button
                                        className={styles.primaryBtn}
                                        onClick={() => {
                                            const notes = (document.getElementById('disputeNotes') as HTMLTextAreaElement).value;
                                            handleIntervention('RESOLVE_DISPUTE', { notes });
                                        }}
                                    >
                                        ✅ Mark Resolved
                                    </button>
                                </div>
                                <div className={styles.statusDisplay}>
                                    Current Status: <strong>{caseData.disputeStatus}</strong>
                                    {caseData.disputeCategory && <div>Category: {caseData.disputeCategory}</div>}
                                </div>
                            </div>

                            <div className={styles.interventionCard}>
                                <h4>Assignment Management</h4>
                                <p>View and manage hospital/doctor links with override capability.</p>
                                <div className={styles.assignmentList}>
                                    <h5>Hospitals</h5>
                                    {caseData.hospitalAssignments?.map((a: any) => (
                                        <div key={a.id} className={styles.assignmentItem}>
                                            <span>{a.hospital?.name} ({a.status})</span>
                                            <button
                                                className={styles.textBtnDanger}
                                                onClick={() => handleIntervention('REMOVE_HOSPITAL', { targetId: a.id })}
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    ))}
                                    <h5>Doctors</h5>
                                    {caseData.caseAssignments?.map((a: any) => (
                                        <div key={a.id} className={styles.assignmentItem}>
                                            <span>{a.doctor?.name} ({a.role})</span>
                                            <button
                                                className={styles.textBtnDanger}
                                                onClick={() => handleIntervention('REMOVE_DOCTOR', { targetId: a.id })}
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'medical' && (
                    <div className={styles.section}>
                        <h3 className={styles.sectionTitle}>Case Information</h3>
                        <div className={styles.grid}>
                            <div className={styles.field}>
                                <span className={styles.label}>Case ID</span>
                                <div className={styles.value}>{caseData.id}</div>
                            </div>
                            <div className={styles.field}>
                                <span className={styles.label}>Created</span>
                                <div className={styles.value}>{new Date(caseData.createdAt).toLocaleDateString()}</div>
                            </div>
                            <div className={styles.field}>
                                <span className={styles.label}>Source</span>
                                <div className={styles.value}>{caseData.source || 'Website'}</div>
                            </div>
                            <div className={styles.field}>
                                <span className={styles.label}>Assigned Manager</span>
                                <div className={styles.value}>{caseData.assignedTo?.name || 'Unassigned'}</div>
                            </div>
                        </div>
                    </div>
                )}

                {caseData.status === 'PENDING_REVIEW' && (
                    <div className={styles.section} style={{ borderLeft: '4px solid #ea580c', backgroundColor: '#fff7ed', marginBottom: '1.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', padding: '0.5rem' }}>
                            <div style={{ fontSize: '2rem' }}>⌛</div>
                            <div style={{ flex: 1 }}>
                                <h3 style={{ color: '#9a3412', margin: 0, fontSize: '1.1rem' }}>Admin Review Pending</h3>
                                <p style={{ color: '#c2410c', margin: '0.25rem 0 0 0', fontSize: '0.95rem', lineHeight: '1.4' }}>
                                    This patient request has not been routed yet. Please review the details and assign it to a hospital coordinator.
                                </p>
                            </div>
                            <button
                                onClick={() => setActiveTab('hospitals')}
                                style={{
                                    padding: '0.75rem 1.5rem',
                                    backgroundColor: '#ea580c',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '8px',
                                    cursor: 'pointer',
                                    fontWeight: '600',
                                    boxShadow: '0 2px 4px rgba(234, 88, 12, 0.2)',
                                    transition: 'all 0.2s'
                                }}
                            >
                                Route to Hospital
                            </button>
                        </div>
                    </div>
                )}

                {activeTab === 'timeline' && (
                    <div className={styles.section}>
                        <h3 className={styles.sectionTitle}>Case Timeline</h3>
                        <UnifiedTimeline events={caseData.unifiedTimeline} />
                    </div>
                )}

                {activeTab === 'feedback' && caseData.review && (
                    <div className={styles.section}>
                        <h3 className={styles.sectionTitle}>Patient Feedback</h3>
                        <div className={styles.grid}>
                            <div className={styles.field}>
                                <span className={styles.label}>Hospital Rating</span>
                                <div className={styles.value} style={{ fontSize: '1.2rem', color: '#eab308' }}>
                                    {'★'.repeat(caseData.review.ratingHospital)}{'☆'.repeat(5 - caseData.review.ratingHospital)}
                                    <span style={{ fontSize: '0.9rem', color: '#666', marginLeft: '0.5rem' }}>
                                        ({caseData.review.ratingHospital}/5)
                                    </span>
                                </div>
                            </div>
                            <div className={styles.field}>
                                <span className={styles.label}>Service Rating</span>
                                <div className={styles.value} style={{ fontSize: '1.2rem', color: '#eab308' }}>
                                    {'★'.repeat(caseData.review.ratingService)}{'☆'.repeat(5 - caseData.review.ratingService)}
                                    <span style={{ fontSize: '0.9rem', color: '#666', marginLeft: '0.5rem' }}>
                                        ({caseData.review.ratingService}/5)
                                    </span>
                                </div>
                            </div>
                            <div className={styles.field}>
                                <span className={styles.label}>Would Recommend</span>
                                <div className={styles.value}>{caseData.review.wouldRecommend ? '✅ Yes' : '❌ No'}</div>
                            </div>
                            <div className={styles.field}>
                                <span className={styles.label}>Consent to Publish</span>
                                <div className={styles.value}>{caseData.review.consentToPublish ? '✅ Granted' : '🔒 Private'}</div>
                            </div>
                        </div>
                        {caseData.review.comment && (
                            <div className={styles.field} style={{ marginTop: '1.5rem' }}>
                                <span className={styles.label}>Patient Comment</span>
                                <div className={styles.value} style={{ fontStyle: 'italic', padding: '1rem', background: '#f8fafc', borderRadius: '8px', marginTop: '0.5rem' }}>
                                    "{caseData.review.comment}"
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'medical' && (
                    <div className={styles.section}>
                        <h3 className={styles.sectionTitle}>Medical Information</h3>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Medical Description / Notes</label>
                            <textarea
                                className={styles.textarea}
                                value={medicalInfo}
                                onChange={(e) => setMedicalInfo(e.target.value)}
                                placeholder="Enter medical details..."
                            />
                        </div>
                        <button
                            className={styles.saveBtn}
                            onClick={saveMedicalInfo}
                            disabled={saving}
                        >
                            {saving ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                )}

                {activeTab === 'documents' && (
                    <div className={styles.section}>
                        <h3 className={styles.sectionTitle}>Documents</h3>

                        <div style={{ marginBottom: '2rem' }}>
                            <DocumentUploader
                                caseId={params.id as string}
                                onUploadComplete={fetchCaseDetails}
                            />
                        </div>

                        <div className={styles.list}>
                            <DocumentList documents={caseData.files || []} />
                            {(!caseData.files || caseData.files.length === 0) && (
                                <p style={{ color: '#666', fontStyle: 'italic' }}>No documents uploaded yet.</p>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'notes' && (
                    <div className={styles.section}>
                        <h3 className={styles.sectionTitle}>Activity & Notes</h3>
                        <div className={styles.list}>
                            {caseData.notes?.map((note: any) => (
                                <div key={note.id} className={styles.listItem}>
                                    <div>{note.content}</div>
                                    <div className={styles.itemMeta}>
                                        {new Date(note.createdAt).toLocaleString()}
                                    </div>
                                </div>
                            ))}
                            {(!caseData.notes || caseData.notes.length === 0) && (
                                <p>No notes yet.</p>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'payments' && (
                    <div className={styles.section}>
                        <h3 className={styles.sectionTitle}>Payments</h3>

                        <form onSubmit={requestPayment} className={styles.addTaskForm} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', alignItems: 'end' }}>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>Label</label>
                                <input
                                    type="text"
                                    className={styles.input}
                                    placeholder="e.g. Booking Advance"
                                    value={paymentForm.label}
                                    onChange={(e) => setPaymentForm({ ...paymentForm, label: e.target.value })}
                                    required
                                />
                            </div>
                            <div className={styles.formGroup}>
                                <label className={styles.label}>Amount (USD)</label>
                                <input
                                    type="number"
                                    className={styles.input}
                                    placeholder="0.00"
                                    value={paymentForm.amount}
                                    onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
                                    required
                                />
                            </div>
                            <button type="submit" className={styles.saveBtn} style={{ marginBottom: '1rem' }}>
                                Request Payment
                            </button>
                        </form>

                        {/* Financial Summary Breakdown */}
                        {caseData.payments && caseData.payments.length > 0 && (
                            <div className={styles.grid} style={{ marginBottom: '1.5rem', background: '#f0f4f8', padding: '1rem', borderRadius: '8px' }}>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Total Received</label>
                                    <div className={styles.value} style={{ fontSize: '1.2rem', color: '#059669' }}>
                                        USD {caseData.payments.filter((p: any) => p.status === 'PAID' || p.status === 'SUCCESS').reduce((sum: number, p: any) => sum + p.amount, 0).toFixed(2)}
                                    </div>
                                </div>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Platform Commission</label>
                                    <div className={styles.value} style={{ fontSize: '1.2rem', color: '#7c3aed' }}>
                                        USD {caseData.payments.filter((p: any) => p.status === 'PAID' || p.status === 'SUCCESS').reduce((sum: number, p: any) => sum + (p.platformFee || 0), 0).toFixed(2)}
                                    </div>
                                </div>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Hospital Net Share</label>
                                    <div className={styles.value} style={{ fontSize: '1.2rem', color: '#2563eb' }}>
                                        USD {caseData.payments.filter((p: any) => p.status === 'PAID' || p.status === 'SUCCESS').reduce((sum: number, p: any) => sum + (p.hospitalShare || 0), 0).toFixed(2)}
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className={styles.list}>
                            {caseData.payments?.map((payment: any) => (
                                <div key={payment.id} className={styles.listItem} style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '0.5rem' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                                        <div>
                                            <strong>{payment.label}</strong> ({payment.type})
                                            <div className={styles.itemMeta}>Status: {payment.status}</div>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                            <div className={styles.value} style={{ fontSize: '1.1rem' }}>
                                                {payment.currency} {payment.amount}
                                            </div>
                                            {payment.status === 'PENDING' && (
                                                <button
                                                    className={styles.btn}
                                                    style={{ fontSize: '0.8rem', padding: '0.25rem 0.5rem' }}
                                                    onClick={() => simulatePayment(payment.id)}
                                                >
                                                    Simulate Pay
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    {(payment.status === 'PAID' || payment.status === 'SUCCESS') && (
                                        <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.85rem', color: '#64748b', borderTop: '1px solid #f1f5f9', paddingTop: '0.5rem', width: '100%' }}>
                                            <span><strong>Commission (7%):</strong> {payment.currency} {(payment.platformFee || 0).toFixed(2)}</span>
                                            <span><strong>Hospital Share:</strong> {payment.currency} {(payment.hospitalShare || 0).toFixed(2)}</span>
                                        </div>
                                    )}
                                </div>
                            ))}
                            {(!caseData.payments || caseData.payments.length === 0) && (
                                <p>No payments found.</p>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'tasks' && (
                    <div className={styles.section}>
                        <h3 className={styles.sectionTitle}>Tasks</h3>

                        <form onSubmit={addTask} className={styles.addTaskForm}>
                            <input
                                type="text"
                                className={styles.input}
                                placeholder="New task title..."
                                value={newTaskTitle}
                                onChange={(e) => setNewTaskTitle(e.target.value)}
                                style={{ flex: 1 }}
                            />
                            <input
                                type="date"
                                className={styles.input}
                                value={newTaskDate}
                                onChange={(e) => setNewTaskDate(e.target.value)}
                                style={{ width: 'auto' }}
                            />
                            <button type="submit" className={styles.saveBtn} disabled={!newTaskTitle}>
                                Add Task
                            </button>
                        </form>

                        <div className={styles.list} style={{ marginTop: '1.5rem' }}>
                            {caseData.tasks?.map((task: any) => (
                                <div key={task.id} className={styles.taskItem}>
                                    <input
                                        type="checkbox"
                                        className={styles.taskCheckbox}
                                        checked={task.status === 'DONE'}
                                        onChange={() => toggleTask(task.id, task.status)}
                                    />
                                    <div className={styles.taskContent}>
                                        <div className={`${styles.taskTitle} ${task.status === 'DONE' ? styles.completed : ''}`}>
                                            {task.title}
                                        </div>
                                        <div className={styles.itemMeta}>
                                            Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No date'}
                                            {task.assignedTo && ` • Assigned to: ${task.assignedTo.name}`}
                                        </div>
                                    </div>
                                    <div className={styles.statusBadge}>{task.status}</div>
                                </div>
                            ))}
                            {(!caseData.tasks || caseData.tasks.length === 0) && (
                                <p>No tasks assigned.</p>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'medical-opinions' && (
                    <div className={styles.section}>
                        <div style={{
                            background: 'linear-gradient(135deg, #e0f2fe 0%, #bae6fd 100%)',
                            padding: '1rem',
                            borderRadius: '8px',
                            marginBottom: '1.5rem',
                            border: '2px solid #0284c7'
                        }}>
                            <h3 style={{ margin: 0, color: '#0c4a6e', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <span>🩺</span>
                                Medical Opinions & Clinical Assessments
                            </h3>
                            <p style={{ margin: '0.5rem 0 0 0', color: '#075985', fontSize: '0.875rem' }}>
                                <strong>Clinical Advice:</strong> These are medical assessments and treatment recommendations from qualified doctors.
                                This is separate from commercial pricing quotes below.
                            </p>
                        </div>
                        <MedicalOpinionsSection caseId={params.id as string} />
                    </div>
                )}

                {activeTab === 'quotes' && (
                    <div className={styles.section}>
                        <div style={{
                            background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
                            padding: '1rem',
                            borderRadius: '8px',
                            marginBottom: '1.5rem',
                            border: '2px solid #f59e0b'
                        }}>
                            <h3 style={{ margin: 0, color: '#92400e', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <span>💰</span>
                                Commercial Quotes & Pricing
                            </h3>
                            <p style={{ margin: '0.5rem 0 0 0', color: '#78350f', fontSize: '0.875rem' }}>
                                <strong>Pricing Information:</strong> These are commercial quotations from hospitals with cost estimates.
                                Medical opinions and clinical assessments are shown in the "Medical Opinions" tab above.
                            </p>
                        </div>

                        <form onSubmit={generateQuote} className={styles.section} style={{ background: '#f8f9fa', marginBottom: '2rem' }}>
                            <h4 style={{ marginBottom: '1rem' }}>Generate New Quote</h4>
                            <div className={styles.grid}>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Hospital</label>
                                    <select
                                        className={styles.input}
                                        value={quoteForm.hospitalId}
                                        onChange={(e) => setQuoteForm({ ...quoteForm, hospitalId: e.target.value })}
                                        required
                                    >
                                        <option value="">Select Hospital</option>
                                        {hospitals.map(h => (
                                            <option key={h.id} value={h.id}>{h.name} ({h.city})</option>
                                        ))}
                                    </select>
                                </div>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Procedure Name</label>
                                    <input
                                        type="text"
                                        className={styles.input}
                                        value={quoteForm.procedureName}
                                        onChange={(e) => setQuoteForm({ ...quoteForm, procedureName: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Min Cost (USD)</label>
                                    <input
                                        type="number"
                                        className={styles.input}
                                        value={quoteForm.costMin}
                                        onChange={(e) => setQuoteForm({ ...quoteForm, costMin: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Max Cost (USD)</label>
                                    <input
                                        type="number"
                                        className={styles.input}
                                        value={quoteForm.costMax}
                                        onChange={(e) => setQuoteForm({ ...quoteForm, costMax: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>
                            <button type="submit" className={styles.saveBtn} style={{ marginTop: '1rem' }}>
                                Generate Quote
                            </button>
                        </form>

                        <div className={styles.list}>
                            {caseData.quotes?.map((quote: any) => (
                                <div key={quote.id} className={styles.listItem} style={{ borderLeft: '4px solid #f59e0b', background: '#fffbeb' }}>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                                            <span style={{ fontSize: '1.25rem' }}>💰</span>
                                            <strong>{quote.procedureName}</strong>
                                            <span style={{ fontSize: '0.75rem', color: '#92400e', fontStyle: 'italic', fontWeight: 500 }}>
                                                (Commercial Quote)
                                            </span>
                                        </div>
                                        <div style={{ marginLeft: '1.75rem' }}>
                                            <div className={styles.itemMeta}>
                                                Hospital: {quote.hospital?.name || 'N/A'} •
                                                {quote.currency} {quote.costMin} - {quote.costMax} •
                                                <span className={quote.moderationStatus === 'APPROVED' ? 'text-green-600' : quote.moderationStatus === 'SUBMITTED' ? 'text-amber-600' : 'text-slate-500'}>
                                                    Mod Status: {quote.moderationStatus}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                        {quote.moderationStatus === 'SUBMITTED' && (
                                            <>
                                                <button
                                                    className={styles.saveBtn}
                                                    style={{ padding: '0.25rem 0.75rem', fontSize: '0.75rem', backgroundColor: '#059669' }}
                                                    onClick={() => handleModerate('QUOTE', quote.id, 'APPROVE')}
                                                    disabled={moderating === quote.id}
                                                >
                                                    Approve
                                                </button>
                                                <button
                                                    className={styles.saveBtn}
                                                    style={{ padding: '0.25rem 0.75rem', fontSize: '0.75rem', backgroundColor: '#dc2626' }}
                                                    onClick={() => handleModerate('QUOTE', quote.id, 'REJECT')}
                                                    disabled={moderating === quote.id}
                                                >
                                                    Reject
                                                </button>
                                            </>
                                        )}
                                        {quote.isRecommended && <span>⭐ Recommended</span>}
                                    </div>
                                </div>
                            ))}
                            {(!caseData.quotes || caseData.quotes.length === 0) && (
                                <p>No quotes generated.</p>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'travel' && (
                    <div className={styles.tabContent}>
                        <div className="mb-4">
                            <h3 className="text-lg font-semibold mb-2">Travel & Logistics</h3>
                            <p className="text-gray-600 mb-4">Manage patient travel arrangements, bookings, and logistics.</p>
                            <a
                                href={`/admin/travel/${params.id}`}
                                className="inline-block px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                            >
                                Open Travel Management →
                            </a>
                        </div>
                    </div>
                )}

                {activeTab === 'hospitals' && (
                    <div className={styles.section}>
                        <h3 className={styles.sectionTitle}>Hospital Assignments</h3>
                        <p className={styles.description}>
                            Assign partner hospitals to collaborate on this case. Hospitals are ranked by performance (response time, acceptance rate, patient feedback). Hospital coordinators will be notified instantly.
                        </p>
                        <PerformanceRankedHospitals caseId={params.id as string} onSelectHospital={(hospitalId) => {
                            setAssignmentForm({ ...assignmentForm, hospitalId });
                        }} />
                        <form onSubmit={(e) => {
                            e.preventDefault();
                            assignHospital();
                        }} className={styles.addTaskForm} style={{ display: 'grid', gridTemplateColumns: '2fr 2fr 1fr auto', gap: '1rem', alignItems: 'end', marginTop: '1rem' }}>
                            <div>
                                <label className={styles.label}>Hospital</label>
                                <select
                                    className={styles.input}
                                    value={assignmentForm.hospitalId}
                                    onChange={(e) => setAssignmentForm({ ...assignmentForm, hospitalId: e.target.value })}
                                    required
                                >
                                    <option value="">Select hospital</option>
                                    {hospitals.map((h) => (
                                        <option key={h.id} value={h.id}>{h.name} • {h.city}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className={styles.label}>Instructions</label>
                                <input
                                    type="text"
                                    className={styles.input}
                                    placeholder="Share requirements, SLA, etc."
                                    value={assignmentForm.instructions}
                                    onChange={(e) => setAssignmentForm({ ...assignmentForm, instructions: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className={styles.label}>Due Date</label>
                                <input
                                    type="date"
                                    className={styles.input}
                                    value={assignmentForm.dueDate}
                                    onChange={(e) => setAssignmentForm({ ...assignmentForm, dueDate: e.target.value })}
                                />
                            </div>
                            <button type="submit" className={styles.saveBtn} disabled={assigning}>
                                {assigning ? 'Assigning...' : 'Assign Hospital'}
                            </button>
                        </form>

                        <div className={styles.list} style={{ marginTop: '2rem' }}>
                            {caseData.hospitalAssignments?.length ? (
                                caseData.hospitalAssignments.map((assignment: any) => (
                                    <div key={assignment.id} className={styles.listItem} style={{ flexDirection: 'column', alignItems: 'stretch', gap: '1rem' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                            <div>
                                                <strong style={{ color: assignment.status === 'REJECTED' ? '#ef4444' : 'inherit' }}>
                                                    {assignment.hospital?.name}
                                                    {assignment.status === 'REJECTED' && ' (Declined)'}
                                                </strong>
                                                <div className={styles.itemMeta}>
                                                    Status: <span style={{ fontWeight: 'bold', color: assignment.status === 'REJECTED' ? '#ef4444' : 'inherit' }}>{assignment.status}</span>
                                                    {assignment.dueDate && ` • Due ${new Date(assignment.dueDate).toLocaleDateString()}`}
                                                </div>
                                            </div>
                                            <div className={styles.itemMeta}>
                                                Assigned {new Date(assignment.createdAt).toLocaleString()}
                                            </div>
                                        </div>

                                        {assignment.status === 'REJECTED' && (
                                            <div style={{ backgroundColor: '#fef2f2', padding: '1rem', borderRadius: '8px', border: '1px solid #fee2e2' }}>
                                                <h4 style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#991b1b', textTransform: 'uppercase', marginBottom: '0.25rem' }}>Reason for Rejection</h4>
                                                <p style={{ fontSize: '0.9rem', color: '#b91c1c' }}>{assignment.rejectionReason || 'No reason provided.'}</p>
                                                <div style={{ marginTop: '1rem' }}>
                                                    <p style={{ fontSize: '0.8rem', color: '#7f1d1d', fontStyle: 'italic' }}>Re-assignment to another partner is recommended.</p>
                                                </div>
                                            </div>
                                        )}

                                        {(assignment.medicalOpinion || assignment.treatmentPlan) && (
                                            <div style={{ backgroundColor: '#f8fafc', padding: '1rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                                                {assignment.medicalOpinion && (
                                                    <div style={{ marginBottom: '0.75rem' }}>
                                                        <h4 style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#64748b', textTransform: 'uppercase', marginBottom: '0.25rem' }}>Medical Opinion</h4>
                                                        <p style={{ fontSize: '0.9rem', color: '#1e293b' }}>{assignment.medicalOpinion}</p>
                                                    </div>
                                                )}
                                                {assignment.treatmentPlan && (
                                                    <div>
                                                        <h4 style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#64748b', textTransform: 'uppercase', marginBottom: '0.25rem' }}>Treatment Plan</h4>
                                                        <p style={{ fontSize: '0.9rem', color: '#1e293b' }}>{assignment.treatmentPlan}</p>
                                                    </div>
                                                )}

                                                {assignment.status === 'SUBMITTED' && (
                                                    <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem' }}>
                                                        <button
                                                            className={styles.saveBtn}
                                                            style={{ padding: '0.4rem 1rem', fontSize: '0.8rem', backgroundColor: '#059669' }}
                                                            onClick={() => handleModerate('ASSIGNMENT', assignment.id, 'APPROVE')}
                                                            disabled={moderating === assignment.id}
                                                        >
                                                            Approve Response
                                                        </button>
                                                        <button
                                                            className={styles.saveBtn}
                                                            style={{ padding: '0.4rem 1rem', fontSize: '0.8rem', backgroundColor: '#dc2626' }}
                                                            onClick={() => handleModerate('ASSIGNMENT', assignment.id, 'REJECT')}
                                                            disabled={moderating === assignment.id}
                                                        >
                                                            Reject Response
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        {assignment.instructions && (
                                            <p style={{ marginTop: '0.25rem', color: '#475569', fontStyle: 'italic', fontSize: '0.85rem' }}>
                                                Instructions: {assignment.instructions}
                                            </p>
                                        )}
                                    </div>
                                ))
                            ) : (
                                <p style={{ color: '#64748b' }}>No hospitals assigned yet.</p>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'duplicates' && (
                    <div className={styles.section}>
                        <h3 className={styles.sectionTitle}>Duplicate Case Detection</h3>
                        <p className={styles.description}>
                            Review and manage potential duplicate cases. Similar cases from the same patient are automatically detected.
                        </p>
                        {caseData.isDuplicate && (
                            <div style={{
                                padding: '1rem',
                                background: '#fef3c7',
                                border: '1px solid #fde68a',
                                borderRadius: '8px',
                                marginBottom: '1rem'
                            }}>
                                <strong>⚠️ This case is marked as a duplicate</strong>
                                {caseData.originalCaseId && (
                                    <p style={{ marginTop: '0.5rem', marginBottom: 0 }}>
                                        Original case: <a href={`/admin/cases/${caseData.originalCaseId}`} style={{ color: '#92400e', textDecoration: 'underline' }}>#{caseData.originalCaseId.slice(0, 8)}</a>
                                    </p>
                                )}
                                {caseData.duplicateReason && (
                                    <p style={{ marginTop: '0.5rem', marginBottom: 0, fontSize: '0.875rem' }}>
                                        Reason: {caseData.duplicateReason}
                                    </p>
                                )}
                            </div>
                        )}
                        <DuplicateManager
                            caseId={params.id as string}
                            onMergeComplete={fetchCaseDetails}
                        />
                    </div>
                )}

                {activeTab === 'compliance' && (
                    <div className={styles.section}>
                        <h3 className={styles.sectionTitle}>Compliance Requirements</h3>
                        <p className={styles.description}>
                            Country-specific compliance rules, required documents, consent forms, and legal disclaimers.
                        </p>
                        <CaseCompliance
                            caseId={params.id as string}
                            destinationCountry={caseData.destinationCountry}
                            treatmentType={caseData.treatmentType}
                        />
                    </div>
                )}

                {activeTab === 'travel-coordination' && (
                    <div className={styles.section}>
                        <h3 className={styles.sectionTitle}>Travel & Logistics Coordination</h3>
                        <p className={styles.description}>
                            Manage visa, flight, hotel, and airport pickup arrangements. This is automatically initiated when a patient accepts a quote.
                        </p>
                        <TravelCoordinationSection caseId={params.id as string} />
                    </div>
                )}
            </div>
        </div>
    );
}
