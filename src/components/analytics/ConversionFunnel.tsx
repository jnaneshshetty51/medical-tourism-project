'use client';

import { useState, useEffect } from 'react';
// Using BarChart instead of FunnelChart (FunnelChart may not be available in standard recharts)
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, Legend } from 'recharts';
import { TrendingUp, Users, FileText, DollarSign } from 'lucide-react';

interface ConversionFunnelProps {
    data?: {
        enquiries: number;
        cases: number;
        quotes: number;
        acceptedQuotes: number;
        completedPayments: number;
    };
}

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff8042', '#0088fe'];

export function ConversionFunnel({ data }: ConversionFunnelProps) {
    const [funnelData, setFunnelData] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchFunnelData();
    }, []);

    const fetchFunnelData = async () => {
        try {
            const res = await fetch('/api/admin/analytics?type=conversion');
            if (res.ok) {
                const jsonData = await res.json();
                setFunnelData(jsonData.funnelData || []);
            }
        } catch (error) {
            console.error('Error fetching funnel data:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="bg-white p-6 rounded-lg shadow">
                <div className="animate-pulse">
                    <div className="h-6 bg-gray-200 rounded w-48 mb-4"></div>
                    <div className="h-64 bg-gray-100 rounded"></div>
                </div>
            </div>
        );
    }

    if (!funnelData || funnelData.length === 0) {
        return (
            <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Patient Conversion Funnel</h3>
                <p className="text-gray-500 text-center py-8">No conversion data available</p>
            </div>
        );
    }

    const maxValue = funnelData[0]?.value || 100;
    const conversionRates = funnelData.map((item, index) => {
        if (index === 0) return 100;
        const previous = funnelData[index - 1]?.value || 0;
        const current = item.value || 0;
        return previous > 0 ? ((current / previous) * 100).toFixed(1) : 0;
    });

    return (
        <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Patient Conversion Funnel</h3>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                <div className="bg-primary/10 p-4 rounded-lg">
                    <div className="flex items-center gap-2 text-primary mb-2">
                        <Users className="w-5 h-5" />
                        <span className="text-sm font-medium">Enquiries to Cases</span>
                    </div>
                    <p className="text-2xl font-bold text-gray-900">
                        {conversionRates[1] || 0}%
                    </p>
                </div>
                <div className="bg-green-50 p-4 rounded-lg">
                    <div className="flex items-center gap-2 text-green-600 mb-2">
                        <FileText className="w-5 h-5" />
                        <span className="text-sm font-medium">Cases to Accepted</span>
                    </div>
                    <p className="text-2xl font-bold text-gray-900">
                        {conversionRates[3] || 0}%
                    </p>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg">
                    <div className="flex items-center gap-2 text-purple-600 mb-2">
                        <DollarSign className="w-5 h-5" />
                        <span className="text-sm font-medium">Overall Conversion</span>
                    </div>
                    <p className="text-2xl font-bold text-gray-900">
                        {conversionRates[4] || 0}%
                    </p>
                </div>
            </div>
            <div className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={funnelData} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis type="number" />
                        <YAxis dataKey="name" type="category" width={150} />
                        <Tooltip 
                            formatter={(value: number, name: string) => [
                                `${value} (${conversionRates[funnelData.findIndex(d => d.value === value)] || 0}%)`,
                                name
                            ]}
                        />
                        <Legend />
                        <Bar dataKey="value" name="Count">
                            {funnelData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
            <div className="mt-4 space-y-2">
                {funnelData.map((item, index) => (
                    <div key={index} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                            <div 
                                className="w-4 h-4 rounded" 
                                style={{ backgroundColor: COLORS[index % COLORS.length] }}
                            />
                            <span className="text-gray-700">{item.name}</span>
                        </div>
                        <div className="flex items-center gap-4">
                            <span className="text-gray-600">{item.value.toLocaleString()}</span>
                            <span className="text-gray-400">
                                {index === 0 ? '100%' : `${conversionRates[index]}%`}
                            </span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

