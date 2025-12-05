'use client';

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

interface TreatmentDistributionChartProps {
    data: Array<{ name: string; value: number }>;
}

const COLORS = ['#11766e', '#14b8a6', '#10b981', '#f59e0b', '#ef4444', '#0d5d56', '#f97316', '#84cc16'];

export default function TreatmentDistributionChart({ data }: TreatmentDistributionChartProps) {
    if (!data || data.length === 0) {
        return (
            <div className="flex items-center justify-center h-64 text-gray-500">
                No treatment data available
            </div>
        );
    }

    // Limit to top 8 for readability
    const displayData = data.slice(0, 8);

    return (
        <ResponsiveContainer width="100%" height={300}>
            <PieChart>
                <Pie
                    data={displayData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${percent ? (percent * 100).toFixed(0) : 0}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                >
                    {displayData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                </Pie>
                <Tooltip formatter={(value: number) => [value, 'Cases']} />
                <Legend />
            </PieChart>
        </ResponsiveContainer>
    );
}

