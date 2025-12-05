'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { MapPin, TrendingUp, Download } from 'lucide-react';
import * as XLSX from 'xlsx';

interface DestinationAnalyticsProps {
    destinationData: { name: string; value: number }[];
    revenueByDestination?: { destination: string; revenue: number }[];
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658'];

export function DestinationAnalytics({ destinationData, revenueByDestination }: DestinationAnalyticsProps) {
    const totalCases = destinationData.reduce((sum, item) => sum + item.value, 0);

    const handleExport = () => {
        const exportData = destinationData.map(item => ({
            Destination: item.name,
            Cases: item.value,
            Percentage: `${((item.value / totalCases) * 100).toFixed(2)}%`,
            ...(revenueByDestination?.find(r => r.destination === item.name) && {
                Revenue: revenueByDestination.find(r => r.destination === item.name)?.revenue || 0
            })
        }));

        const ws = XLSX.utils.json_to_sheet(exportData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Destination Analytics');
        XLSX.writeFile(wb, `destination-analytics-${new Date().toISOString().split('T')[0]}.xlsx`);
    };

    return (
        <div className="space-y-6">
            <div className="bg-white p-6 rounded-lg shadow">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                        <MapPin className="w-5 h-5 text-primary" />
                        Destination Analytics
                    </h3>
                    <button
                        onClick={handleExport}
                        className="flex items-center gap-2 px-3 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 text-sm"
                    >
                        <Download className="w-4 h-4" />
                        Export Excel
                    </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Bar Chart */}
                    <div>
                        <h4 className="text-md font-medium text-gray-700 mb-3">Cases by Destination</h4>
                        <div className="h-[350px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={destinationData} layout="vertical">
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis type="number" />
                                    <YAxis dataKey="name" type="category" width={120} />
                                    <Tooltip />
                                    <Bar dataKey="value" fill="#2563eb">
                                        {destinationData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Pie Chart */}
                    <div>
                        <h4 className="text-md font-medium text-gray-700 mb-3">Destination Distribution</h4>
                        <div className="h-[350px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={destinationData}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={false}
                                        label={({ name, percent }) => `${name}: ${percent ? (percent * 100).toFixed(0) : 0}%`}
                                        outerRadius={100}
                                        fill="#8884d8"
                                        dataKey="value"
                                    >
                                        {destinationData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                {/* Statistics Table */}
                <div className="mt-6">
                    <h4 className="text-md font-medium text-gray-700 mb-3 flex items-center gap-2">
                        <TrendingUp className="w-4 h-4" />
                        Destination Statistics
                    </h4>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Destination
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Cases
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Percentage
                                    </th>
                                    {revenueByDestination && (
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Revenue
                                        </th>
                                    )}
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {destinationData.map((item, index) => {
                                    const percentage = ((item.value / totalCases) * 100).toFixed(2);
                                    const revenue = revenueByDestination?.find(r => r.destination === item.name)?.revenue;
                                    return (
                                        <tr key={index} className="hover:bg-gray-50">
                                            <td className="px-4 py-3 whitespace-nowrap">
                                                <div className="flex items-center gap-2">
                                                    <div 
                                                        className="w-3 h-3 rounded" 
                                                        style={{ backgroundColor: COLORS[index % COLORS.length] }}
                                                    />
                                                    <span className="text-sm font-medium text-gray-900">{item.name}</span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                                                {item.value.toLocaleString()}
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                                                {percentage}%
                                            </td>
                                            {revenueByDestination && (
                                                <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                                                    {revenue ? `$${revenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : 'N/A'}
                                                </td>
                                            )}
                                        </tr>
                                    );
                                })}
                            </tbody>
                            <tfoot className="bg-gray-50">
                                <tr>
                                    <td className="px-4 py-3 text-sm font-semibold text-gray-900">Total</td>
                                    <td className="px-4 py-3 text-sm font-semibold text-gray-900">{totalCases.toLocaleString()}</td>
                                    <td className="px-4 py-3 text-sm font-semibold text-gray-900">100%</td>
                                    {revenueByDestination && (
                                        <td className="px-4 py-3 text-sm font-semibold text-gray-900">
                                            ${revenueByDestination.reduce((sum, r) => sum + r.revenue, 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                        </td>
                                    )}
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}

