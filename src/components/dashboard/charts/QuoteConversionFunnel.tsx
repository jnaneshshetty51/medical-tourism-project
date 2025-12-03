'use client';

interface QuoteConversionFunnelProps {
    data: Array<{ stage: string; count: number }>;
}

export default function QuoteConversionFunnel({ data }: QuoteConversionFunnelProps) {
    if (!data || data.length === 0) {
        return (
            <div className="flex items-center justify-center h-64 text-gray-500">
                No quote data available
            </div>
        );
    }

    const maxCount = Math.max(...data.map(d => d.count), 1);
    const colors = ['#11766e', '#10b981', '#ef4444', '#f59e0b'];

    return (
        <div className="space-y-4">
            {data.map((item, index) => {
                const percentage = maxCount > 0 ? (item.count / maxCount) * 100 : 0;
                const width = Math.max(percentage, 15); // Minimum 15% width

                return (
                    <div key={item.stage} className="relative">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium text-gray-700">{item.stage}</span>
                            <span className="text-sm font-semibold text-gray-900">{item.count}</span>
                        </div>
                        <div className="h-10 bg-gray-100 rounded-lg overflow-hidden relative">
                            <div
                                className="h-full rounded-lg transition-all duration-500 flex items-center justify-end pr-3"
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

