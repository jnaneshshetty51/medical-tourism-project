'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface DestinationDistributionChartProps {
    data: Array<{ name: string; value: number }>;
}

export default function DestinationDistributionChart({ data }: DestinationDistributionChartProps) {
    if (!data || data.length === 0) {
        return (
            <div className="flex items-center justify-center h-64 text-gray-500">
                No destination data available
            </div>
        );
    }

    // Limit to top 10 for readability
    const displayData = data.slice(0, 10).sort((a, b) => b.value - a.value);

    return (
        <ResponsiveContainer width="100%" height={300}>
            <BarChart data={displayData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                    dataKey="name"
                    tick={{ fontSize: 12 }}
                    angle={-45}
                    textAnchor="end"
                    height={80}
                />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(value: number) => [value, 'Patients']} />
                <Bar dataKey="value" fill="#10b981" name="Patients" />
            </BarChart>
        </ResponsiveContainer>
    );
}

