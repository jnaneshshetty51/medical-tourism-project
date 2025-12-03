'use client';

import { PostTreatmentCare as PostTreatmentCareType } from '@/lib/carePlan';
import { AlertTriangle, Activity, Salad } from 'lucide-react';

interface PostTreatmentCareProps {
    plan: PostTreatmentCareType;
}

export function PostTreatmentCare({ plan }: PostTreatmentCareProps) {
    return (
        <div className="space-y-6">
            <div className="space-y-4">
                {plan.phases.map((phase) => (
                    <div key={phase.title} className="border border-gray-200 rounded-xl p-4">
                        <h4 className="text-base font-semibold text-gray-900">{phase.title}</h4>
                        <ul className="mt-3 list-disc list-inside space-y-1 text-sm text-gray-700">
                            {phase.details.map((detail) => (
                                <li key={detail}>{detail}</li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border border-green-200 rounded-xl p-4 bg-green-50">
                    <div className="flex items-center gap-2 text-green-700 mb-2">
                        <Salad className="w-4 h-4" />
                        <h4 className="text-sm font-semibold uppercase tracking-wide">Diet</h4>
                    </div>
                    <ul className="space-y-1 text-sm text-green-900 list-disc list-inside">
                        {plan.diet.map((item) => (
                            <li key={item}>{item}</li>
                        ))}
                    </ul>
                </div>

                <div className="border border-blue-200 rounded-xl p-4 bg-primary/10">
                    <div className="flex items-center gap-2 text-primary-dark mb-2">
                        <Activity className="w-4 h-4" />
                        <h4 className="text-sm font-semibold uppercase tracking-wide">Activity</h4>
                    </div>
                    <ul className="space-y-1 text-sm text-blue-900 list-disc list-inside">
                        {plan.activity.map((item) => (
                            <li key={item}>{item}</li>
                        ))}
                    </ul>
                </div>
            </div>

            <div className="border border-red-200 rounded-xl p-4 bg-red-50">
                <div className="flex items-center gap-2 text-red-700 mb-2">
                    <AlertTriangle className="w-4 h-4" />
                    <h4 className="text-sm font-semibold uppercase tracking-wide">Warning Signs</h4>
                </div>
                <ul className="space-y-1 text-sm text-red-900 list-disc list-inside">
                    {plan.warningSigns.map((warning) => (
                        <li key={warning}>{warning}</li>
                    ))}
                </ul>
            </div>
        </div>
    );
}

