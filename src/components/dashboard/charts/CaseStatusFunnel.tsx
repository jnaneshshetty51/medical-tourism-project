'use client';

interface CaseStatusFunnelProps {
    data: Array<{ stage: string; count: number }>;
}

export default function CaseStatusFunnel({ data }: CaseStatusFunnelProps) {
    if (!data || data.length === 0) {
        return (
            <div className="flex items-center justify-center h-64 text-gray-500">
                No case data available
            </div>
        );
    }

    const maxCount = Math.max(...data.map(d => d.count), 1);
    const colors = [
        '#11766e', // Primary Teal
        '#14b8a6', // Lighter Teal
        '#0d5d56', // Darker Teal
        '#2dd4bf', // Light Teal
        '#059669', // Success Green
        '#64748b'  // Slate Gray
    ];

    return (
        <div className="space-y-4">
            {data.map((item, index) => {
                const percentage = maxCount > 0 ? (item.count / maxCount) * 100 : 0;
                const width = Math.max(percentage, 10); // Minimum 10% width

                // Calculate drop-off from previous stage
                let dropOffElement = null;
                if (index > 0) {
                    const prevCount = data[index - 1].count;
                    if (prevCount > 0) {
                        const dropOff = Math.round(((prevCount - item.count) / prevCount) * 100);
                        if (dropOff > 0) {
                            dropOffElement = (
                                <div className="absolute -top-3 right-0 text-xs font-bold text-red-500 bg-red-50 px-1.5 py-0.5 rounded border border-red-100 flex items-center gap-1 z-10">
                                    <span>↓ {dropOff}% drop</span>
                                </div>
                            );
                        }
                    }
                }

                return (
                    <div key={item.stage} className="relative pt-2">
                        {dropOffElement}
                        <div className="flex items-center justify-between mb-1">
                            <span className="text-sm font-medium text-gray-700">{item.stage}</span>
                            <span className="text-sm font-semibold text-gray-900">{item.count}</span>
                        </div>
                        <div className="h-8 bg-gray-100 rounded-lg overflow-hidden relative">
                            <div
                                className="h-full rounded-lg transition-all duration-500 flex items-center justify-end pr-2"
                                style={{
                                    width: `${width}%`,
                                    backgroundColor: colors[index % colors.length],
                                }}
                            >
                                {item.count > 0 && (
                                    <span className="text-xs font-medium text-white">
                                        {percentage.toFixed(0)}%
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
