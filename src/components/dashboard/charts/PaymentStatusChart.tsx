'use client';

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

interface PaymentStatusChartProps {
    data: Array<{ name: string; value: number }>;
}

const STATUS_COLORS: Record<string, string> = {
    SUCCESS: '#10b981',
    PENDING: '#f59e0b',
    FAILED: '#ef4444',
    REFUNDED: '#6b7280',
};

export default function PaymentStatusChart({ data }: PaymentStatusChartProps) {
    if (!data || data.length === 0) {
        return (
            <div className="flex items-center justify-center h-64 text-gray-500">
                No payment data available
            </div>
        );
    }

    return (
        <ResponsiveContainer width="100%" height={300}>
            <PieChart>
                <Pie
                    data={data}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${percent ? (percent * 100).toFixed(0) : 0}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                >
                    {data.map((entry, index) => (
                        <Cell
                            key={`cell-${index}`}
                            fill={STATUS_COLORS[entry.name] || '#9ca3af'}
                        />
                    ))}
                </Pie>
                <Tooltip formatter={(value: number) => [value, 'Payments']} />
                <Legend />
            </PieChart>
        </ResponsiveContainer>
    );
}

