'use client';

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter, useParams } from "next/navigation";
import {
    Calendar, Users, Clock, ClipboardList, ArrowLeft,
    FileText, User, MapPin, Globe, History, MessageSquare,
    Info, ExternalLink, Download, Send, CheckCircle2, AlertCircle
} from "lucide-react";
import Link from 'next/link';
import StatusBadge from '@/components/dashboard/StatusBadge';
import { getCaseUnifiedStatus } from '@/lib/case-status';
import { UnifiedTimeline } from '@/components/dashboard/UnifiedTimeline';

export default function DoctorCaseDetailPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const params = useParams();
    const [caseData, setCaseData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [medicalOpinion, setMedicalOpinion] = useState("");
    const [treatmentPlan, setTreatmentPlan] = useState("");
    const [successMsg, setSuccessMsg] = useState<string | null>(null);

    useEffect(() => {
        if (status === 'unauthenticated') {
            router.push('/login');
            return;
        }

        if (status === 'authenticated' && session?.user?.role === 'DOCTOR') {
            fetchCaseDetail();
        } else if (status === 'authenticated') {
            router.push('/');
        }
    }, [status, session, router, params.id]);

    const fetchCaseDetail = async () => {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/doctor/cases/${params.id}`, {
                credentials: 'include',
                headers: {
                    'Authorization': `Bearer ${(session as any)?.accessToken || ''}`,
                },
            });
            if (res.ok) {
                const data = await res.json();
                setCaseData(data.case);
                // Pre-fill fields with existing medical opinion/plan if available
                setMedicalOpinion(data.case.hospitalMedicalInfo?.opinion || "");
                setTreatmentPlan(data.case.hospitalMedicalInfo?.plan || "");
            } else {
                const data = await res.json();
                setError(data.error || 'Failed to fetch case details');
            }
        } catch (error) {
            console.error('Error fetching case detail:', error);
            setError('An error occurred while fetching case details');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmitOpinion = async () => {
        setSubmitting(true);
        setError(null);
        setSuccessMsg(null);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/doctor/cases/${params.id}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${(session as any)?.accessToken || ''}`,
                },
                credentials: 'include',
                body: JSON.stringify({ medicalOpinion, treatmentPlan }),
            });
            if (res.ok) {
                setSuccessMsg("Clinical response submitted for Admin review.");
                fetchCaseDetail(); // Refresh to show updated status
            } else {
                const data = await res.json();
                setError(data.error || "Failed to submit response");
            }
        } catch (err) {
            setError("An error occurred during submission");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading || status === 'loading') {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (error || !caseData) {
        return (
            <div className="max-w-4xl mx-auto p-8 text-center">
                <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Info className="text-red-600" size={32} />
                </div>
                <h2 className="text-xl font-bold text-slate-800">Something went wrong</h2>
                <p className="text-slate-500 mt-2">{error || "We couldn't find this case."}</p>
                <Link href="/doctor" className="mt-6 inline-flex items-center text-blue-600 font-medium">
                    <ArrowLeft size={16} className="mr-2" /> Back to Dashboard
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link href="/doctor" className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                        <ArrowLeft size={20} className="text-slate-600" />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800">Case Details</h1>
                        <p className="text-slate-500 text-sm">Case ID: {caseData.referenceNumber || caseData.id.slice(0, 8).toUpperCase()}</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 rounded-full text-sm font-semibold border ${caseData.assignment.status === 'ACCEPTED' ? 'bg-green-50 text-green-700 border-green-100' :
                        caseData.assignment.status === 'ASSIGNED' ? 'bg-amber-50 text-amber-700 border-amber-100' :
                            'bg-slate-50 text-slate-700 border-slate-100'
                        }`}>
                        {caseData.assignment.status}
                    </span>
                    <span className="px-3 py-1 rounded-full text-sm font-semibold bg-blue-50 text-blue-700 border border-blue-100">
                        Role: {caseData.assignment.role}
                    </span>
                    {/* Consultation payment status - shown for clinical workflow only, no pricing details */}
                    <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold border ${caseData.isConsultationPaid ? 'bg-green-50 text-green-700 border-green-100' : 'bg-amber-50 text-amber-700 border-amber-100'}`}>
                        {caseData.isConsultationPaid ? <CheckCircle2 size={14} /> : <Clock size={14} />}
                        {caseData.isConsultationPaid ? 'Consultation Paid' : 'Payment Pending'}
                    </div>
                    <StatusBadge status={getCaseUnifiedStatus(caseData)} />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Content */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Patient Overview */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                        <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
                            <User size={20} className="text-blue-600" /> Patient Overview
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-3">
                                <InfoItem label="Full Name" value={caseData.patient.name} />
                                <InfoItem label="Email" value={caseData.patient.email} />
                                <InfoItem label="Phone" value={caseData.patient.phone || 'N/A'} />
                            </div>
                            <div className="space-y-3">
                                <InfoItem label="Location" icon={<MapPin size={14} />} value={caseData.patient.country || 'N/A'} />
                                <InfoItem label="Treatment Type" value={caseData.treatmentType || 'General Consultation'} />
                                <InfoItem label="Assigned Date" value={new Date(caseData.assignment.assignedAt).toLocaleDateString()} />
                            </div>
                        </div>
                    </div>

                    {/* Medical Information */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                        <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
                            <FileText size={20} className="text-blue-600" /> Medical Information
                        </h2>
                        {caseData.medicalInfo ? (
                            <div className="space-y-4">
                                <div>
                                    <h3 className="text-sm font-semibold text-slate-700 mb-1">Chief Complaint / Narrative</h3>
                                    <p className="text-sm text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100">
                                        {caseData.medicalInfo.narrative || caseData.medicalInfo.description || 'No detailed narrative provided.'}
                                    </p>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <InfoItem label="Current Condition" value={caseData.medicalInfo.condition || 'N/A'} />
                                    <InfoItem label="Preferred Department" value={caseData.medicalInfo.department || 'N/A'} />
                                </div>
                            </div>
                        ) : (
                            <p className="text-sm text-slate-500 italic">No detailed medical information available for this enquiry.</p>
                        )}
                    </div>

                    {/* Documents */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                        <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
                            <FileText size={20} className="text-blue-600" /> Documents & Clinical Records
                        </h2>
                        {caseData.documents && caseData.documents.length > 0 ? (
                            <div className="grid gap-3">
                                {caseData.documents.map((doc: any) => (
                                    <div key={doc.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100 hover:border-blue-200 transition-colors">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center border border-slate-200">
                                                <FileText size={20} className="text-slate-400" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-slate-900 truncate max-w-[200px]">{doc.name}</p>
                                                <p className="text-xs text-slate-500">{new Date(doc.createdAt).toLocaleDateString()}</p>
                                            </div>
                                        </div>
                                        <a
                                            href={doc.url}
                                            target="_blank"
                                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                            title="View/Download"
                                        >
                                            <Download size={18} />
                                        </a>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-sm text-slate-500 text-center py-6 bg-slate-50 rounded-xl border border-dashed border-slate-200">No documents uploaded for this case yet.</p>
                        )}
                    </div>

                    {/* Clinical Response Form */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 ring-2 ring-blue-50">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                                <ClipboardList size={20} className="text-blue-600" /> Clinical Response
                            </h2>
                            {caseData.hospitalAssignmentStatus === 'SUBMITTED' && (
                                <span className="flex items-center gap-1.5 text-amber-600 text-xs font-bold bg-amber-50 px-2.5 py-1 rounded-full border border-amber-100">
                                    <Clock size={12} /> Pending Admin Review
                                </span>
                            )}
                            {caseData.hospitalAssignmentStatus === 'APPROVED' && (
                                <span className="flex items-center gap-1.5 text-green-600 text-xs font-bold bg-green-50 px-2.5 py-1 rounded-full border border-green-100">
                                    <CheckCircle2 size={12} /> Approved & Visible to Patient
                                </span>
                            )}
                        </div>

                        <p className="text-sm text-slate-500 mb-6">
                            Provide your clinical assessment and proposed treatment plan. Once submitted, it will be reviewed by the Admin team before being shared with the patient.
                        </p>

                        <div className="space-y-6">
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2">Medical Opinion / Diagnosis</label>
                                <textarea
                                    value={medicalOpinion}
                                    onChange={(e) => setMedicalOpinion(e.target.value)}
                                    placeholder="Enter your clinical summary, diagnosis, and medical advice..."
                                    className="w-full min-h-[150px] p-4 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 text-sm transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2">Proposed Treatment Plan</label>
                                <textarea
                                    value={treatmentPlan}
                                    onChange={(e) => setTreatmentPlan(e.target.value)}
                                    placeholder="Outline the recommended procedures, timeline, and recovery expectations..."
                                    className="w-full min-h-[150px] p-4 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 text-sm transition-all"
                                />
                            </div>

                            {error && (
                                <div className="p-4 bg-red-50 text-red-700 text-sm rounded-xl flex items-center gap-3 border border-red-100">
                                    <AlertCircle size={18} /> {error}
                                </div>
                            )}

                            {successMsg && (
                                <div className="p-4 bg-green-50 text-green-700 text-sm rounded-xl flex items-center gap-3 border border-green-100">
                                    <CheckCircle2 size={18} /> {successMsg}
                                </div>
                            )}

                            <div className="flex justify-end">
                                <button
                                    onClick={handleSubmitOpinion}
                                    disabled={submitting || !medicalOpinion || !treatmentPlan}
                                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-blue-200 transition-all active:scale-95"
                                >
                                    {submitting ? (
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    ) : (
                                        <Send size={18} />
                                    )}
                                    {caseData.hospitalAssignmentStatus === 'SUBMITTED' ? 'Update Submission' : 'Submit Clinical Response'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sidebar Info */}
                <div className="space-y-6">
                    {/* Assignment Notes */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                        <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4">Assignment Context</h2>
                        <div className="space-y-4">
                            <div>
                                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-tight mb-1">Notes from Hospital</h3>
                                <p className="text-sm text-slate-600">
                                    {caseData.assignment.notes || 'No specific instructions provided.'}
                                </p>
                            </div>
                            <div className="pt-4 border-t border-slate-50">
                                <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-tight mb-4">Case Activity</h3>
                                <div className="max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                                    <UnifiedTimeline events={caseData.unifiedTimeline} />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Quick Actions/Connect */}
                    <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-6 rounded-2xl shadow-lg text-white">
                        <h2 className="text-lg font-semibold mb-4">Collaboration</h2>
                        <p className="text-blue-100 text-sm mb-6">Connect with the hospital team or the patient for follow-up questions.</p>
                        <div className="space-y-3">
                            <button className="w-full bg-white text-blue-700 px-4 py-2 rounded-xl text-sm font-bold flex items-center justify-center gap-2 hover:bg-blue-50 transition-colors">
                                <MessageSquare size={16} /> Open Group Chat
                            </button>
                            <button className="w-full bg-blue-500 bg-opacity-30 border border-blue-400 border-opacity-30 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center justify-center gap-2 hover:bg-opacity-40 transition-colors">
                                <Clock size={16} /> Request Consultation
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function InfoItem({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) {
    return (
        <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-tight">{label}</p>
            <div className="flex items-center gap-2 mt-0.5">
                {icon && <span className="text-slate-400">{icon}</span>}
                <p className="text-sm font-medium text-slate-800">{value}</p>
            </div>
        </div>
    );
}
