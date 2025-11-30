'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface HospitalPerformanceChartProps {
    data: Array<{
        name: string;
        cases: number;
        quotes: number;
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
            <BarChart data={displayData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                    dataKey="name"
                    tick={{ fontSize: 12 }}
                    angle={-45}
                    textAnchor="end"
                    height={100}
                />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="cases" fill="#3b82f6" name="Cases" />
                <Bar dataKey="quotes" fill="#10b981" name="Quotes" />
            </BarChart>
        </ResponsiveContainer>
    );
}

