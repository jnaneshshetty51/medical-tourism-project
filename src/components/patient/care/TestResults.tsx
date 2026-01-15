'use client';

import { TestResult } from '@/lib/carePlan';
import { FlaskConical, Download, Clock } from 'lucide-react';

interface TestResultsProps {
    results: TestResult[];
}

const statusStyles: Record<TestResult['status'], string> = {
    AVAILABLE: 'text-green-700 bg-green-100 border-green-200',
    PENDING: 'text-amber-700 bg-amber-50 border-amber-200',
};

export function TestResults({ results }: TestResultsProps) {
    return (
        <div className="space-y-3">
            {results.map((result) => (
                <div
                    key={result.id}
                    className="border border-gray-200 rounded-xl p-4 flex flex-col gap-2"
                >
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <FlaskConical className="w-4 h-4 text-gray-500" />
                            <h4 className="text-base font-semibold text-gray-900">{result.name}</h4>
                        </div>
                        <span className={`text-xs font-medium px-2 py-1 rounded-full border ${statusStyles[result.status]}`}>
                            {result.status}
                        </span>
                    </div>
                    {result.date && (
                        <p className="text-sm text-gray-500 flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {new Date(result.date).toLocaleString()}
                        </p>
                    )}
                    {result.notes && (
                        <p className="text-sm text-gray-700">{result.notes}</p>
                    )}
                    {result.url && (
                        <a
                            href={result.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 text-sm text-primary hover:text-primary-dark"
                        >
                            <Download className="w-4 h-4" />
                            Download Report
                        </a>
                    )}
                </div>
            ))}
            {results.length === 0 && (
                <div className="text-center text-sm text-gray-500 py-4">
                    No test results available yet. We will notify you when they are ready.
                </div>
            )}
        </div>
    );
}

