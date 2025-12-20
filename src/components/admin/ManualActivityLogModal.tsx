'use client';

import { useState } from 'react';
import { X, Calendar, MessageSquare, Phone, Users, FileText, CheckCircle, AlertCircle } from 'lucide-react';

interface ManualActivityLogModalProps {
    isOpen: boolean;
    onClose: () => void;
    caseId: string;
    onSuccess: () => void;
}

const ACTIVITY_TYPES = [
    { id: 'PHONE_CALL', label: 'Phone Call', icon: Phone },
    { id: 'WHATSAPP_CHAT', label: 'WhatsApp Message', icon: MessageSquare },
    { id: 'EMAIL_SENT', label: 'Email Correspondence', icon: FileText },
    { id: 'IN_PERSON_MEETING', label: 'In-Person Meeting', icon: Users },
    { id: 'OTHER_NOTE', label: 'General Note / Other', icon: Calendar },
];

export default function ManualActivityLogModal({ isOpen, onClose, caseId, onSuccess }: ManualActivityLogModalProps) {
    const [activityType, setActivityType] = useState(ACTIVITY_TYPES[0].id);
    const [details, setDetails] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null);

        try {
            const res = await fetch(`/api/admin/cases/${caseId}/history`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: activityType,
                    details: details,
                    // performedBy is handled by session in API
                }),
            });

            if (res.ok) {
                onSuccess();
                onClose();
                // Reset form
                setDetails('');
                setActivityType(ACTIVITY_TYPES[0].id);
            } else {
                const data = await res.json();
                setError(data.error || 'Failed to log activity');
            }
        } catch (err) {
            console.error('Error logging activity:', err);
            setError('An error occurred. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">Log Manual Activity</h2>
                        <p className="text-sm text-gray-500 mt-1">Record offline interactions for the timeline.</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    {error && (
                        <div className="p-3 bg-red-50 text-red-700 text-sm rounded-lg flex items-center gap-2">
                            <AlertCircle className="w-4 h-4" />
                            {error}
                        </div>
                    )}

                    <div className="space-y-4">
                        <label className="block text-sm font-medium text-gray-700">Activity Type</label>
                        <div className="grid grid-cols-2 gap-3">
                            {ACTIVITY_TYPES.map((type) => {
                                const Icon = type.icon;
                                const isSelected = activityType === type.id;
                                return (
                                    <button
                                        key={type.id}
                                        type="button"
                                        onClick={() => setActivityType(type.id)}
                                        className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${isSelected
                                                ? 'border-blue-500 bg-blue-50/50 text-blue-700 ring-1 ring-blue-500'
                                                : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-gray-700'
                                            }`}
                                    >
                                        <div className={`p-2 rounded-lg ${isSelected ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-500'}`}>
                                            <Icon className="w-4 h-4" />
                                        </div>
                                        <span className="text-sm font-medium">{type.label}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label htmlFor="details" className="block text-sm font-medium text-gray-700">
                            Activity Details / Notes
                        </label>
                        <textarea
                            id="details"
                            required
                            rows={4}
                            className="w-full rounded-xl border-gray-200 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm p-3 resize-none"
                            placeholder="Enter details about the interaction (e.g., 'Discussed budget constraints with patient via WhatsApp')..."
                            value={details}
                            onChange={(e) => setDetails(e.target.value)}
                        />
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting || !details.trim()}
                            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                            {isSubmitting ? 'Logging...' : (
                                <>
                                    <CheckCircle className="w-4 h-4" />
                                    Log Activity
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
