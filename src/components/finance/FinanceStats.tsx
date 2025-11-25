'use client';

import { DollarSign, CreditCard, RefreshCw } from 'lucide-react';

interface StatsProps {
    totalRevenue: number;
    pendingPayments: number;
    totalRefunds: number;
}

export function FinanceStats({ totalRevenue, pendingPayments, totalRefunds }: StatsProps) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-sm text-gray-500">Total Revenue</p>
                        <h3 className="text-2xl font-bold text-gray-900">${totalRevenue.toLocaleString()}</h3>
                    </div>
                    <div className="p-3 bg-green-100 rounded-full">
                        <DollarSign className="w-6 h-6 text-green-600" />
                    </div>
                </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-sm text-gray-500">Pending Payments</p>
                        <h3 className="text-2xl font-bold text-gray-900">${pendingPayments.toLocaleString()}</h3>
                    </div>
                    <div className="p-3 bg-yellow-100 rounded-full">
                        <CreditCard className="w-6 h-6 text-yellow-600" />
                    </div>
                </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-sm text-gray-500">Total Refunds</p>
                        <h3 className="text-2xl font-bold text-gray-900">${totalRefunds.toLocaleString()}</h3>
                    </div>
                    <div className="p-3 bg-red-100 rounded-full">
                        <RefreshCw className="w-6 h-6 text-red-600" />
                    </div>
                </div>
            </div>
        </div>
    );
}
