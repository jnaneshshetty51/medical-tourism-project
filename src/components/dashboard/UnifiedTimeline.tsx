'use client';

import { format } from 'date-fns';
import {
    Clock,
    CheckCircle,
    MessageSquare,
    FileText,
    Stethoscope,
    DollarSign,
    LayoutList,
    AlertCircle,
    User
} from 'lucide-react';

export type TimelineEventType = 'STATUS' | 'CHAT' | 'DOCUMENT' | 'NOTE' | 'PAYMENT' | 'TASK' | 'SYSTEM' | 'CLINICAL';

export interface TimelineEvent {
    id: string;
    type: TimelineEventType;
    action: string;
    details: string;
    performedBy: {
        name: string | null;
        role: string | null;
    } | string | null;
    createdAt: string;
    metadata?: any;
}

interface UnifiedTimelineProps {
    events: TimelineEvent[];
}

export function UnifiedTimeline({ events }: UnifiedTimelineProps) {
    const getIcon = (type: TimelineEventType) => {
        switch (type) {
            case 'STATUS': return <CheckCircle className="w-5 h-5 text-green-500" />;
            case 'CHAT': return <MessageSquare className="w-5 h-5 text-blue-500" />;
            case 'DOCUMENT': return <FileText className="w-5 h-5 text-indigo-500" />;
            case 'CLINICAL': return <Stethoscope className="w-5 h-5 text-purple-500" />;
            case 'PAYMENT': return <DollarSign className="w-5 h-5 text-emerald-500" />;
            case 'TASK': return <LayoutList className="w-5 h-5 text-orange-500" />;
            case 'SYSTEM': return <Clock className="w-5 h-5 text-gray-500" />;
            default: return <AlertCircle className="w-5 h-5 text-gray-400" />;
        }
    };

    const getBgColor = (type: TimelineEventType) => {
        switch (type) {
            case 'STATUS': return 'bg-green-50';
            case 'CHAT': return 'bg-blue-50';
            case 'DOCUMENT': return 'bg-indigo-50';
            case 'CLINICAL': return 'bg-purple-50';
            case 'PAYMENT': return 'bg-emerald-50';
            case 'TASK': return 'bg-orange-50';
            default: return 'bg-gray-50';
        }
    };

    if (!events || events.length === 0) {
        return (
            <div className="text-center py-10 text-gray-400">
                <Clock className="w-12 h-12 mx-auto mb-3 opacity-20" />
                <p>No activity recorded yet for this case.</p>
            </div>
        );
    }

    return (
        <div className="flow-root">
            <ul role="list" className="-mb-8">
                {events.map((event, eventIdx) => {
                    const authorName = typeof event.performedBy === 'object' ? event.performedBy?.name : event.performedBy;
                    const authorRole = typeof event.performedBy === 'object' ? event.performedBy?.role : null;

                    return (
                        <li key={event.id}>
                            <div className="relative pb-8">
                                {eventIdx !== events.length - 1 ? (
                                    <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200" aria-hidden="true" />
                                ) : null}
                                <div className="relative flex space-x-3">
                                    <div>
                                        <span className={`h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-white ${getBgColor(event.type)}`}>
                                            {getIcon(event.type)}
                                        </span>
                                    </div>
                                    <div className="flex min-w-0 flex-1 justify-between space-x-4 pt-1.5">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="text-xs font-bold uppercase tracking-wider text-gray-400">{event.type}</span>
                                                <span className="text-xs text-gray-300">•</span>
                                                <span className="text-xs text-gray-500 italic">
                                                    {format(new Date(event.createdAt), 'MMM d, yyyy HH:mm')}
                                                </span>
                                            </div>
                                            <p className="text-sm text-gray-900 font-semibold mb-1">
                                                {event.action}
                                            </p>
                                            <div className="text-sm text-gray-600 bg-white border border-gray-100 p-3 rounded-lg shadow-sm">
                                                {event.type === 'CHAT' ? (
                                                    <blockquote className="border-l-2 border-blue-200 pl-3">
                                                        {event.details}
                                                    </blockquote>
                                                ) : event.details}

                                                {event.type === 'DOCUMENT' && event.metadata?.url && (
                                                    <div className="mt-2">
                                                        <a
                                                            href={event.metadata.url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="inline-flex items-center text-xs font-medium text-indigo-600 hover:text-indigo-500"
                                                        >
                                                            <FileText size={14} className="mr-1" />
                                                            View Document
                                                        </a>
                                                    </div>
                                                )}
                                            </div>
                                            <div className="mt-2 flex items-center gap-1.5">
                                                <User size={12} className="text-gray-400" />
                                                <span className="text-xs text-gray-500">
                                                    By <span className="font-medium text-gray-700">{authorName || 'System'}</span>
                                                    {authorRole && <span className="ml-1 text-gray-400">({authorRole})</span>}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}
