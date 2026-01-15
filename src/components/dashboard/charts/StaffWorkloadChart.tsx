'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface StaffWorkloadChartProps {
    data: Array<{
        name: string;
        cases: number;
        appointments: number;
    }>;
}

export default function StaffWorkloadChart({ data }: StaffWorkloadChartProps) {
    if (!data || data.length === 0) {
        return (
            <div className="flex items-center justify-center h-64 text-gray-500">
                No staff data available
            </div>
        );
    }

    // Limit to top 10 for readability
    const displayData = data.slice(0, 10).sort((a, b) => b.cases - a.cases);

    return (
        <ResponsiveContainer width="100%" height={300}>
            <BarChart data={displayData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" tick={{ fontSize: 12 }} />
                <YAxis
                    type="category"
                    dataKey="name"
                    tick={{ fontSize: 12 }}
                    width={120}
                />
                <Tooltip />
                <Legend />
                <Bar dataKey="cases" fill="#11766e" name="Cases" />
                <Bar dataKey="appointments" fill="#8b5cf6" name="Appointments" />
            </BarChart>
        </ResponsiveContainer>
    );
}

