'use client';

import { format } from 'date-fns';
import { Clock, CheckCircle, FileText, User } from 'lucide-react';

interface HistoryEvent {
    id: string;
    action: string;
    details: string | null;
    performedBy: string | null;
    createdAt: string;
}

interface CaseTimelineProps {
    history: HistoryEvent[];
}

export function CaseTimeline({ history }: CaseTimelineProps) {
    const getIcon = (action: string) => {
        switch (action) {
            case 'STATUS_CHANGE': return <CheckCircle className="w-5 h-5 text-green-500" />;
            case 'DOCUMENT_UPLOADED': return <FileText className="w-5 h-5 text-primary-light" />;
            default: return <Clock className="w-5 h-5 text-gray-500" />;
        }
    };

    return (
        <div className="flow-root">
            <ul role="list" className="-mb-8">
                {history.map((event, eventIdx) => (
                    <li key={event.id}>
                        <div className="relative pb-8">
                            {eventIdx !== history.length - 1 ? (
                                <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200" aria-hidden="true" />
                            ) : null}
                            <div className="relative flex space-x-3">
                                <div>
                                    <span className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center ring-8 ring-white">
                                        {getIcon(event.action)}
                                    </span>
                                </div>
                                <div className="flex min-w-0 flex-1 justify-between space-x-4 pt-1.5">
                                    <div>
                                        <p className="text-sm text-gray-500">
                                            {event.details} <span className="font-medium text-gray-900">by {event.performedBy}</span>
                                        </p>
                                    </div>
                                    <div className="whitespace-nowrap text-right text-sm text-gray-500">
                                        <time dateTime={event.createdAt}>{format(new Date(event.createdAt), 'MMM d, yyyy HH:mm')}</time>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
}
