'use client';

import { Medication } from '@/lib/carePlan';
import { Pill, Check, Clock } from 'lucide-react';

interface MedicationTrackerProps {
    medications: Medication[];
    onUpdate?: (medications: Medication[]) => Promise<void> | void;
}

export function MedicationTracker({ medications, onUpdate }: MedicationTrackerProps) {
    const toggleTaken = async (id: string) => {
        if (!onUpdate) return;
        const updated = medications.map((med) =>
            med.id === id ? { ...med, taken: !med.taken } : med
        );
        await onUpdate(updated);
    };

    return (
        <div className="space-y-3">
            {medications.map((med) => (
                <div
                    key={med.id}
                    className="border border-gray-200 rounded-xl p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3"
                >
                    <div className="flex items-start gap-3">
                        <div className="p-2 rounded-lg bg-primary/10 text-primary">
                            <Pill className="w-5 h-5" />
                        </div>
                        <div>
                            <h4 className="text-base font-semibold text-gray-900">{med.name}</h4>
                            <p className="text-sm text-gray-600">
                                {med.dosage} · {med.frequency}
                            </p>
                            {med.notes && (
                                <p className="text-xs text-gray-500 mt-1">{med.notes}</p>
                            )}
                            <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {new Date(med.startDate).toLocaleDateString()} -{' '}
                                {med.endDate ? new Date(med.endDate).toLocaleDateString() : 'Ongoing'}
                            </p>
                        </div>
                    </div>
                    {onUpdate && (
                        <button
                            onClick={() => toggleTaken(med.id)}
                            className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
                                med.taken
                                    ? 'bg-green-100 text-green-700 border border-green-200'
                                    : 'bg-white border border-gray-200 text-gray-700 hover:bg-gray-50'
                            }`}
                        >
                            <Check className="w-4 h-4" />
                            {med.taken ? 'Taken' : 'Mark as Taken'}
                        </button>
                    )}
                </div>
            ))}
        </div>
    );
}

