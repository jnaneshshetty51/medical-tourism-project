'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

interface QuoteAnalyticsProps {
    quoteStats: {
        total: number;
        accepted: number;
        rejected: number;
        pending: number;
        conversionRate: number;
        averageQuoteAmount: number;
        statusDistribution: Record<string, number>;
    };
}

const COLORS = ['#10b981', '#ef4444', '#f59e0b', '#6b7280'];

export function QuoteAnalytics({ quoteStats }: QuoteAnalyticsProps) {
    const statusData = Object.entries(quoteStats.statusDistribution).map(([name, value]) => ({
        name,
        value,
    }));

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Quote Status Distribution */}
            <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Quote Status Distribution</h3>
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
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                    <div>
                        <p className="text-gray-500">Total Quotes</p>
                        <p className="text-2xl font-bold text-gray-900">{quoteStats.total}</p>
                    </div>
                    <div>
                        <p className="text-gray-500">Conversion Rate</p>
                        <p className="text-2xl font-bold text-green-600">{quoteStats.conversionRate}%</p>
                    </div>
                </div>
            </div>

            {/* Quote Statistics */}
            <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Quote Statistics</h3>
                <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={[
                            { name: 'Accepted', value: quoteStats.accepted },
                            { name: 'Rejected', value: quoteStats.rejected },
                            { name: 'Pending', value: quoteStats.pending },
                        ]}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis allowDecimals={false} />
                            <Tooltip />
                            <Bar dataKey="value" fill="#8884d8">
                                <Cell fill="#10b981" />
                                <Cell fill="#ef4444" />
                                <Cell fill="#f59e0b" />
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
                <div className="mt-4">
                    <p className="text-gray-500">Average Quote Amount</p>
                    <p className="text-2xl font-bold text-gray-900">${quoteStats.averageQuoteAmount.toLocaleString()}</p>
                </div>
            </div>
        </div>
    );
}

