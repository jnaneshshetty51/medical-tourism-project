'use client';

import { DischargeSummary as DischargeSummaryType } from '@/lib/carePlan';
import { Download, FileText } from 'lucide-react';

interface DischargeSummaryProps {
    summary: DischargeSummaryType;
}

export function DischargeSummary({ summary }: DischargeSummaryProps) {
    return (
        <div className="space-y-4">
            <p className="text-sm text-gray-700">{summary.summary}</p>

            <div>
                <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wide mb-2">
                    Key Instructions
                </h4>
                <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
                    {summary.instructions.map((instruction) => (
                        <li key={instruction}>{instruction}</li>
                    ))}
                </ul>
            </div>

            <div>
                <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wide mb-2">
                    Documents
                </h4>
                <div className="space-y-2">
                    {summary.documents.map((doc) => (
                        <a
                            key={doc.name}
                            href={doc.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
                        >
                            <span className="flex items-center gap-2">
                                <FileText className="w-4 h-4 text-gray-400" />
                                {doc.name}
                            </span>
                            <Download className="w-4 h-4 text-gray-400" />
                        </a>
                    ))}
                </div>
            </div>
        </div>
    );
}

