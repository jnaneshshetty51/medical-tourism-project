'use client';

import { useState, useEffect } from 'react';
import { RevenueChart } from './RevenueChart';
import { PatientMetrics } from './PatientMetrics';
import { TreatmentTrends } from './TreatmentTrends';
import { ReportBuilder } from './ReportBuilder';
import { QuoteAnalytics } from './QuoteAnalytics';
import { PaymentAnalytics } from './PaymentAnalytics';
import { CaseStatusAnalytics } from './CaseStatusAnalytics';
import { RevenueReports } from './RevenueReports';
import { ConversionFunnel } from './ConversionFunnel';
import { TreatmentPopularity } from './TreatmentPopularity';
import { DestinationAnalytics } from './DestinationAnalytics';
import { Calendar } from 'lucide-react';

export function AnalyticsDashboard() {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [dateRange, setDateRange] = useState('6m'); // 1m, 6m, 1y

    useEffect(() => {
        fetchData();
    }, [dateRange]);

    const fetchData = async () => {
        setLoading(true);
        try {
            // Calculate dates based on range
            const end = new Date();
            const start = new Date();
            if (dateRange === '1m') start.setMonth(end.getMonth() - 1);
            if (dateRange === '6m') start.setMonth(end.getMonth() - 6);
            if (dateRange === '1y') start.setFullYear(end.getFullYear() - 1);

            const params = new URLSearchParams({
                startDate: start.toISOString(),
                endDate: end.toISOString()
            });

            const res = await fetch(`/api/admin/analytics?${params.toString()}`);
            if (res.ok) {
                const jsonData = await res.json();
                setData(jsonData);
            }
        } catch (error) {
            console.error('Error fetching analytics:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    if (!data) return <div>Failed to load data.</div>;

    return (
        <div className="space-y-6">
            {/* Header & Controls */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-lg shadow">
                <div className="flex items-center gap-2 text-gray-600">
                    <Calendar className="w-5 h-5" />
                    <span className="font-medium">Date Range:</span>
                    <select
                        value={dateRange}
                        onChange={(e) => setDateRange(e.target.value)}
                        className="border-none bg-transparent font-semibold text-blue-600 focus:ring-0 cursor-pointer"
                    >
                        <option value="1m">Last 30 Days</option>
                        <option value="6m">Last 6 Months</option>
                        <option value="1y">Last Year</option>
                    </select>
                </div>

                <div className="flex gap-4 text-sm">
                    <div className="text-center">
                        <p className="text-gray-500">Total Revenue</p>
                        <p className="font-bold text-gray-900">${data.summary.totalRevenue.toLocaleString()}</p>
                    </div>
                    <div className="text-center border-l pl-4">
                        <p className="text-gray-500">Total Patients</p>
                        <p className="font-bold text-gray-900">{data.summary.totalPatients}</p>
                    </div>
                    <div className="text-center border-l pl-4">
                        <p className="text-gray-500">Total Cases</p>
                        <p className="font-bold text-gray-900">{data.summary.totalCases}</p>
                    </div>
                </div>
            </div>

            {/* Detailed Revenue Reports */}
            <RevenueReports 
                revenueData={data.revenueData} 
                paymentStats={data.summary?.paymentStats}
            />

            {/* Conversion Funnel */}
            <ConversionFunnel data={data.summary?.funnelData} />

            <PatientMetrics
                acquisitionData={data.acquisitionData}
                genderData={data.genderData}
                countryData={data.countryData}
            />

            {/* Treatment Popularity Report */}
            <TreatmentPopularity 
                treatmentData={data.treatmentData}
                revenueByTreatment={data.revenueByTreatment}
            />

            {/* Destination Analytics */}
            <DestinationAnalytics 
                destinationData={data.destinationData}
                revenueByDestination={data.revenueByDestination}
            />

            {/* Legacy Treatment Trends (keeping for backward compatibility) */}
            <TreatmentTrends
                treatmentData={data.treatmentData}
                destinationData={data.destinationData}
            />

            {/* Quote Analytics */}
            {data.summary?.quoteStats && (
                <QuoteAnalytics quoteStats={data.summary.quoteStats} />
            )}

            {/* Payment Analytics */}
            {data.summary?.paymentStats && (
                <PaymentAnalytics paymentStats={data.summary.paymentStats} />
            )}

            {/* Case Status Analytics */}
            {data.summary?.caseStatusDistribution && (
                <CaseStatusAnalytics
                    statusDistribution={data.summary.caseStatusDistribution}
                    activityTimeline={data.summary.activityTimeline}
                />
            )}

            <ReportBuilder />
        </div>
    );
}
