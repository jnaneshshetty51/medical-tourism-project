'use client';

import { RecoveryProgressData } from '@/lib/carePlan';
import { Target } from 'lucide-react';

interface RecoveryProgressProps {
    data: RecoveryProgressData;
    onUpdate?: (data: RecoveryProgressData) => Promise<void> | void;
}

export function RecoveryProgress({ data, onUpdate }: RecoveryProgressProps) {
    const completedCount = data.milestones.filter((m) => m.completed).length;
    const total = data.milestones.length || 1;
    const calculatedProgress = Math.round((completedCount / total) * 100);
    const progressValue = data.overallProgress || calculatedProgress;

    const toggleMilestone = async (id: string) => {
        if (!onUpdate) return;
        const milestones = data.milestones.map((milestone) =>
            milestone.id === id
                ? { ...milestone, completed: !milestone.completed }
                : milestone
        );
        const updatedData: RecoveryProgressData = {
            ...data,
            milestones,
            overallProgress: Math.round(
                (milestones.filter((m) => m.completed).length / milestones.length) * 100
            ),
        };
        await onUpdate(updatedData);
    };

    return (
        <div className="space-y-4">
            <div>
                <div className="flex items-center justify-between mb-2">
                    <h4 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
                        Overall Progress
                    </h4>
                    <span className="text-sm font-medium text-primary">{progressValue}%</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-primary-light transition-all"
                        style={{ width: `${progressValue}%` }}
                    />
                </div>
            </div>

            <div className="space-y-3">
                {data.milestones.map((milestone) => (
                    <div
                        key={milestone.id}
                        className={`border rounded-xl p-3 flex items-start gap-3 ${
                            milestone.completed ? 'border-green-200 bg-green-50' : 'border-gray-200'
                        }`}
                    >
                        <div className="p-2 rounded-full bg-gray-50 text-gray-500">
                            <Target className="w-4 h-4" />
                        </div>
                        <div className="flex-1">
                            <div className="flex items-center justify-between gap-2">
                                <h5 className="text-sm font-semibold text-gray-900">{milestone.label}</h5>
                                <span className="text-xs text-gray-500">
                                    Target: {new Date(milestone.targetDate).toLocaleDateString()}
                                </span>
                            </div>
                            <p className="text-sm text-gray-600">{milestone.description}</p>
                            {onUpdate && (
                                <button
                                    onClick={() => toggleMilestone(milestone.id)}
                                    className="mt-2 text-xs font-medium text-primary hover:text-primary-dark"
                                >
                                    {milestone.completed ? 'Mark as pending' : 'Mark as achieved'}
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

