'use client';

import {
    ComposedChart,
    Bar,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer
} from 'recharts';

interface HospitalPerformanceChartProps {
    data: Array<{
        name: string;
        cases: number;
        quotes: number;
        avgResponseTime?: number;
        conversionRate?: number;
    }>;
}

export default function HospitalPerformanceChart({ data }: HospitalPerformanceChartProps) {
    if (!data || data.length === 0) {
        return (
            <div className="flex items-center justify-center h-64 text-gray-500">
                No hospital data available
            </div>
        );
    }

    // Limit to top 10 for readability
    const displayData = data.slice(0, 10).sort((a, b) => b.cases - a.cases);

    return (
        <ResponsiveContainer width="100%" height={300}>
            <ComposedChart data={displayData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11 }}
                    angle={-45}
                    textAnchor="end"
                    interval={0}
                    height={80}
                />
                <YAxis yAxisId="left" tick={{ fontSize: 12 }} label={{ value: 'Cases', angle: -90, position: 'insideLeft' }} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} label={{ value: 'Avg Response (Hrs)', angle: 90, position: 'insideRight' }} />
                <Tooltip
                    content={({ active, payload, label }) => {
                        if (active && payload && payload.length) {
                            const d = payload[0].payload;
                            return (
                                <div className="bg-white p-3 border border-slate-200 shadow-lg rounded-lg text-sm">
                                    <p className="font-bold mb-2">{d.name}</p>
                                    <p className="text-emerald-700">Cases: {d.cases}</p>
                                    <p className="text-emerald-600">Quotes: {d.quotes}</p>
                                    <p className="text-amber-600">Avg Response: {d.avgResponseTime}h</p>
                                    <p className="text-blue-600">Conversion: {d.conversionRate}%</p>
                                </div>
                            );
                        }
                        return null;
                    }}
                />
                <Legend />
                <Bar yAxisId="left" dataKey="cases" fill="#11766e" name="Cases" barSize={30} radius={[4, 4, 0, 0]} />
                <Line yAxisId="right" type="monotone" dataKey="avgResponseTime" stroke="#f59e0b" name="Response Time (h)" strokeWidth={2} dot={{ r: 4 }} />
            </ComposedChart>
        </ResponsiveContainer>
    );
}
