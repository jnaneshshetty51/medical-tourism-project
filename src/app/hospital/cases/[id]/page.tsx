'use client';

import { Dispatch, SetStateAction, useCallback, useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { hospitalNavLinks } from '@/lib/hospitalNav';
import StatusBadge from '@/components/dashboard/StatusBadge';
import { getCaseUnifiedStatus } from '@/lib/case-status';
import FileUpload from '@/components/FileUpload';
import { CaseTimeline } from '@/components/dashboard/CaseTimeline';
import { UnifiedTimeline } from '@/components/dashboard/UnifiedTimeline';
import { Paperclip, X, Search, Download, FileText, Image as ImageIcon, Save } from 'lucide-react';

interface CaseMessage {
    id: string;
    content: string;
    createdAt: string;
    sender: {
        name: string | null;
        role: string;
        email: string | null;
    };
    attachments?: string | null;
}

interface ClinicalDoctor {
    id: string;
    name: string;
    specialization: string;
    title: string | null;
}

interface CaseAssignment {
    id: string;
    doctor: ClinicalDoctor;
    role: string;
    status: string;
    assignedAt: string;
    notes: string | null;
}

interface CaseDocument {
    id: string;
    name: string;
    url: string;
    category?: string | null;
    createdAt: string;
    visibleToPatient: boolean;
    notes?: string | null;
    scope?: string;
    uploadedBy?: string | null;
}

interface Quote {
    id: string;
    procedureName: string;
    costMin: number;
    costMax: number;
    currency: string;
    status: string;
    notes?: string | null;
    costBreakdown?: string | null;
    updatedAt: string;
    hospitalStayDays?: number | null;
    totalStayDays?: number | null;
    roomType?: string | null;
    inclusions?: string | null;
    exclusions?: string | null;
    termsAndConditions?: string | null;
    validUntil?: string | null;
}

interface CaseDetail {
    id: string;
    referenceNumber?: string;
    status: string;
    treatmentType: string | null;
    destinationCity: string | null;
    patientNarrative: string;
    requiredDiagnostics: Array<{ name: string; status: string }>;
    adminNotes?: string | null;
    assignmentSla: {
        dueAt: string;
        remainingHours: number;
        status: 'GREEN' | 'AMBER' | 'RED';
    };
    patient: {
        name: string | null;
        email: string | null;
        phone: string | null;
        country: string | null;
    };
    quotes: Quote[];
    documents: CaseDocument[];
    history: Array<{
        id: string;
        action: string;
        details: string | null;
        performedBy: string | null;
        createdAt: string;
    }>;
    messages: CaseMessage[];
    assignment?: {
        id: string;
        status: string;
        instructions: string | null;
        dueDate: string | null;
        createdAt: string;
    } | null;
    review?: any | null;
    unifiedTimeline: any[];
}

interface QuoteFormState {
    quoteId?: string;
    procedureName: string;
    costMin: string;
    costMax: string;
    currency: string;
    hospitalStayDays: string;
    totalStayDays: string;
    roomType: string;
    inclusions: string;
    exclusions: string;
    notes: string;
    validUntil: string;
    termsAndConditions: string;
    costBreakdown: {
        procedure: string;
        stay: string;
        medications: string;
        misc: string;
    };
}

const defaultQuoteForm: QuoteFormState = {
    procedureName: '',
    costMin: '',
    costMax: '',
    currency: 'USD',
    hospitalStayDays: '',
    totalStayDays: '',
    roomType: '',
    inclusions: '',
    exclusions: '',
    notes: '',
    validUntil: '',
    termsAndConditions: '',
    costBreakdown: {
        procedure: '',
        stay: '',
        medications: '',
        misc: '',
    },
};

export default function HospitalCaseDetailPage() {
    const params = useParams();
    const router = useRouter();
    const { data: session, status: sessionStatus } = useSession();

    const [caseDetail, setCaseDetail] = useState<CaseDetail | null>(null);
    const [documents, setDocuments] = useState<CaseDocument[]>([]);
    const [messages, setMessages] = useState<CaseMessage[]>([]);
    const [quotes, setQuotes] = useState<Quote[]>([]);
    const [quoteForm, setQuoteForm] = useState<QuoteFormState>(defaultQuoteForm);
    const [statusUpdating, setStatusUpdating] = useState(false);
    const [quoteSaving, setQuoteSaving] = useState(false);
    const [quoteTemplates, setQuoteTemplates] = useState<any[]>([]);
    const [showTemplateModal, setShowTemplateModal] = useState(false);
    const [templateName, setTemplateName] = useState('');
    const [savingTemplate, setSavingTemplate] = useState(false);
    const [messageInput, setMessageInput] = useState('');
    const [messageSending, setMessageSending] = useState(false);
    const [attachments, setAttachments] = useState<Array<{ name: string; url: string; type: string; size: number }>>([]);
    const [uploadingAttachment, setUploadingAttachment] = useState(false);
    const [messageSearchTerm, setMessageSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showDeclineModal, setShowDeclineModal] = useState(false);
    const [declineReason, setDeclineReason] = useState('');
    const [declining, setDeclining] = useState(false);

    // Clinical Team State
    const [assignments, setAssignments] = useState<CaseAssignment[]>([]);
    const [availableDoctors, setAvailableDoctors] = useState<ClinicalDoctor[]>([]);
    const [assigningDoctor, setAssigningDoctor] = useState(false);
    const [assignmentForm, setAssignmentForm] = useState({
        doctorId: '',
        role: 'PRIMARY',
        notes: '',
    });
    const [assignmentError, setAssignmentError] = useState<{
        message: string;
        code?: string;
        limit?: number;
        current?: number;
    } | null>(null);

    useEffect(() => {
        if (sessionStatus === 'unauthenticated') {
            router.push('/login');
        }
        if (sessionStatus === 'authenticated' && session?.user?.role !== 'HOSPITAL') {
            router.push('/');
        }
    }, [sessionStatus, session, router]);

    const fetchCase = useCallback(async () => {
        if (!params?.id) return;
        setLoading(true);
        setError(null);
        try {
            const res = await fetch(`/api/hospital/cases/${params.id}`);
            if (!res.ok) {
                const payload = await res.json().catch(() => ({}));
                throw new Error(payload.error || 'Unable to load case');
            }
            const payload = await res.json();
            setCaseDetail(payload.case);
            setDocuments(payload.case.documents || []);
            setMessages(payload.case.messages || []);
            setQuotes(payload.case.quotes || []);
            hydrateQuoteForm(payload.case.quotes || []);
        } catch (err: any) {
            setError(err.message || 'Failed to load case');
        } finally {
            setLoading(false);
        }
    }, [params?.id]);

    const fetchAssignments = useCallback(async () => {
        if (!params?.id) return;
        try {
            const res = await fetch(`/api/hospital/cases/${params.id}/assignments`);
            if (res.ok) {
                const data = await res.json();
                setAssignments(data.assignments || []);
            }
        } catch (error) {
            console.error('Error fetching assignments:', error);
        }
    }, [params?.id]);

    const fetchAvailableDoctors = useCallback(async () => {
        try {
            const res = await fetch('/api/hospital/doctors');
            if (res.ok) {
                const data = await res.json();
                setAvailableDoctors(data.doctors || []);
            }
        } catch (error) {
            console.error('Error fetching doctors:', error);
        }
    }, []);

    const handleAssignDoctor = async () => {
        if (!params?.id || !assignmentForm.doctorId) return;
        setAssigningDoctor(true);
        setAssignmentError(null);
        try {
            const res = await fetch(`/api/hospital/cases/${params.id}/assignments`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(assignmentForm),
            });
            const data = await res.json();
            if (res.ok) {
                setAssignmentForm({ doctorId: '', role: 'PRIMARY', notes: '' });
                await fetchAssignments();
                alert('Doctor assigned successfully');
            } else {
                setAssignmentError({
                    message: data.error || 'Failed to assign doctor',
                    code: data.code,
                    limit: data.limit,
                    current: data.current
                });
            }
        } catch (error) {
            console.error('Error assigning doctor:', error);
            setAssignmentError({ message: 'An error occurred while assigning the doctor' });
        } finally {
            setAssigningDoctor(false);
        }
    };

    const hydrateQuoteForm = (allQuotes: Quote[]) => {
        if (!allQuotes.length) {
            setQuoteForm(defaultQuoteForm);
            return;
        }
        const latest = allQuotes[0];
        setQuoteForm({
            quoteId: latest.id,
            procedureName: latest.procedureName,
            costMin: latest.costMin.toString(),
            costMax: latest.costMax.toString(),
            currency: latest.currency,
            hospitalStayDays: latest.hospitalStayDays?.toString() || '',
            totalStayDays: latest.totalStayDays?.toString() || '',
            roomType: latest.roomType || '',
            inclusions: latest.inclusions || '',
            exclusions: latest.exclusions || '',
            notes: latest.notes || '',
            validUntil: latest.validUntil ? latest.validUntil.split('T')[0] : '',
            termsAndConditions: latest.termsAndConditions || '',
            costBreakdown: parseBreakdown(latest.costBreakdown ?? null),
        });
    };

    useEffect(() => {
        if (sessionStatus === 'authenticated') {
            fetchCase();
            fetchAssignments();
            fetchAvailableDoctors();
        }
    }, [sessionStatus, fetchCase, fetchAssignments, fetchAvailableDoctors]);

    const handleApplyTemplate = async (template: any) => {
        if (!template) return;
        try {
            const breakdown = typeof template.costBreakdown === 'string'
                ? JSON.parse(template.costBreakdown)
                : template.costBreakdown;

            setQuoteForm({
                quoteId: quoteForm.quoteId,
                procedureName: template.procedureName || '',
                costMin: template.costMin?.toString() || '',
                costMax: template.costMax?.toString() || '',
                currency: template.currency || 'USD',
                hospitalStayDays: template.hospitalStayDays?.toString() || '',
                totalStayDays: template.totalStayDays?.toString() || '',
                roomType: template.roomType || '',
                inclusions: template.inclusions || '',
                exclusions: template.exclusions || '',
                notes: template.notes || '',
                validUntil: '',
                termsAndConditions: template.termsAndConditions || '',
                costBreakdown: breakdown || { procedure: '', stay: '', medications: '', misc: '' },
            });
        } catch (error) {
            console.error('Error applying template:', error);
            alert('Failed to apply template');
        }
    };

    const handleSaveAsTemplate = async () => {
        if (!templateName.trim()) return;
        setSavingTemplate(true);
        try {
            const res = await fetch('/api/hospital/quote-templates', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: templateName,
                    ...quoteForm,
                }),
            });
            if (!res.ok) {
                const payload = await res.json().catch(() => ({}));
                throw new Error(payload.error || 'Failed to save template');
            }
            setShowTemplateModal(false);
            setTemplateName('');
            alert('Template saved successfully');
        } catch (err: any) {
            alert(err.message || 'Failed to save template');
        } finally {
            setSavingTemplate(false);
        }
    };

    const handleQuoteSubmit = async (nextStatus: 'DRAFT' | 'SUBMITTED') => {
        if (!params?.id) return;
        setQuoteSaving(true);
        try {
            // If quoteId exists, update existing quote; otherwise create new
            const url = quoteForm.quoteId
                ? `/api/hospital/quotes/${quoteForm.quoteId}`
                : `/api/hospital/cases/${params.id}/quotes`;
            const method = quoteForm.quoteId ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...quoteForm,
                    caseId: params.id,
                    status: nextStatus,
                    costBreakdown: quoteForm.costBreakdown,
                }),
            });
            const payload = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(payload.error || 'Unable to save quote');
            }
            await fetchCase();
            alert(nextStatus === 'SUBMITTED' ? 'Quote submitted successfully.' : 'Draft saved.');
        } catch (err: any) {
            alert(err.message || 'Failed to save quote');
        } finally {
            setQuoteSaving(false);
        }
    };

    const handleCompleteTreatment = async () => {
        if (!params?.id || !confirm('Are you sure you want to mark this treatment as completed? This will notify the patient to provide feedback.')) return;
        setStatusUpdating(true);
        try {
            const res = await fetch(`/api/hospital/cases/${params.id}/status`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: 'COMPLETED' }),
            });
            if (!res.ok) {
                const payload = await res.json().catch(() => ({}));
                throw new Error(payload.error || 'Failed to update status');
            }
            await fetchCase();
            alert('Treatment marked as completed.');
        } catch (err: any) {
            alert(err.message || 'Failed to update status');
        } finally {
            setStatusUpdating(false);
        }
    };

    const handleDeclineCase = async () => {
        if (!params?.id || !declineReason.trim()) return;
        setDeclining(true);
        try {
            const res = await fetch(`/api/hospital/cases/${params.id}/decline`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ reason: declineReason }),
            });
            if (res.ok) {
                setShowDeclineModal(false);
                setDeclineReason('');
                alert('Case declined gracefully. Admin has been notified.');
                router.push('/hospital/cases');
            } else {
                const data = await res.json();
                alert(data.error || 'Failed to decline case');
            }
        } catch (error) {
            console.error('Error declining case:', error);
            alert('An error occurred while declining the case');
        } finally {
            setDeclining(false);
        }
    };

    const handleDocumentUpload = async (fileMeta: { url: string; fileName: string; mimeType: string; size: number }) => {
        if (!params?.id) return;
        try {
            const res = await fetch(`/api/hospital/cases/${params.id}/documents`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: fileMeta.fileName,
                    url: fileMeta.url,
                    type: fileMeta.mimeType,
                    size: fileMeta.size,
                }),
            });
            if (!res.ok) {
                const payload = await res.json().catch(() => ({}));
                throw new Error(payload.error || 'Upload failed');
            }
            await fetchDocuments();
        } catch (err: any) {
            alert(err.message || 'Failed to upload document');
        }
    };

    const fetchDocuments = async () => {
        if (!params?.id) return;
        try {
            const res = await fetch(`/api/hospital/cases/${params.id}/documents`);
            if (res.ok) {
                const payload = await res.json();
                setDocuments(payload.documents || []);
            }
        } catch (error) {
            console.error('Failed to refresh documents', error);
        }
    };

    const toggleDocumentVisibility = async (documentId: string, visible: boolean) => {
        try {
            const res = await fetch(`/api/hospital/documents/${documentId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ visibleToPatient: visible }),
            });
            if (res.ok) {
                setDocuments((prev) =>
                    prev.map((doc) =>
                        doc.id === documentId ? { ...doc, visibleToPatient: visible } : doc
                    )
                );
            }
        } catch (error) {
            console.error('Failed to toggle visibility', error);
        }
    };

    const handleMessageSend = async () => {
        if ((!messageInput.trim() && attachments.length === 0) || !params?.id) return;
        setMessageSending(true);
        try {
            const res = await fetch(`/api/hospital/cases/${params.id}/messages`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    content: messageInput.trim() || 'Shared file(s)',
                    attachments: attachments.length > 0 ? attachments : undefined,
                }),
            });
            if (!res.ok) {
                const payload = await res.json().catch(() => ({}));
                throw new Error(payload.error || 'Unable to send message');
            }
            setMessageInput('');
            setAttachments([]);
            await fetchMessages();
        } catch (err: any) {
            alert(err.message || 'Failed to send message');
        } finally {
            setMessageSending(false);
        }
    };

    const parseAttachments = (attachmentsStr: string | null | undefined) => {
        if (!attachmentsStr) return [];
        try {
            return JSON.parse(attachmentsStr);
        } catch {
            return [];
        }
    };

    const getFileIcon = (type: string) => {
        if (type.startsWith('image/')) return <ImageIcon className="w-4 h-4" />;
        return <FileText className="w-4 h-4" />;
    };

    const formatFileSize = (bytes: number) => {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    };

    const fetchMessages = useCallback(async () => {
        if (!params?.id) return;
        try {
            const res = await fetch(`/api/hospital/cases/${params.id}/messages`);
            if (res.ok) {
                const payload = await res.json();
                setMessages(payload.messages || []);
            }
        } catch (error) {
            console.error('Failed to refresh messages', error);
        }
    }, [params?.id]);

    // Real-time polling for messages
    useEffect(() => {
        if (!params?.id) return;

        fetchMessages();
        const interval = setInterval(() => {
            fetchMessages();
        }, 5000); // Poll every 5 seconds

        return () => clearInterval(interval);
    }, [params?.id, fetchMessages]);

    const handleFileAttachment = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file || !params?.id) return;

        setUploadingAttachment(true);
        try {
            const formData = new FormData();
            formData.append('file', file);
            formData.append('caseId', Array.isArray(params.id) ? params.id[0] : params.id);

            const res = await fetch('/api/hospital/messages/attachments', {
                method: 'POST',
                body: formData,
            });

            if (res.ok) {
                const data = await res.json();
                setAttachments(prev => [...prev, data.attachment]);
            } else {
                const error = await res.json();
                alert(error.error || 'Failed to upload attachment');
            }
        } catch (error) {
            console.error('Error uploading attachment:', error);
            alert('Failed to upload attachment');
        } finally {
            setUploadingAttachment(false);
            // Reset file input
            event.target.value = '';
        }
    };

    const removeAttachment = (index: number) => {
        setAttachments(prev => prev.filter((_, i) => i !== index));
    };

    const handleExportConversation = async (format: 'json' | 'csv') => {
        if (!params?.id) return;
        try {
            const res = await fetch(`/api/hospital/messages/export?caseId=${params.id}&format=${format}`);
            if (res.ok) {
                const blob = await res.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `conversation-${params.id.slice(0, 8)}-${Date.now()}.${format}`;
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
                document.body.removeChild(a);
            } else {
                alert('Failed to export conversation');
            }
        } catch (error) {
            console.error('Error exporting conversation:', error);
            alert('Failed to export conversation');
        }
    };

    const filteredMessages = useMemo(() => {
        if (!messageSearchTerm) return messages;
        const searchLower = messageSearchTerm.toLowerCase();
        return messages.filter(msg =>
            msg.content.toLowerCase().includes(searchLower) ||
            msg.sender.name?.toLowerCase().includes(searchLower) ||
            msg.sender.email?.toLowerCase().includes(searchLower)
        );
    }, [messages, messageSearchTerm]);

    const assignmentBadge = useMemo(() => {
        if (!caseDetail) return null;
        const status = caseDetail.assignmentSla.status;
        const palette: Record<string, string> = {
            GREEN: 'bg-emerald-50 text-emerald-700 border-emerald-100',
            AMBER: 'bg-amber-50 text-amber-700 border-amber-100',
            RED: 'bg-rose-50 text-rose-700 border-rose-100',
        };
        const hours = Math.max(caseDetail.assignmentSla.remainingHours, 0);
        const copy =
            status === 'RED'
                ? 'SLA overdue'
                : status === 'AMBER'
                    ? `${hours}h to respond`
                    : `${hours}h buffer`;
        return (
            <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${palette[status]}`}>
                {copy}
            </span>
        );
    }, [caseDetail]);

    if (loading) {
        return (
            <div className="p-10 text-center text-gray-500">Loading case workspace…</div>
        );
    }

    if (error || !caseDetail) {
        return (
            <div className="p-10 text-center text-gray-500">
                {error || 'Case not found'}
                <button className="block mx-auto mt-4 text-blue-600 text-sm font-semibold" onClick={fetchCase}>
                    Retry
                </button>
            </div>
        );
    }

    return (
        <>
            <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div>
                        <p className="text-sm text-gray-500">Patient</p>
                        <p className="text-lg font-semibold text-gray-900">{caseDetail.patient.name}</p>
                        <p className="text-sm text-gray-500">{caseDetail.patient.email}</p>
                        <p className="text-xs text-gray-400 mt-1">Case ID: {caseDetail.referenceNumber || caseDetail.id.slice(0, 8).toUpperCase()}</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <StatusBadge status={getCaseUnifiedStatus(caseDetail)} />
                        {(caseDetail.status === 'IN_PROGRESS' || caseDetail.status === 'TRAVEL_BOOKED') && (
                            <button
                                onClick={handleCompleteTreatment}
                                disabled={statusUpdating}
                                className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-primary-dark disabled:opacity-50 transition-colors"
                            >
                                {statusUpdating ? 'Marking...' : 'Complete Treatment'}
                            </button>
                        )}
                        {caseDetail.assignment?.status === 'PENDING' && (
                            <button
                                onClick={() => setShowDeclineModal(true)}
                                className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors shadow-sm"
                            >
                                <X className="h-4 w-4" />
                                Decline Case
                            </button>
                        )}
                        {assignmentBadge}
                    </div>
                </div>
                <div className="grid gap-4 md:grid-cols-3">
                    <InfoTile label="Narrative" value={caseDetail.patientNarrative || 'Awaiting details'} />
                    <InfoTile label="Admin notes" value={caseDetail.adminNotes || '—'} />
                    <InfoTile
                        label="Diagnostics"
                        value={
                            caseDetail.requiredDiagnostics.length
                                ? caseDetail.requiredDiagnostics.map((diag) => `${diag.name} (${diag.status})`).join(', ')
                                : 'No diagnostics requested'
                        }
                    />
                </div>
                {caseDetail.assignment && (
                    <div className="grid gap-4 md:grid-cols-3">
                        <InfoTile
                            label="Assignment instructions"
                            value={caseDetail.assignment.instructions || 'No instructions provided yet.'}
                        />
                        <InfoTile
                            label="Assignment due"
                            value={
                                caseDetail.assignment.dueDate
                                    ? new Date(caseDetail.assignment.dueDate).toLocaleString()
                                    : 'Not defined'
                            }
                        />
                        <InfoTile label="Assignment status" value={caseDetail.assignment.status || 'PENDING'} />
                    </div>
                )}
                {caseDetail.review && (
                    <div className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50/50 p-4">
                        <div className="flex items-center gap-2 mb-2">
                            <span className="text-xl">🌟</span>
                            <h3 className="font-semibold text-emerald-900">Patient Feedback</h3>
                        </div>
                        <div className="grid gap-4 md:grid-cols-2">
                            <div>
                                <p className="text-sm text-emerald-700 font-medium">Hospital Rating</p>
                                <div className="flex gap-1 mt-1">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <span key={star} className={star <= caseDetail.review.ratingHospital ? 'text-emerald-500' : 'text-emerald-200'}>
                                            ★
                                        </span>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <p className="text-sm text-emerald-700 font-medium">Service Rating</p>
                                <div className="flex gap-1 mt-1">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <span key={star} className={star <= caseDetail.review.ratingService ? 'text-emerald-500' : 'text-emerald-200'}>
                                            ★
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>
                        {caseDetail.review.comment && (
                            <div className="mt-3">
                                <p className="text-sm text-emerald-700 font-medium">Patient Comments</p>
                                <p className="mt-1 text-sm text-gray-700 italic">"{caseDetail.review.comment}"</p>
                            </div>
                        )}
                    </div>
                )}
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                <section className="lg:col-span-2 space-y-6">
                    <QuoteBuilder
                        form={quoteForm}
                        setForm={setQuoteForm}
                        quotes={quotes}
                        saving={quoteSaving}
                        templates={quoteTemplates}
                        onSaveDraft={() => handleQuoteSubmit('DRAFT')}
                        onSubmit={() => handleQuoteSubmit('SUBMITTED')}
                        onApplyTemplate={handleApplyTemplate}
                        onSaveAsTemplate={() => setShowTemplateModal(true)}
                    />

                    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-semibold text-gray-900">Document Exchange</h2>
                        </div>
                        <FileUpload onUploadComplete={handleDocumentUpload} />
                        <div className="mt-6 space-y-4">
                            {documents.length === 0 && (
                                <p className="text-sm text-gray-500">No hospital documents uploaded yet.</p>
                            )}
                            {documents.map((doc) => (
                                <div key={doc.id} className="flex flex-col gap-2 rounded-xl border border-gray-100 p-4 md:flex-row md:items-center md:justify-between">
                                    <div>
                                        <p className="font-medium text-gray-900">{doc.name}</p>
                                        <p className="text-sm text-gray-500">
                                            Uploaded {new Date(doc.createdAt).toLocaleString()}
                                        </p>
                                    </div>
                                    <div className="flex flex-col gap-2 md:flex-row md:items-center md:gap-4">
                                        <label className="flex items-center gap-2 text-sm text-gray-600">
                                            <input
                                                type="checkbox"
                                                checked={doc.visibleToPatient}
                                                disabled={doc.scope !== 'HOSPITAL_UPLOAD'}
                                                onChange={(event) =>
                                                    doc.scope === 'HOSPITAL_UPLOAD' &&
                                                    toggleDocumentVisibility(doc.id, event.target.checked)
                                                }
                                                className="accent-blue-600"
                                            />
                                            Share with patient
                                            {doc.scope !== 'HOSPITAL_UPLOAD' && (
                                                <span className="text-xs text-gray-400">(managed by admin)</span>
                                            )}
                                        </label>
                                        <a
                                            href={doc.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-sm font-medium text-blue-600"
                                        >
                                            View
                                        </a>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">Case Timeline</h2>
                        {caseDetail.history && caseDetail.history.length > 0 ? (
                            <UnifiedTimeline events={caseDetail.unifiedTimeline} />
                        ) : (
                            <p className="text-sm text-gray-500">No activity logged yet.</p>
                        )}
                    </div>
                </section>

                <section className="space-y-6">
                    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-semibold text-gray-900">Secure Messaging</h2>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => handleExportConversation('json')}
                                    className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                                    title="Export as JSON"
                                >
                                    <Download className="w-4 h-4" />
                                </button>
                                <button
                                    onClick={() => handleExportConversation('csv')}
                                    className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
                                    title="Export as CSV"
                                >
                                    <FileText className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        {/* Message Search */}
                        <div className="mb-4 relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search messages..."
                                value={messageSearchTerm}
                                onChange={(e) => setMessageSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                            />
                        </div>

                        <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
                            {filteredMessages.length === 0 && (
                                <p className="text-sm text-gray-500">
                                    {messageSearchTerm ? 'No messages match your search.' : 'No messages in this thread yet.'}
                                </p>
                            )}
                            {filteredMessages.map((message) => {
                                const messageAttachments = parseAttachments(message.attachments);
                                return (
                                    <div key={message.id} className="rounded-xl bg-gray-50 p-3">
                                        <p className="text-sm text-gray-900">{message.content}</p>

                                        {/* Display attachments */}
                                        {messageAttachments.length > 0 && (
                                            <div className="mt-2 space-y-1">
                                                {messageAttachments.map((att: any, idx: number) => (
                                                    <a
                                                        key={idx}
                                                        href={att.url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="flex items-center gap-2 text-xs text-blue-600 hover:text-blue-700 p-2 bg-white rounded border border-gray-200"
                                                    >
                                                        {getFileIcon(att.type)}
                                                        <span className="flex-1 truncate">{att.name}</span>
                                                        <span className="text-gray-500">{formatFileSize(att.size)}</span>
                                                    </a>
                                                ))}
                                            </div>
                                        )}

                                        <p className="mt-2 text-xs text-gray-500">
                                            {message.sender.name || message.sender.email} •{' '}
                                            {new Date(message.createdAt).toLocaleString()}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Attachments Preview */}
                        {attachments.length > 0 && (
                            <div className="mt-4 space-y-2">
                                {attachments.map((att, idx) => (
                                    <div key={idx} className="flex items-center gap-2 p-2 bg-blue-50 rounded-lg border border-blue-200">
                                        <div className="flex items-center gap-2 flex-1">
                                            {getFileIcon(att.type)}
                                            <span className="text-sm text-gray-700 truncate">{att.name}</span>
                                            <span className="text-xs text-gray-500">{formatFileSize(att.size)}</span>
                                        </div>
                                        <button
                                            onClick={() => removeAttachment(idx)}
                                            className="p-1 text-red-600 hover:bg-red-100 rounded"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className="mt-4 space-y-2">
                            <textarea
                                className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                                rows={3}
                                placeholder="Share updates or ask clarifications..."
                                value={messageInput}
                                onChange={(event) => setMessageInput(event.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                                        handleMessageSend();
                                    }
                                }}
                            />
                            <div className="flex items-center gap-2">
                                <label className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer text-sm text-gray-700">
                                    <Paperclip className="w-4 h-4" />
                                    Attach File
                                    <input
                                        type="file"
                                        className="hidden"
                                        onChange={handleFileAttachment}
                                        disabled={uploadingAttachment}
                                        accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx,.txt"
                                    />
                                </label>
                                <button
                                    onClick={handleMessageSend}
                                    disabled={messageSending || (!messageInput.trim() && attachments.length === 0)}
                                    className="flex-1 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                                >
                                    {messageSending ? 'Sending…' : 'Send update'}
                                </button>
                            </div>
                            {uploadingAttachment && (
                                <p className="text-xs text-gray-500">Uploading attachment...</p>
                            )}
                        </div>
                    </div>

                    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-semibold text-gray-900">Clinical Team</h2>
                        </div>

                        <div className="space-y-4">
                            {/* Assign Doctor Form */}
                            <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 mb-6">
                                <p className="text-sm font-semibold text-gray-900 mb-3">Assign Clinical Staff</p>
                                <div className="grid gap-4 md:grid-cols-2 mb-4">
                                    <label className="flex flex-col gap-1 text-xs text-gray-500">
                                        Doctor
                                        <select
                                            value={assignmentForm.doctorId}
                                            onChange={(e) => setAssignmentForm({ ...assignmentForm, doctorId: e.target.value })}
                                            className="mt-1 block w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                                        >
                                            <option value="">Select Doctor</option>
                                            {availableDoctors.map((doc) => (
                                                <option key={doc.id} value={doc.id}>
                                                    {doc.title} {doc.name} - {doc.specialization}
                                                </option>
                                            ))}
                                        </select>
                                    </label>
                                    <label className="flex flex-col gap-1 text-xs text-gray-500">
                                        Role
                                        <select
                                            value={assignmentForm.role}
                                            onChange={(e) => setAssignmentForm({ ...assignmentForm, role: e.target.value })}
                                            className="mt-1 block w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                                        >
                                            <option value="PRIMARY">Primary Physician</option>
                                            <option value="SURGEON">Surgeon</option>
                                            <option value="CONSULTANT">Consultant</option>
                                            <option value="ASSISTANT">Assistant</option>
                                        </select>
                                    </label>
                                </div>
                                <div className="mb-4">
                                    <label className="flex flex-col gap-1 text-xs text-gray-500">
                                        Notes
                                        <input
                                            type="text"
                                            placeholder="Internal notes for this assignment..."
                                            value={assignmentForm.notes}
                                            onChange={(e) => setAssignmentForm({ ...assignmentForm, notes: e.target.value })}
                                            className="mt-1 block w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                                        />
                                    </label>
                                </div>

                                {assignmentError && (
                                    <div className={`mb-4 p-3 rounded-lg text-xs flex flex-col gap-1 ${assignmentError.code === 'SPECIALTY_MISMATCH'
                                        ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                        : 'bg-red-50 text-red-700 border border-red-200'
                                        }`}>
                                        <div className="flex items-center gap-2 font-bold uppercase tracking-wider">
                                            <span>{assignmentError.code === 'SPECIALTY_MISMATCH' ? '⚠️ Specialty Mismatch' : '🚫 Assignment Restricted'}</span>
                                        </div>
                                        <p>{assignmentError.message}</p>
                                        {assignmentError.code === 'WORKLOAD_EXCEEDED' && (
                                            <p className="mt-1 font-semibold">Current: {assignmentError.current} / Limit: {assignmentError.limit}</p>
                                        )}
                                    </div>
                                )}

                                <button
                                    onClick={handleAssignDoctor}
                                    disabled={assigningDoctor || !assignmentForm.doctorId}
                                    className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                                >
                                    {assigningDoctor ? 'Assigning...' : 'Add to Team'}
                                </button>
                            </div>

                            {/* Current Assignments */}
                            <div>
                                <p className="text-sm font-semibold text-gray-900 mb-3">Current Assignments</p>
                                {assignments.length === 0 ? (
                                    <p className="text-sm text-gray-500">No doctors assigned yet.</p>
                                ) : (
                                    <div className="space-y-3">
                                        {assignments.map((a) => (
                                            <div key={a.id} className="flex items-center justify-between p-3 bg-white rounded-xl border border-gray-100">
                                                <div>
                                                    <p className="font-medium text-gray-900">
                                                        {a.doctor.title} {a.doctor.name}
                                                    </p>
                                                    <p className="text-xs text-gray-500">
                                                        {a.role} • {a.doctor.specialization}
                                                    </p>
                                                    {a.notes && <p className="text-xs text-gray-400 italic mt-1">{a.notes}</p>}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </section>
            </div>

            {/* Decline Case Modal */}
            {showDeclineModal && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
                        <div className="mb-4 flex items-center justify-between">
                            <h3 className="text-xl font-bold text-gray-900">Decline Assignment</h3>
                            <button
                                onClick={() => setShowDeclineModal(false)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <X className="h-6 w-6" />
                            </button>
                        </div>
                        <p className="mb-4 text-sm text-gray-600">
                            Please provide a reason for declining this assignment. This information will be shared with the Admin team to help them re-assign the case.
                        </p>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Reason for Declining
                                </label>
                                <textarea
                                    value={declineReason}
                                    onChange={(e) => setDeclineReason(e.target.value)}
                                    placeholder="e.g., Doctor unavailable, Specialist mismatch, etc."
                                    className="w-full h-32 rounded-xl border border-gray-300 p-3 focus:border-red-500 focus:ring-1 focus:ring-red-500"
                                />
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button
                                    onClick={() => setShowDeclineModal(false)}
                                    className="flex-1 rounded-xl border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleDeclineCase}
                                    disabled={declining || !declineReason.trim()}
                                    className="flex-1 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                                >
                                    {declining ? 'Declining...' : 'Confirm Decline'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Save Template Modal */}
            {showTemplateModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
                        <div className="p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-xl font-bold text-gray-900">Save as Template</h2>
                                <button
                                    onClick={() => {
                                        setShowTemplateModal(false);
                                        setTemplateName('');
                                    }}
                                    className="text-gray-400 hover:text-gray-600"
                                >
                                    <X className="w-6 h-6" />
                                </button>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Template Name *
                                    </label>
                                    <input
                                        type="text"
                                        value={templateName}
                                        onChange={(e) => setTemplateName(e.target.value)}
                                        placeholder="e.g., Heart Surgery - Standard"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                                        autoFocus
                                    />
                                </div>
                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                                    <p className="text-sm text-blue-800">
                                        This will save the current quote form as a reusable template. You can apply it to future quotes to speed up the process.
                                    </p>
                                </div>
                                <div className="flex gap-3 pt-4">
                                    <button
                                        onClick={handleSaveAsTemplate}
                                        disabled={savingTemplate || !templateName.trim()}
                                        className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                    >
                                        {savingTemplate ? (
                                            <>
                                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                                Saving...
                                            </>
                                        ) : (
                                            <>
                                                <Save className="w-4 h-4" />
                                                Save Template
                                            </>
                                        )}
                                    </button>
                                    <button
                                        onClick={() => {
                                            setShowTemplateModal(false);
                                            setTemplateName('');
                                        }}
                                        className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

function InfoTile({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
            <p className="text-xs uppercase tracking-wide text-gray-400">{label}</p>
            <p className="mt-1 text-sm text-gray-700">{value}</p>
        </div>
    );
}

function QuoteBuilder({
    form,
    setForm,
    quotes,
    saving,
    templates,
    onSaveDraft,
    onSubmit,
    onApplyTemplate,
    onSaveAsTemplate,
}: {
    form: QuoteFormState;
    setForm: Dispatch<SetStateAction<QuoteFormState>>;
    quotes: Quote[];
    saving: boolean;
    templates?: any[];
    onSaveDraft: () => void;
    onSubmit: () => void;
    onApplyTemplate?: (template: any) => void;
    onSaveAsTemplate?: () => void;
}) {
    const [showTemplateDropdown, setShowTemplateDropdown] = useState(false);

    // Close template dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as HTMLElement;
            if (!target.closest('[data-template-dropdown]')) {
                setShowTemplateDropdown(false);
            }
        };
        document.addEventListener('click', handleClickOutside);
        return () => document.removeEventListener('click', handleClickOutside);
    }, []);

    const handleChange = (field: keyof QuoteFormState, value: any) => {
        setForm({ ...form, [field]: value });
    };

    const handleBreakdownChange = (field: keyof QuoteFormState['costBreakdown'], value: string) => {
        setForm({ ...form, costBreakdown: { ...form.costBreakdown, [field]: value } });
    };

    return (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="flex flex-col gap-2 mb-6 md:flex-row md:items-center md:justify-between">
                <div>
                    <h2 className="text-lg font-semibold text-gray-900">Quote Builder</h2>
                    <p className="text-sm text-gray-500">Draft a breakdown and submit to the admin desk.</p>
                </div>
                <div className="flex gap-2">
                    {/* Template Dropdown */}
                    {templates && templates.length > 0 && (
                        <div className="relative" data-template-dropdown>
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setShowTemplateDropdown(!showTemplateDropdown);
                                }}
                                className="flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 hover:border-gray-400"
                            >
                                <FileText className="w-4 h-4" />
                                Templates
                            </button>
                            {showTemplateDropdown && (
                                <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-gray-200 z-10 max-h-64 overflow-y-auto">
                                    <div className="py-1">
                                        {templates.map((template) => (
                                            <button
                                                key={template.id}
                                                onClick={() => {
                                                    onApplyTemplate?.(template);
                                                    setShowTemplateDropdown(false);
                                                }}
                                                className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                            >
                                                <div className="font-medium">{template.name}</div>
                                                <div className="text-xs text-gray-500 truncate">
                                                    {template.template.procedureName || 'No procedure name'}
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                    <button
                        onClick={onSaveDraft}
                        disabled={saving}
                        className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 hover:border-gray-400 disabled:opacity-50"
                    >
                        {saving ? 'Saving…' : 'Save draft'}
                    </button>
                    <button
                        onClick={onSubmit}
                        disabled={saving}
                        className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                        {saving ? 'Submitting…' : 'Submit quote'}
                    </button>
                    {onSaveAsTemplate && (
                        <button
                            onClick={onSaveAsTemplate}
                            className="flex items-center gap-2 rounded-xl border border-blue-200 px-4 py-2 text-sm font-semibold text-blue-600 hover:bg-blue-50"
                            title="Save current quote as template"
                        >
                            <Save className="w-4 h-4" />
                            Save Template
                        </button>
                    )}
                </div>
            </div>

            <div className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                    <TextField label="Procedure name" value={form.procedureName} onChange={(value) => handleChange('procedureName', value)} />
                    <TextField label="Room type" value={form.roomType} onChange={(value) => handleChange('roomType', value)} />
                </div>
                <div className="grid gap-4 md:grid-cols-3">
                    <TextField label="Cost min" type="number" value={form.costMin} onChange={(value) => handleChange('costMin', value)} />
                    <TextField label="Cost max" type="number" value={form.costMax} onChange={(value) => handleChange('costMax', value)} />
                    <TextField label="Currency" value={form.currency} onChange={(value) => handleChange('currency', value)} />
                </div>
                <div className="grid gap-4 md:grid-cols-3">
                    <TextField label="Hospital stay days" type="number" value={form.hospitalStayDays} onChange={(value) => handleChange('hospitalStayDays', value)} />
                    <TextField label="Total stay days" type="number" value={form.totalStayDays} onChange={(value) => handleChange('totalStayDays', value)} />
                    <TextField label="Valid until" type="date" value={form.validUntil} onChange={(value) => handleChange('validUntil', value)} />
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                    <TextArea label="Inclusions" value={form.inclusions} onChange={(value) => handleChange('inclusions', value)} />
                    <TextArea label="Exclusions" value={form.exclusions} onChange={(value) => handleChange('exclusions', value)} />
                </div>
                <TextArea label="Notes" value={form.notes} onChange={(value) => handleChange('notes', value)} />
                <TextArea label="Terms & Conditions" value={form.termsAndConditions} onChange={(value) => handleChange('termsAndConditions', value)} />
                <div>
                    <p className="text-sm font-medium text-gray-900 mb-3">Cost breakdown</p>
                    <div className="grid gap-4 md:grid-cols-4">
                        <TextField label="Procedure" type="number" value={form.costBreakdown.procedure} onChange={(value) => handleBreakdownChange('procedure', value)} />
                        <TextField label="Stay" type="number" value={form.costBreakdown.stay} onChange={(value) => handleBreakdownChange('stay', value)} />
                        <TextField label="Medications" type="number" value={form.costBreakdown.medications} onChange={(value) => handleBreakdownChange('medications', value)} />
                        <TextField label="Misc" type="number" value={form.costBreakdown.misc} onChange={(value) => handleBreakdownChange('misc', value)} />
                    </div>
                </div>
            </div>

            <div className="mt-8">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">Quote history</h3>
                {quotes.length === 0 ? (
                    <p className="text-sm text-gray-500">No quotes yet.</p>
                ) : (
                    <div className="space-y-3">
                        {quotes.map((quote) => (
                            <div key={quote.id} className="flex items-center justify-between rounded-xl border border-gray-100 p-3">
                                <div>
                                    <p className="font-medium text-gray-900">{quote.procedureName}</p>
                                    <p className="text-xs text-gray-500">
                                        {quote.status} • Last updated {new Date(quote.updatedAt).toLocaleString()}
                                    </p>
                                </div>
                                <p className="text-sm font-semibold text-gray-900">
                                    {quote.currency} {quote.costMin.toLocaleString()} - {quote.costMax.toLocaleString()}
                                </p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

function TextField({
    label,
    value,
    onChange,
    type = 'text',
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    type?: string;
}) {
    return (
        <label className="flex flex-col gap-1 text-sm text-gray-600">
            {label}
            <input
                type={type}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                className="rounded-xl border border-gray-200 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
        </label>
    );
}

function TextArea({
    label,
    value,
    onChange,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
}) {
    return (
        <label className="flex flex-col gap-1 text-sm text-gray-600">
            {label}
            <textarea
                value={value}
                onChange={(event) => onChange(event.target.value)}
                rows={3}
                className="rounded-xl border border-gray-200 px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
        </label>
    );
}

function parseBreakdown(breakdown: string | null) {
    if (!breakdown) {
        return { procedure: '', stay: '', medications: '', misc: '' };
    }
    try {
        const parsed = JSON.parse(breakdown);
        return {
            procedure: parsed.procedure?.toString() || '',
            stay: parsed.stay?.toString() || '',
            medications: parsed.medications?.toString() || '',
            misc: parsed.misc?.toString() || '',
        };
    } catch {
        return { procedure: '', stay: '', medications: '', misc: '' };
    }
}

