'use client';

import { useState } from 'react';
import { Users, CheckSquare } from 'lucide-react';

interface BulkActionsProps {
    selectedIds: string[];
    onActionComplete: () => void;
}

export function BulkActions({ selectedIds, onActionComplete }: BulkActionsProps) {
    const [loading, setLoading] = useState(false);

    const handleAction = async (action: string, value: string) => {
        if (selectedIds.length === 0) return;
        setLoading(true);
        try {
            await fetch('/api/admin/cases/bulk', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ caseIds: selectedIds, action, value }),
            });
            onActionComplete();
        } catch (error) {
            console.error('Bulk Action Error:', error);
        } finally {
            setLoading(false);
        }
    };

    if (selectedIds.length === 0) return null;

    return (
        <div className="flex items-center gap-2 bg-primary/10 p-2 rounded-lg mb-4">
            <span className="text-sm font-medium text-primary-dark">{selectedIds.length} selected</span>
            <div className="h-4 w-px bg-blue-200 mx-2" />

            <select
                onChange={(e) => handleAction('UPDATE_STATUS', e.target.value)}
                className="text-sm border-gray-300 rounded-md shadow-sm focus:border-primary-light focus:ring-primary-light"
                disabled={loading}
                defaultValue=""
            >
                <option value="" disabled>Change Status...</option>
                <option value="NEW">New</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="CLOSED">Closed</option>
            </select>

            <select
                onChange={(e) => handleAction('ASSIGN_AGENT', e.target.value)}
                className="text-sm border-gray-300 rounded-md shadow-sm focus:border-primary-light focus:ring-primary-light"
                disabled={loading}
                defaultValue=""
            >
                <option value="" disabled>Assign Agent...</option>
                {/* Ideally fetch agents list here or pass as prop */}
                <option value="agent1">Agent 1</option>
            </select>
        </div>
    );
}
