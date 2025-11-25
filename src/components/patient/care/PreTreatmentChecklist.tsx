'use client';

import { ChecklistItem } from '@/lib/carePlan';
import { CheckSquare, Square } from 'lucide-react';

interface PreTreatmentChecklistProps {
    items: ChecklistItem[];
    onUpdate?: (items: ChecklistItem[]) => Promise<void> | void;
}

export function PreTreatmentChecklist({ items, onUpdate }: PreTreatmentChecklistProps) {
    const toggleItem = async (itemId: string) => {
        if (!onUpdate) return;
        const updated = items.map((item) =>
            item.id === itemId ? { ...item, completed: !item.completed } : item
        );
        await onUpdate(updated);
    };

    return (
        <div className="space-y-3">
            {items.map((item) => (
                <button
                    key={item.id}
                    className={`w-full flex items-start gap-3 rounded-xl border p-3 text-left transition ${
                        item.completed
                            ? 'border-green-200 bg-green-50'
                            : 'border-gray-200 hover:bg-gray-50'
                    }`}
                    onClick={() => toggleItem(item.id)}
                    type="button"
                >
                    <div className="flex-shrink-0 mt-0.5">
                        {item.completed ? (
                            <CheckSquare className="w-5 h-5 text-green-600" />
                        ) : (
                            <Square className="w-5 h-5 text-gray-400" />
                        )}
                    </div>
                    <div>
                        <p className="font-medium text-gray-800">{item.label}</p>
                        {item.description && (
                            <p className="text-sm text-gray-600">{item.description}</p>
                        )}
                    </div>
                </button>
            ))}
        </div>
    );
}

