'use client';

import { Dispatch, SetStateAction, useCallback, useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import HospitalLayout from '@/components/hospital/HospitalLayout';
import { hospitalNavLinks } from '@/lib/hospitalNav';
import FileUpload from '@/components/FileUpload';
import { CaseTimeline } from '@/components/dashboard/CaseTimeline';

interface CaseMessage {
    id: string;
    content: string;
    createdAt: string;
    sender: {
        name: string | null;
        role: string;
        email: string | null;
    };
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
    const [quoteSaving, setQuoteSaving] = useState(false);
    const [messageInput, setMessageInput] = useState('');
    const [messageSending, setMessageSending] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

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
            costBreakdown: parseBreakdown(latest.costBreakdown),
        });
    };

    useEffect(() => {
        if (sessionStatus === 'authenticated') {
            fetchCase();
        }
    }, [sessionStatus, fetchCase]);

    const handleQuoteSubmit = async (nextStatus: 'DRAFT' | 'SUBMITTED') => {
        if (!params?.id) return;
        setQuoteSaving(true);
        try {
            const res = await fetch(`/api/hospital/cases/${params.id}/quotes`, {
                method: 'POST',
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
            alert(nextStatus === 'SUBMITTED' ? 'Quote submitted to admin.' : 'Draft saved.');
        } catch (err: any) {
            alert(err.message || 'Failed to save quote');
        } finally {
            setQuoteSaving(false);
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
        if (!messageInput.trim() || !params?.id) return;
        setMessageSending(true);
        try {
            const res = await fetch(`/api/hospital/cases/${params.id}/messages`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ content: messageInput.trim() }),
            });
            if (!res.ok) {
                const payload = await res.json().catch(() => ({}));
                throw new Error(payload.error || 'Unable to send message');
            }
            setMessageInput('');
            await fetchMessages();
        } catch (err: any) {
            alert(err.message || 'Failed to send message');
        } finally {
            setMessageSending(false);
        }
    };

    const fetchMessages = async () => {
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
    };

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
            <HospitalLayout navLinks={hospitalNavLinks} title="Loading case">
                <div className="p-10 text-center text-gray-500">Loading case workspace…</div>
            </HospitalLayout>
        );
    }

    if (error || !caseDetail) {
        return (
            <HospitalLayout navLinks={hospitalNavLinks} title="Hospital Cases">
                <div className="p-10 text-center text-gray-500">
                    {error || 'Case not found'}
                    <button className="block mx-auto mt-4 text-blue-600 text-sm font-semibold" onClick={fetchCase}>
                        Retry
                    </button>
                </div>
            </HospitalLayout>
        );
    }

    return (
        <HospitalLayout navLinks={hospitalNavLinks} title={`Case #${caseDetail.id.slice(0, 8)}`} subtitle={caseDetail.treatmentType || 'Treatment pending'}>
            <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div>
                        <p className="text-sm text-gray-500">Patient</p>
                        <p className="text-lg font-semibold text-gray-900">{caseDetail.patient.name}</p>
                        <p className="text-sm text-gray-500">{caseDetail.patient.email}</p>
                    </div>
                    {assignmentBadge}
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
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                <section className="lg:col-span-2 space-y-6">
                    <QuoteBuilder
                        form={quoteForm}
                        setForm={setQuoteForm}
                        quotes={quotes}
                        saving={quoteSaving}
                        onSaveDraft={() => handleQuoteSubmit('DRAFT')}
                        onSubmit={() => handleQuoteSubmit('SUBMITTED')}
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
                            <CaseTimeline history={caseDetail.history} />
                        ) : (
                            <p className="text-sm text-gray-500">No activity logged yet.</p>
                        )}
                    </div>
                </section>

                <section className="space-y-6">
                    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">Secure Messaging</h2>
                        <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
                            {messages.length === 0 && <p className="text-sm text-gray-500">No messages in this thread yet.</p>}
                            {messages.map((message) => (
                                <div key={message.id} className="rounded-xl bg-gray-50 p-3">
                                    <p className="text-sm text-gray-900">{message.content}</p>
                                    <p className="mt-2 text-xs text-gray-500">
                                        {message.sender.name || message.sender.email} •{' '}
                                        {new Date(message.createdAt).toLocaleString()}
                                    </p>
                                </div>
                            ))}
                        </div>
                        <div className="mt-4 space-y-2">
                            <textarea
                                className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                                rows={3}
                                placeholder="Share updates or ask clarifications..."
                                value={messageInput}
                                onChange={(event) => setMessageInput(event.target.value)}
                            />
                            <button
                                onClick={handleMessageSend}
                                disabled={messageSending || !messageInput.trim()}
                                className="w-full rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                            >
                                {messageSending ? 'Sending…' : 'Send update'}
                            </button>
                        </div>
                    </div>
                </section>
            </div>
        </HospitalLayout>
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
    onSaveDraft,
    onSubmit,
}: {
    form: QuoteFormState;
    setForm: Dispatch<SetStateAction<QuoteFormState>>;
    quotes: Quote[];
    saving: boolean;
    onSaveDraft: () => void;
    onSubmit: () => void;
}) {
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

