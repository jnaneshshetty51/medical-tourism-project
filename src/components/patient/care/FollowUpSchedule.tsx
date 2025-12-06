'use client';

import { FollowUpItem } from '@/lib/carePlan';
import { Video, CalendarDays, CheckCircle2 } from 'lucide-react';

interface FollowUpScheduleProps {
    items: FollowUpItem[];
    onUpdate?: (items: FollowUpItem[]) => Promise<void> | void;
}

const statusBadge = (status: FollowUpItem['status']) => {
    switch (status) {
        case 'COMPLETED':
            return 'bg-green-100 text-green-700';
        case 'MISSED':
            return 'bg-red-100 text-red-700';
        default:
            return 'bg-primary/20 text-primary-dark';
    }
};

export function FollowUpSchedule({ items, onUpdate }: FollowUpScheduleProps) {
    const handleComplete = async (id: string) => {
        if (!onUpdate) return;
        const updated: FollowUpItem[] = items.map((item) =>
            item.id === id ? { ...item, status: 'COMPLETED' as const } : item
        );
        await onUpdate(updated);
    };

    return (
        <div className="space-y-3">
            {items.map((item) => (
                <div
                    key={item.id}
                    className="border border-gray-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3"
                >
                    <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                            <span className={`px-2 py-0.5 text-xs rounded-full ${statusBadge(item.status)}`}>
                                {item.status}
                            </span>
                            <span className="text-xs text-gray-500 uppercase">{item.type}</span>
                        </div>
                        <h4 className="text-base font-semibold text-gray-900">{item.title}</h4>
                        <p className="text-sm text-gray-600">
                            {new Date(item.date).toLocaleString()} · {item.doctor || 'Assigned Specialist'}
                        </p>
                        {item.notes && (
                            <p className="text-xs text-gray-500 mt-1">{item.notes}</p>
                        )}
                    </div>
                    <div className="flex items-center gap-2">
                        {item.type === 'TELECONSULT' && item.videoLink && (
                            <a
                                href={item.videoLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1 rounded-lg border border-blue-200 bg-primary/10 px-3 py-2 text-sm text-primary-dark hover:bg-primary/20"
                            >
                                <Video className="w-4 h-4" />
                                Join Call
                            </a>
                        )}
                        {onUpdate && item.status !== 'COMPLETED' && (
                            <button
                                onClick={() => handleComplete(item.id)}
                                className="flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                            >
                                <CheckCircle2 className="w-4 h-4" />
                                Mark Done
                            </button>
                        )}
                    </div>
                </div>
            ))}
            {items.length === 0 && (
                <div className="text-center text-sm text-gray-500 py-6">
                    No follow-ups scheduled. Your care team will add them soon.
                </div>
            )}
        </div>
    );
}

