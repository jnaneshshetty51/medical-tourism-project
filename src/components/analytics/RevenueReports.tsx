'use client';

import { useState } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell } from 'recharts';
import { DollarSign, TrendingUp, Calendar, Download } from 'lucide-react';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

interface RevenueReportsProps {
    revenueData: { date: string; amount: number }[];
    paymentStats?: {
        totalRevenue: number;
        averagePaymentAmount: number;
        typeDistribution: Record<string, number>;
        statusDistribution: Record<string, number>;
    };
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

export function RevenueReports({ revenueData, paymentStats }: RevenueReportsProps) {
    const [view, setView] = useState<'daily' | 'monthly' | 'byType'>('daily');

    // Group by month
    const monthlyData = revenueData.reduce((acc, item) => {
        const month = new Date(item.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
        if (!acc[month]) {
            acc[month] = 0;
        }
        acc[month] += item.amount;
        return acc;
    }, {} as Record<string, number>);

    const monthlyChartData = Object.entries(monthlyData).map(([month, amount]) => ({
        month,
        amount: parseFloat(amount.toFixed(2)),
    }));

    // Prepare payment type distribution
    const paymentTypeData = paymentStats?.typeDistribution 
        ? Object.entries(paymentStats.typeDistribution).map(([name, value]) => ({
            name,
            value,
        }))
        : [];

    const totalRevenue = revenueData.reduce((sum, item) => sum + item.amount, 0);
    const averageDaily = revenueData.length > 0 ? totalRevenue / revenueData.length : 0;

    const handleExportPDF = () => {
        const doc = new jsPDF();
        doc.setFontSize(18);
        doc.text('Revenue Report', 20, 20);
        
        doc.setFontSize(12);
        doc.text(`Generated: ${new Date().toLocaleDateString()}`, 20, 30);
        doc.text(`Total Revenue: $${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 20, 40);
        
        if (paymentStats) {
            doc.text(`Average Payment: $${paymentStats.averagePaymentAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 20, 50);
        }

        // Revenue table
        const tableData = revenueData.slice(-30).map(item => [
            new Date(item.date).toLocaleDateString(),
            `$${item.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
        ]);

        (doc as any).autoTable({
            startY: 60,
            head: [['Date', 'Revenue']],
            body: tableData,
            theme: 'striped',
            headStyles: { fillColor: [37, 99, 235] },
        });

        doc.save(`revenue-report-${new Date().toISOString().split('T')[0]}.pdf`);
    };

    const handleExportExcel = () => {
        const exportData = revenueData.map(item => ({
            Date: new Date(item.date).toLocaleDateString(),
            Revenue: parseFloat(item.amount.toFixed(2)),
            Currency: 'USD',
        }));

        const ws = XLSX.utils.json_to_sheet(exportData);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Revenue Report');
        XLSX.writeFile(wb, `revenue-report-${new Date().toISOString().split('T')[0]}.xlsx`);
    };

    return (
        <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white p-6 rounded-lg shadow">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500 mb-1">Total Revenue</p>
                            <p className="text-2xl font-bold text-gray-900">
                                ${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </p>
                        </div>
                        <DollarSign className="w-10 h-10 text-green-500" />
                    </div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-500 mb-1">Average Daily</p>
                            <p className="text-2xl font-bold text-gray-900">
                                ${averageDaily.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </p>
                        </div>
                        <TrendingUp className="w-10 h-10 text-primary-light" />
                    </div>
                </div>
                {paymentStats && (
                    <div className="bg-white p-6 rounded-lg shadow">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500 mb-1">Avg Payment</p>
                                <p className="text-2xl font-bold text-gray-900">
                                    ${paymentStats.averagePaymentAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </p>
                            </div>
                            <Calendar className="w-10 h-10 text-purple-500" />
                        </div>
                    </div>
                )}
            </div>

            {/* View Toggle */}
            <div className="bg-white p-4 rounded-lg shadow">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-800">Revenue Reports</h3>
                    <div className="flex gap-2">
                        <button
                            onClick={handleExportPDF}
                            className="flex items-center gap-2 px-3 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm"
                        >
                            <Download className="w-4 h-4" />
                            Export PDF
                        </button>
                        <button
                            onClick={handleExportExcel}
                            className="flex items-center gap-2 px-3 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 text-sm"
                        >
                            <Download className="w-4 h-4" />
                            Export Excel
                        </button>
                    </div>
                </div>
                <div className="flex gap-2 mb-4">
                    <button
                        onClick={() => setView('daily')}
                        className={`px-4 py-2 rounded-md text-sm font-medium ${
                            view === 'daily'
                                ? 'bg-primary text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                    >
                        Daily View
                    </button>
                    <button
                        onClick={() => setView('monthly')}
                        className={`px-4 py-2 rounded-md text-sm font-medium ${
                            view === 'monthly'
                                ? 'bg-primary text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                    >
                        Monthly View
                    </button>
                    <button
                        onClick={() => setView('byType')}
                        className={`px-4 py-2 rounded-md text-sm font-medium ${
                            view === 'byType'
                                ? 'bg-primary text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                    >
                        By Payment Type
                    </button>
                </div>

                {/* Charts */}
                {view === 'daily' && (
                    <div className="h-[400px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={revenueData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis 
                                    dataKey="date" 
                                    tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                />
                                <YAxis />
                                <Tooltip
                                    formatter={(value: number) => [`$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 'Revenue']}
                                    labelFormatter={(value) => new Date(value).toLocaleDateString()}
                                />
                                <Legend />
                                <Line 
                                    type="monotone" 
                                    dataKey="amount" 
                                    stroke="#2563eb" 
                                    strokeWidth={3}
                                    name="Daily Revenue"
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                )}

                {view === 'monthly' && (
                    <div className="h-[400px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={monthlyChartData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="month" />
                                <YAxis />
                                <Tooltip
                                    formatter={(value: number) => [`$${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 'Revenue']}
                                />
                                <Legend />
                                <Bar dataKey="amount" fill="#2563eb" name="Monthly Revenue" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                )}

                {view === 'byType' && paymentTypeData.length > 0 && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="h-[400px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={paymentTypeData}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={false}
                                        label={({ name, percent }) => `${name}: ${percent ? (percent * 100).toFixed(0) : 0}%`}
                                        outerRadius={100}
                                        fill="#8884d8"
                                        dataKey="value"
                                    >
                                        {paymentTypeData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="flex flex-col justify-center">
                            <h4 className="text-md font-semibold text-gray-800 mb-4">Payment Type Distribution</h4>
                            <div className="space-y-3">
                                {paymentTypeData.map((item, index) => {
                                    const total = paymentTypeData.reduce((sum, d) => sum + d.value, 0);
                                    const percentage = ((item.value / total) * 100).toFixed(1);
                                    return (
                                        <div key={index} className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <div 
                                                    className="w-4 h-4 rounded" 
                                                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                                                />
                                                <span className="text-gray-700">{item.name}</span>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <span className="text-gray-600">{item.value}</span>
                                                <span className="text-gray-400">{percentage}%</span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                )}

                {view === 'byType' && paymentTypeData.length === 0 && (
                    <div className="h-[400px] flex items-center justify-center text-gray-500">
                        No payment type data available
                    </div>
                )}
            </div>
        </div>
    );
}

