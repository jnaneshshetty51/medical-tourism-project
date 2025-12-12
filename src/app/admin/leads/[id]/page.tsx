'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
    User, Phone, Mail, MapPin, Calendar,
    Activity, MessageCircle, FileText,
    ArrowLeft, ExternalLink, ShieldCheck, AlertTriangle
} from 'lucide-react';

interface LeadDetailProps {
    params: Promise<{ id: string }>;
}

export default function LeadDetailPage({ params }: LeadDetailProps) {
    const router = useRouter();
    const [lead, setLead] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [id, setId] = useState<string>('');
    const [isAddingNote, setIsAddingNote] = useState(false);
    const [noteContent, setNoteContent] = useState('');

    useEffect(() => {
        const resolveParams = async () => {
            const resolved = await params;
            setId(resolved.id);
            fetchLeadDetails(resolved.id);
        };
        resolveParams();
    }, [params]);

    const fetchLeadDetails = async (leadId: string) => {
        try {
            const res = await fetch(`/api/admin/leads/${leadId}`);
            const data = await res.json();
            if (res.ok) {
                setLead(data.lead);
            } else {
                console.error('Failed to fetch lead:', data.error);
            }
        } catch (error) {
            console.error('Error fetching lead details:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddNote = async () => {
        if (!noteContent.trim()) return;

        try {
            const res = await fetch(`/api/admin/leads/${id}/activity`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    type: 'NOTE_ADDED',
                    description: noteContent,
                }),
            });

            if (res.ok) {
                setNoteContent('');
                setIsAddingNote(false);
                fetchLeadDetails(id); // Refresh timeline
            } else {
                alert('Failed to add note');
            }
        } catch (error) {
            console.error('Error adding note:', error);
        }
    };

    if (loading) {
        return <div className="flex h-screen items-center justify-center text-gray-500">Loading lead details...</div>;
    }

    if (!lead) {
        return <div className="flex h-screen items-center justify-center text-red-500">Lead not found</div>;
    }

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            {/* Header */}
            <div className="mb-6 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button onClick={() => router.back()} className="p-2 hover:bg-white rounded-full transition-colors">
                        <ArrowLeft size={20} className="text-gray-600" />
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">{lead.name || 'Unnamed Lead'}</h1>
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                            <span>ID: {lead.id}</span>
                            <span>•</span>
                            <span>Created {new Date(lead.createdAt).toLocaleDateString()}</span>
                        </div>
                    </div>
                </div>
                <div className="flex gap-3">
                    <button className="px-4 py-2 border border-gray-300 bg-white text-gray-700 rounded-lg hover:bg-gray-50 font-medium">
                        Edit
                    </button>
                    <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium shadow-sm">
                        Convert to Case
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Column 1: Patient Context (3 cols) */}
                <div className="lg:col-span-3 space-y-6">
                    {/* Contact Card */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                        <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wide mb-4">Contact Info</h3>
                        <div className="space-y-4">
                            <div className="flex items-start gap-3">
                                <Mail size={18} className="text-gray-400 mt-0.5" />
                                <div className="overflow-hidden">
                                    <p className="text-xs text-gray-500">Email</p>
                                    <p className="text-sm font-medium text-gray-900 truncate" title={lead.email}>{lead.email}</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <Phone size={18} className="text-gray-400 mt-0.5" />
                                <div>
                                    <p className="text-xs text-gray-500">Phone</p>
                                    <p className="text-sm font-medium text-gray-900">{lead.phone || '—'}</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <MapPin size={18} className="text-gray-400 mt-0.5" />
                                <div>
                                    <p className="text-xs text-gray-500">Location</p>
                                    <p className="text-sm font-medium text-gray-900">{lead.country || 'Unknown'}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Source & Tags */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                        <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wide mb-4">Source & Attribution</h3>
                        <div className="space-y-3">
                            <div>
                                <p className="text-xs text-gray-500 mb-1">Source</p>
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                                    {lead.source || 'Direct'}
                                </span>
                            </div>
                            {lead.tags && lead.tags.length > 0 && (
                                <div>
                                    <p className="text-xs text-gray-500 mb-2">Tags</p>
                                    <div className="flex flex-wrap gap-2">
                                        {lead.tags.map((tag: string) => (
                                            <span key={tag} className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">#{tag}</span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Column 2: Treatment & Score (5 cols) */}
                <div className="lg:col-span-5 space-y-6">
                    {/* Status & Hospital */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-xs text-gray-500 mb-1">Status</p>
                                <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold 
                                    ${lead.status === 'NEW' ? 'bg-blue-100 text-blue-700' :
                                        lead.status === 'CONVERTED' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                                    {lead.status.replace(/_/g, ' ')}
                                </span>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 mb-1">Assigned Hospital</p>
                                <div className="flex items-center gap-2">
                                    <ShieldCheck size={16} className="text-blue-500" />
                                    <span className="font-medium text-gray-900">{lead.hospital?.name}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* AI Score Card */}
                    <div className="bg-gradient-to-br from-indigo-50 to-white rounded-xl shadow-sm border border-indigo-100 p-6">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                                <div className="p-2 bg-indigo-100 rounded-lg text-indigo-600">
                                    <Activity size={20} />
                                </div>
                                <h3 className="font-semibold text-gray-900">Lead Score</h3>
                            </div>
                            <div className="text-3xl font-bold text-indigo-600">{lead.score}</div>
                        </div>

                        <div className="space-y-3">
                            <div>
                                <div className="flex justify-between text-sm mb-1">
                                    <span className="text-gray-600">Temperature</span>
                                    <span className={`font-medium ${lead.temperature === 'HOT' ? 'text-red-500' : 'text-blue-500'}`}>
                                        {lead.temperature}
                                    </span>
                                </div>
                                <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                                    <div
                                        className={`h-full rounded-full ${lead.temperature === 'HOT' ? 'bg-red-500' : 'bg-blue-500'}`}
                                        style={{ width: `${lead.score}%` }}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-indigo-100">
                                <div className="text-center">
                                    <p className="text-xs text-gray-500">Budget</p>
                                    <p className="font-medium text-gray-900">{lead.budgetRange || '—'}</p>
                                </div>
                                <div className="text-center border-l border-indigo-100">
                                    <p className="text-xs text-gray-500">Urgency</p>
                                    <p className="font-medium text-gray-900 text-xs mt-1">{lead.urgency?.replace(/_/g, ' ') || '—'}</p>
                                </div>
                                <div className="text-center border-l border-indigo-100">
                                    <p className="text-xs text-gray-500">Treatment</p>
                                    <p className="font-medium text-gray-900 truncate px-1" title={lead.treatmentType}>{lead.treatmentType || '—'}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Treatment Details */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                        <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wide mb-4">Clinical Context</h3>
                        <div className="space-y-4">
                            <div>
                                <p className="text-xs text-gray-500 mb-1">Treatment Requested</p>
                                <p className="text-gray-900">{lead.treatmentType || 'Not specified'}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 mb-1">Patient Notes</p>
                                <p className="text-gray-700 text-sm bg-gray-50 p-3 rounded-lg border border-gray-100">
                                    {lead.notes || 'No additional notes provided.'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Column 3: Activity & Actions (4 cols) */}
                <div className="lg:col-span-4 space-y-6">
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 h-full flex flex-col">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">Activity Timeline</h3>
                            <button
                                onClick={() => setIsAddingNote(!isAddingNote)}
                                className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                            >
                                {isAddingNote ? 'Cancel' : 'Add Note'}
                            </button>
                        </div>

                        {isAddingNote && (
                            <div className="mb-4 bg-blue-50 p-3 rounded-lg border border-blue-100">
                                <textarea
                                    value={noteContent}
                                    onChange={(e) => setNoteContent(e.target.value)}
                                    placeholder="Enter note..."
                                    className="w-full p-2 border border-blue-200 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none mb-2"
                                    rows={3}
                                />
                                <div className="flex justify-end">
                                    <button
                                        onClick={handleAddNote}
                                        className="px-3 py-1 bg-blue-600 text-white text-xs font-medium rounded hover:bg-blue-700 transition-colors"
                                    >
                                        Save Note
                                    </button>
                                </div>
                            </div>
                        )}

                        <div className="flex-1 overflow-y-auto pr-2 space-y-6 max-h-[600px] relative">
                            {/* Line connector */}
                            <div className="absolute left-4 top-2 bottom-2 w-0.5 bg-gray-100" />

                            {lead.activities && lead.activities.map((activity: any) => (
                                <div key={activity.id} className="relative pl-10">
                                    <div className={`absolute left-2 top-0.5 w-4 h-4 rounded-full border-2 border-white shadow-sm z-10 
                                        ${activity.type === 'STATUS_CHANGED' ? 'bg-yellow-400' : 'bg-blue-500'}`}
                                    />
                                    <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                                        <div className="flex justify-between items-start mb-1">
                                            <span className="text-xs font-semibold text-gray-900">
                                                {activity.type.replace(/_/g, ' ')}
                                            </span>
                                            <span className="text-[10px] text-gray-500">
                                                {new Date(activity.performedAt).toLocaleDateString()}
                                            </span>
                                        </div>
                                        <p className="text-xs text-gray-600">{activity.description}</p>
                                    </div>
                                </div>
                            ))}

                            {(!lead.activities || lead.activities.length === 0) && (
                                <p className="text-center text-sm text-gray-400 py-4">No activity recorded yet.</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
