'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

interface PaymentAnalyticsProps {
    paymentStats: {
        total: number;
        successful: number;
        pending: number;
        failed: number;
        totalRevenue: number;
        averagePaymentAmount: number;
        statusDistribution: Record<string, number>;
        typeDistribution: Record<string, number>;
    };
}

const STATUS_COLORS: Record<string, string> = {
    SUCCESS: '#10b981',
    PENDING: '#f59e0b',
    FAILED: '#ef4444',
};

const TYPE_COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

export function PaymentAnalytics({ paymentStats }: PaymentAnalyticsProps) {
    const statusData = Object.entries(paymentStats.statusDistribution).map(([name, value]) => ({
        name,
        value,
        fill: STATUS_COLORS[name] || '#6b7280',
    }));

    const typeData = Object.entries(paymentStats.typeDistribution).map(([name, value]) => ({
        name: name.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
        value,
    }));

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="bg-white p-6 rounded-lg shadow">
                    <p className="text-sm text-gray-500 mb-1">Total Revenue</p>
                    <p className="text-3xl font-bold text-green-600">${paymentStats.totalRevenue.toLocaleString()}</p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow">
                    <p className="text-sm text-gray-500 mb-1">Successful Payments</p>
                    <p className="text-3xl font-bold text-gray-900">{paymentStats.successful}</p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow">
                    <p className="text-sm text-gray-500 mb-1">Average Payment</p>
                    <p className="text-3xl font-bold text-primary">${paymentStats.averagePaymentAmount.toLocaleString()}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Payment Status Distribution */}
                <div className="bg-white p-6 rounded-lg shadow">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Payment Status</h3>
                    <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={statusData}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={({ name, percent }) => `${name}: ${percent ? (percent * 100).toFixed(0) : 0}%`}
                                    outerRadius={100}
                                    fill="#8884d8"
                                    dataKey="value"
                                >
                                    {statusData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.fill} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Payment Type Distribution */}
                {typeData.length > 0 && (
                    <div className="bg-white p-6 rounded-lg shadow">
                        <h3 className="text-lg font-semibold text-gray-800 mb-4">Payment Types</h3>
                        <div className="h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={typeData}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="name" />
                                    <YAxis allowDecimals={false} />
                                    <Tooltip />
                                    <Bar dataKey="value" fill="#8884d8">
                                        {typeData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={TYPE_COLORS[index % TYPE_COLORS.length]} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

