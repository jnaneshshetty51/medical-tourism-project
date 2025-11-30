'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface MonthlyComparisonChartProps {
    data: Array<{
        month: string;
        cases: number;
        revenue: number;
        quotes: number;
    }>;
}

export default function MonthlyComparisonChart({ data }: MonthlyComparisonChartProps) {
    if (!data || data.length === 0) {
        return (
            <div className="flex items-center justify-center h-64 text-gray-500">
                No monthly data available
            </div>
        );
    }

    return (
        <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                    dataKey="month"
                    tick={{ fontSize: 12 }}
                    angle={-45}
                    textAnchor="end"
                    height={80}
                />
                <YAxis yAxisId="left" tick={{ fontSize: 12 }} />
                <YAxis
                    yAxisId="right"
                    orientation="right"
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value) => `$${value.toLocaleString()}`}
                />
                <Tooltip
                    formatter={(value: number, name: string) => {
                        if (name === 'revenue') {
                            return [`$${value.toLocaleString()}`, 'Revenue'];
                        }
                        return [value, name.charAt(0).toUpperCase() + name.slice(1)];
                    }}
                />
                <Legend />
                <Bar yAxisId="left" dataKey="cases" fill="#3b82f6" name="Cases" />
                <Bar yAxisId="left" dataKey="quotes" fill="#8b5cf6" name="Quotes" />
                <Bar yAxisId="right" dataKey="revenue" fill="#10b981" name="Revenue" />
            </BarChart>
        </ResponsiveContainer>
    );
}

