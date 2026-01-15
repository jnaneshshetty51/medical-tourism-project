'use client';

import { TimelineStep } from '@/lib/carePlan';
import { CheckCircle2, Clock, PlayCircle } from 'lucide-react';

interface TreatmentTimelineProps {
    steps: TimelineStep[];
    onUpdate?: (steps: TimelineStep[]) => Promise<void> | void;
}

const statusStyles: Record<TimelineStep['status'], string> = {
    PENDING: 'border-gray-200 text-gray-600',
    IN_PROGRESS: 'border-primary-light text-primary-dark',
    COMPLETED: 'border-green-500 text-green-700',
};

const statusIcon = (status: TimelineStep['status']) => {
    switch (status) {
        case 'COMPLETED':
            return <CheckCircle2 className="w-5 h-5 text-green-500" />;
        case 'IN_PROGRESS':
            return <PlayCircle className="w-5 h-5 text-primary-light" />;
        default:
            return <Clock className="w-5 h-5 text-gray-400" />;
    }
};

export function TreatmentTimeline({ steps, onUpdate }: TreatmentTimelineProps) {
    const handleToggle = async (stepId: string) => {
        if (!onUpdate) return;
        const updated: TimelineStep[] = steps.map((step) =>
            step.id === stepId
                ? {
                    ...step,
                    status: (step.status === 'COMPLETED' ? 'IN_PROGRESS' : 'COMPLETED') as TimelineStep['status'],
                }
                : step
        );
        await onUpdate(updated);
    };

    return (
        <div className="space-y-4">
            {steps.map((step, index) => (
                <div
                    key={step.id}
                    className={`border rounded-xl p-4 transition-colors bg-white shadow-sm ${statusStyles[step.status]}`}
                >
                    <div className="flex items-start gap-3">
                        <div className="flex-shrink-0">
                            {statusIcon(step.status)}
                        </div>
                        <div className="flex-1">
                            <div className="flex items-center justify-between flex-wrap gap-2">
                                <div>
                                    <p className="text-sm text-gray-500">Step {index + 1}</p>
                                    <h4 className="text-lg font-semibold text-gray-900">{step.title}</h4>
                                </div>
                                {step.scheduledDate && (
                                    <span className="text-sm text-gray-500">
                                        {new Date(step.scheduledDate).toLocaleDateString()}
                                    </span>
                                )}
                            </div>
                            <p className="text-sm text-gray-700 mt-1">{step.description}</p>
                            {step.notes && (
                                <p className="text-xs text-gray-500 mt-2">{step.notes}</p>
                            )}
                            {onUpdate && (
                                <button
                                    onClick={() => handleToggle(step.id)}
                                    className="mt-3 text-sm font-medium text-primary hover:text-primary-dark"
                                >
                                    {step.status === 'COMPLETED' ? 'Mark as in progress' : 'Mark as completed'}
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}

