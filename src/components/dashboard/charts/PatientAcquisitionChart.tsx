'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface PatientAcquisitionChartProps {
    data: Array<{ name: string; value: number }>;
}

export default function PatientAcquisitionChart({ data }: PatientAcquisitionChartProps) {
    if (!data || data.length === 0) {
        return (
            <div className="flex items-center justify-center h-64 text-gray-500">
                No acquisition source data available
            </div>
        );
    }

    return (
        <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data}>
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
                <Bar dataKey="value" fill="#8b5cf6" name="Patients" />
            </BarChart>
        </ResponsiveContainer>
    );
}

