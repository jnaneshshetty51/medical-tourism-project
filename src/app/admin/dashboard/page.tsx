'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, rectSortingStrategy } from '@dnd-kit/sortable';
import { Grid3x3, Layout, TrendingUp, Calendar, RefreshCw } from 'lucide-react';
import { useSession } from 'next-auth/react';
import StatCard from '@/components/dashboard/StatCard';
import NextActionIndicator from '@/components/dashboard/NextActionIndicator';
import TimeRangeFilter, { TimeRange } from '@/components/dashboard/TimeRangeFilter';
import RevenueTrendChart from '@/components/dashboard/charts/RevenueTrendChart';
import CaseStatusFunnel from '@/components/dashboard/charts/CaseStatusFunnel';
import TreatmentDistributionChart from '@/components/dashboard/charts/TreatmentDistributionChart';
import PaymentStatusChart from '@/components/dashboard/charts/PaymentStatusChart';
import QuoteConversionFunnel from '@/components/dashboard/charts/QuoteConversionFunnel';
import MonthlyComparisonChart from '@/components/dashboard/charts/MonthlyComparisonChart';
import StaffWorkloadChart from '@/components/dashboard/charts/StaffWorkloadChart';
import HospitalPerformanceChart from '@/components/dashboard/charts/HospitalPerformanceChart';
import DoctorPerformanceTable from '@/components/dashboard/charts/DoctorPerformanceTable';
import RefundsManager from '@/components/admin/RefundsManager';
import PatientAcquisitionChart from '@/components/dashboard/charts/PatientAcquisitionChart';
import DestinationDistributionChart from '@/components/dashboard/charts/DestinationDistributionChart';
import ActivityStream from '@/components/dashboard/ActivityStream';
import QuickActions from '@/components/dashboard/QuickActions';
import AlertsCenter from '@/components/dashboard/AlertsCenter';
import PeriodComparison from '@/components/dashboard/PeriodComparison';
import ExportMenu from '@/components/dashboard/ExportMenu';
import ScheduledReports from '@/components/dashboard/ScheduledReports';
import WidgetWrapper from '@/components/dashboard/WidgetWrapper';
import DailyTaskList from '@/components/admin/DailyTaskList';
import WidgetSelector from '@/components/dashboard/WidgetSelector';
import WidgetSettings from '@/components/dashboard/WidgetSettings';
import KPIDetailModal from '@/components/dashboard/KPIDetailModal';
import {
    getWidgetPreferences,
    updateWidgetOrder,
    getVisibleWidgets,
    WidgetConfig,
} from '@/lib/widget-preferences';
import styles from './dashboard.module.css';

export default function AdminDashboard() {
    const { data: session, status: sessionStatus } = useSession();
    const router = useRouter();
    const [data, setData] = useState<any>(null);
    const [chartData, setChartData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [chartsLoading, setChartsLoading] = useState(true);
    const [timeRange, setTimeRange] = useState<TimeRange>('7d');
    const [customStartDate, setCustomStartDate] = useState<string>('');
    const [customEndDate, setCustomEndDate] = useState<string>('');
    const [widgetOrder, setWidgetOrder] = useState<string[]>([]);
    const [showWidgetSelector, setShowWidgetSelector] = useState(false);
    const [settingsWidgetId, setSettingsWidgetId] = useState<string | null>(null);
    const [refreshingWidgets, setRefreshingWidgets] = useState<Set<string>>(new Set());
    const [selectedKPI, setSelectedKPI] = useState<{ id: string; title: string; value: string | number } | null>(null);
    const [refreshing, setRefreshing] = useState(false);
    const [nextActions, setNextActions] = useState<any[]>([]);

    // Redirect if not authenticated or not admin
    useEffect(() => {
        if (sessionStatus === 'unauthenticated') {
            router.push('/login');
            return;
        }
        if (sessionStatus === 'authenticated' && session) {
            const role = session?.user?.role;
            if (role !== 'SUPER_ADMIN' && role !== 'STAFF') {
                router.push('/');
                return;
            }
        }
    }, [sessionStatus, session, router]);

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    useEffect(() => {
        if (session) {
            const visible = getVisibleWidgets();
            setWidgetOrder(visible.map((w) => w.id));
            fetchDashboardData();
            fetchChartData();
            fetchNextActions();
        }
    }, [timeRange, customStartDate, customEndDate, session]);

    const fetchNextActions = async () => {
        try {
            const res = await fetch('/api/admin/dashboard/next-actions');
            if (res.ok) {
                const data = await res.json();
                setNextActions(data.actions || []);
            }
        } catch (error) {
            console.error('Error fetching next actions:', error);
        }
    };

    const fetchDashboardData = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            params.append('range', timeRange);
            if (timeRange === 'custom' && customStartDate && customEndDate) {
                params.append('startDate', customStartDate);
                params.append('endDate', customEndDate);
            }

            const res = await fetch(`/api/admin/dashboard/widgets?${params.toString()}`);
            if (!res.ok) {
                if (res.status === 401) {
                    // Unauthorized - redirect to login
                    window.location.href = '/login';
                    return;
                }
                const errorData = await res.json().catch(() => ({}));
                throw new Error(errorData.error || `Failed to fetch dashboard data: ${res.status}`);
            }
            const json = await res.json();
            if (json.error) {
                throw new Error(json.error);
            }
            setData(json);
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
            const errorMessage = error instanceof Error ? error.message : 'Failed to load dashboard data';
            setData({ error: errorMessage });
        } finally {
            setLoading(false);
        }
    };

    const fetchChartData = async () => {
        setChartsLoading(true);
        try {
            const params = new URLSearchParams();
            params.append('range', timeRange);
            if (timeRange === 'custom' && customStartDate && customEndDate) {
                params.append('startDate', customStartDate);
                params.append('endDate', customEndDate);
            }

            const res = await fetch(`/api/admin/dashboard/charts?${params.toString()}`);
            if (res.ok) {
                const json = await res.json();
                setChartData(json);
            }
        } catch (error) {
            console.error('Error fetching chart data:', error);
            setChartData(null);
        } finally {
            setChartsLoading(false);
        }
    };

    const handleTimeRangeChange = (range: TimeRange, startDate?: string, endDate?: string) => {
        setTimeRange(range);
        if (range === 'custom' && startDate && endDate) {
            setCustomStartDate(startDate);
            setCustomEndDate(endDate);
        } else {
            setCustomStartDate('');
            setCustomEndDate('');
        }
    };

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;

        if (over && active.id !== over.id) {
            setWidgetOrder((items) => {
                const oldIndex = items.indexOf(active.id as string);
                const newIndex = items.indexOf(over.id as string);
                const newOrder = arrayMove(items, oldIndex, newIndex);
                updateWidgetOrder(newOrder);
                return newOrder;
            });
        }
    };

    const handleRefresh = async () => {
        setRefreshing(true);
        try {
            await Promise.all([fetchDashboardData(), fetchChartData()]);
        } catch (error) {
            console.error('Error refreshing dashboard:', error);
        } finally {
            setTimeout(() => setRefreshing(false), 500);
        }
    };

    const handleWidgetRefresh = async (widgetId: string) => {
        setRefreshingWidgets((prev) => new Set(prev).add(widgetId));
        try {
            if (widgetId.startsWith('kpi-') || widgetId === 'period-comparison') {
                await fetchDashboardData();
            } else if (widgetId.startsWith('chart-')) {
                await fetchChartData();
            } else if (widgetId === 'activity-stream') {
                // Activity stream has its own refresh mechanism
            }
        } finally {
            setTimeout(() => {
                setRefreshingWidgets((prev) => {
                    const next = new Set(prev);
                    next.delete(widgetId);
                    return next;
                });
            }, 1000);
        }
    };

    const handleWidgetUpdate = () => {
        const visible = getVisibleWidgets();
        setWidgetOrder(visible.map((w) => w.id));
    };

    const renderWidget = (widgetId: string) => {
        const isRefreshing = refreshingWidgets.has(widgetId);

        switch (widgetId) {
            case 'kpi-new-cases':
                return (
                    <WidgetWrapper
                        id={widgetId}
                        title="New Cases"
                        onRefresh={() => handleWidgetRefresh(widgetId)}
                        onSettings={() => setSettingsWidgetId(widgetId)}
                        refreshing={isRefreshing}
                    >
                        <StatCard
                            title={`New Cases${timeRange !== 'all' ? ` (${timeRange === 'today' ? 'Today' : timeRange === '7d' ? '7d' : timeRange === '30d' ? '30d' : timeRange === '90d' ? '90d' : timeRange === 'mtd' ? 'MTD' : timeRange === 'ytd' ? 'YTD' : ''})` : ''}`}
                            value={data?.kpi?.newCases || 0}
                            icon="📊"
                            iconColor="primary"
                            clickable={true}
                            onClick={() => setSelectedKPI({ id: widgetId, title: 'New Cases', value: data?.kpi?.newCases || 0 })}
                        />
                    </WidgetWrapper>
                );
            case 'kpi-active-cases':
                return (
                    <WidgetWrapper
                        id={widgetId}
                        title="Active Cases"
                        onRefresh={() => handleWidgetRefresh(widgetId)}
                        onSettings={() => setSettingsWidgetId(widgetId)}
                        refreshing={isRefreshing}
                    >
                        <StatCard
                            title="Active Cases"
                            value={data?.kpi?.activeCases || 0}
                            icon="🔄"
                            iconColor="info"
                            clickable={true}
                            onClick={() => setSelectedKPI({ id: widgetId, title: 'Active Cases', value: data?.kpi?.activeCases || 0 })}
                        />
                    </WidgetWrapper>
                );
            case 'kpi-total-patients':
                return (
                    <WidgetWrapper
                        id={widgetId}
                        title="Total Patients"
                        onRefresh={() => handleWidgetRefresh(widgetId)}
                        onSettings={() => setSettingsWidgetId(widgetId)}
                        refreshing={isRefreshing}
                    >
                        <StatCard
                            title="Total Patients"
                            value={data?.kpi?.totalPatients || 0}
                            icon="👥"
                            iconColor="primary"
                            clickable={true}
                            onClick={() => setSelectedKPI({ id: widgetId, title: 'Total Patients', value: data?.kpi?.totalPatients || 0 })}
                        />
                    </WidgetWrapper>
                );
            case 'kpi-revenue':
                return (
                    <WidgetWrapper
                        id={widgetId}
                        title="Revenue"
                        onRefresh={() => handleWidgetRefresh(widgetId)}
                        onSettings={() => setSettingsWidgetId(widgetId)}
                        refreshing={isRefreshing}
                    >
                        <StatCard
                            title={`Revenue${timeRange !== 'all' ? ` (${timeRange === 'today' ? 'Today' : timeRange === '7d' ? '7d' : timeRange === '30d' ? '30d' : timeRange === '90d' ? '90d' : timeRange === 'mtd' ? 'MTD' : timeRange === 'ytd' ? 'YTD' : ''})` : ''}`}
                            value={`$${data?.kpi?.revenue7Days?.toLocaleString() || '0'}`}
                            icon="💰"
                            iconColor="success"
                            clickable={true}
                            onClick={() => setSelectedKPI({ id: widgetId, title: 'Revenue', value: `$${data?.kpi?.revenue7Days?.toLocaleString() || '0'}` })}
                        />
                    </WidgetWrapper>
                );
            case 'kpi-conversion-rate':
                return (
                    <WidgetWrapper
                        id={widgetId}
                        title="Conversion Rate"
                        onRefresh={() => handleWidgetRefresh(widgetId)}
                        onSettings={() => setSettingsWidgetId(widgetId)}
                        refreshing={isRefreshing}
                    >
                        <StatCard
                            title="Conversion Rate"
                            value={data?.kpi?.conversionRate || '0%'}
                            icon="📈"
                            iconColor="success"
                        />
                    </WidgetWrapper>
                );
            case 'kpi-avg-case-value':
                return (
                    <WidgetWrapper
                        id={widgetId}
                        title="Average Case Value"
                        onRefresh={() => handleWidgetRefresh(widgetId)}
                        onSettings={() => setSettingsWidgetId(widgetId)}
                        refreshing={isRefreshing}
                    >
                        <StatCard
                            title="Avg Case Value"
                            value={data?.kpi?.averageCaseValue || '$0'}
                            icon="💵"
                            iconColor="info"
                        />
                    </WidgetWrapper>
                );
            case 'kpi-pending-payments':
                return (
                    <WidgetWrapper
                        id={widgetId}
                        title="Pending Payments"
                        onRefresh={() => handleWidgetRefresh(widgetId)}
                        onSettings={() => setSettingsWidgetId(widgetId)}
                        refreshing={isRefreshing}
                    >
                        <StatCard
                            title="Pending Payments"
                            value={`$${data?.kpi?.pendingPaymentsAmount?.toLocaleString() || '0'}`}
                            icon="⏳"
                            iconColor="warning"
                        />
                    </WidgetWrapper>
                );
            case 'kpi-failed-payments':
                return (
                    <WidgetWrapper
                        id={widgetId}
                        title="Failed Payments"
                        onRefresh={() => handleWidgetRefresh(widgetId)}
                        onSettings={() => setSettingsWidgetId(widgetId)}
                        refreshing={isRefreshing}
                    >
                        <StatCard
                            title="Failed Payments"
                            value={data?.kpi?.failedPaymentsCount || 0}
                            icon="❌"
                            iconColor="warning"
                        />
                    </WidgetWrapper>
                );
            case 'kpi-refunds':
                return (
                    <WidgetWrapper
                        id={widgetId}
                        title="Refunds"
                        onRefresh={() => handleWidgetRefresh(widgetId)}
                        onSettings={() => setSettingsWidgetId(widgetId)}
                        refreshing={isRefreshing}
                    >
                        <StatCard
                            title={`Refunds${timeRange !== 'all' ? ` (${timeRange === '7d' ? '7d' : timeRange === '30d' ? '30d' : ''})` : ''}`}
                            value={`$${data?.kpi?.refunds7dAmount?.toLocaleString() || '0'}`}
                            icon="↩️"
                            iconColor="warning"
                        />
                    </WidgetWrapper>
                );
            case 'kpi-active-appointments':
                return (
                    <WidgetWrapper
                        id={widgetId}
                        title="Active Appointments"
                        onRefresh={() => handleWidgetRefresh(widgetId)}
                        onSettings={() => setSettingsWidgetId(widgetId)}
                        refreshing={isRefreshing}
                    >
                        <StatCard
                            title="Active Appointments"
                            value={data?.kpi?.activeAppointments || 0}
                            icon="📅"
                            iconColor="info"
                        />
                    </WidgetWrapper>
                );
            case 'kpi-travel-requests':
                return (
                    <WidgetWrapper
                        id={widgetId}
                        title="Travel Requests"
                        onRefresh={() => handleWidgetRefresh(widgetId)}
                        onSettings={() => setSettingsWidgetId(widgetId)}
                        refreshing={isRefreshing}
                    >
                        <StatCard
                            title="Pending Travel Requests"
                            value={data?.kpi?.travelRequestsPending || 0}
                            icon="✈️"
                            iconColor="warning"
                        />
                    </WidgetWrapper>
                );
            case 'kpi-document-requests':
                return (
                    <WidgetWrapper
                        id={widgetId}
                        title="Document Requests"
                        onRefresh={() => handleWidgetRefresh(widgetId)}
                        onSettings={() => setSettingsWidgetId(widgetId)}
                        refreshing={isRefreshing}
                    >
                        <StatCard
                            title="Pending Document Requests"
                            value={data?.kpi?.documentRequestsPending || 0}
                            icon="📄"
                            iconColor="warning"
                        />
                    </WidgetWrapper>
                );
            case 'kpi-hospital-partners':
                return (
                    <WidgetWrapper
                        id={widgetId}
                        title="Hospital Partners"
                        onRefresh={() => handleWidgetRefresh(widgetId)}
                        onSettings={() => setSettingsWidgetId(widgetId)}
                        refreshing={isRefreshing}
                    >
                        <StatCard
                            title="Active Hospitals"
                            value={data?.kpi?.totalHospitals || 0}
                            icon="🏥"
                            iconColor="primary"
                        />
                    </WidgetWrapper>
                );
            case 'kpi-staff-performance':
                return (
                    <WidgetWrapper
                        id={widgetId}
                        title="Staff Performance"
                        onRefresh={() => handleWidgetRefresh(widgetId)}
                        onSettings={() => setSettingsWidgetId(widgetId)}
                        refreshing={isRefreshing}
                    >
                        <StatCard
                            title="Active Assignments"
                            value={data?.kpi?.activeHospitalAssignments || 0}
                            icon="👨‍💼"
                            iconColor="info"
                        />
                    </WidgetWrapper>
                );
            case 'kpi-response-time':
                return (
                    <WidgetWrapper
                        id={widgetId}
                        title="Response Time"
                        onRefresh={() => handleWidgetRefresh(widgetId)}
                        onSettings={() => setSettingsWidgetId(widgetId)}
                        refreshing={isRefreshing}
                    >
                        <StatCard
                            title="Avg Response Time"
                            value={`${data?.kpi?.avgResponseTimeMinutes || 0} min`}
                            icon="⏱️"
                            iconColor="info"
                        />
                    </WidgetWrapper>
                );
            case 'kpi-resolution-time':
                return (
                    <WidgetWrapper
                        id={widgetId}
                        title="Resolution Time"
                        onRefresh={() => handleWidgetRefresh(widgetId)}
                        onSettings={() => setSettingsWidgetId(widgetId)}
                        refreshing={isRefreshing}
                    >
                        <StatCard
                            title="Avg Resolution Time"
                            value={`${data?.kpi?.avgCaseResolutionDays || 0} days`}
                            icon="✅"
                            iconColor="success"
                        />
                    </WidgetWrapper>
                );
            case 'kpi-cac':
                return (
                    <WidgetWrapper
                        id={widgetId}
                        title="Customer Acquisition Cost"
                        onRefresh={() => handleWidgetRefresh(widgetId)}
                        onSettings={() => setSettingsWidgetId(widgetId)}
                        refreshing={isRefreshing}
                    >
                        <StatCard
                            title="CAC"
                            value={data?.kpi?.customerAcquisitionCost || '$0'}
                            icon="💸"
                            iconColor="info"
                        />
                    </WidgetWrapper>
                );
            case 'kpi-ltv':
                return (
                    <WidgetWrapper
                        id={widgetId}
                        title="Lifetime Value"
                        onRefresh={() => handleWidgetRefresh(widgetId)}
                        onSettings={() => setSettingsWidgetId(widgetId)}
                        refreshing={isRefreshing}
                    >
                        <StatCard
                            title="LTV"
                            value={data?.kpi?.lifetimeValue || '$0'}
                            icon="💎"
                            iconColor="success"
                        />
                    </WidgetWrapper>
                );
            case 'kpi-quote-conversion':
                return (
                    <WidgetWrapper
                        id={widgetId}
                        title="Quote to Payment"
                        onRefresh={() => handleWidgetRefresh(widgetId)}
                        onSettings={() => setSettingsWidgetId(widgetId)}
                        refreshing={isRefreshing}
                    >
                        <StatCard
                            title="Quote→Payment Rate"
                            value={data?.kpi?.quoteToPaymentConversionRate || '0%'}
                            icon="📊"
                            iconColor="success"
                        />
                    </WidgetWrapper>
                );
            case 'kpi-satisfaction':
                return (
                    <WidgetWrapper
                        id={widgetId}
                        title="Patient Satisfaction"
                        onRefresh={() => handleWidgetRefresh(widgetId)}
                        onSettings={() => setSettingsWidgetId(widgetId)}
                        refreshing={isRefreshing}
                    >
                        <StatCard
                            title="Satisfaction Score"
                            value={`${data?.kpi?.patientSatisfactionScore || '0.0'}/5.0`}
                            icon="⭐"
                            iconColor="success"
                        />
                    </WidgetWrapper>
                );
            case 'kpi-nps':
                return (
                    <WidgetWrapper
                        id={widgetId}
                        title="Net Promoter Score"
                        onRefresh={() => handleWidgetRefresh(widgetId)}
                        onSettings={() => setSettingsWidgetId(widgetId)}
                        refreshing={isRefreshing}
                    >
                        <StatCard
                            title="NPS"
                            value={data?.kpi?.netPromoterScore || '0'}
                            icon="📈"
                            iconColor="info"
                        />
                    </WidgetWrapper>
                );
            case 'chart-revenue-trend':
                return (
                    <WidgetWrapper
                        id={widgetId}
                        title="Revenue Trend"
                        onRefresh={() => handleWidgetRefresh(widgetId)}
                        onSettings={() => setSettingsWidgetId(widgetId)}
                        refreshing={isRefreshing}
                    >
                        <div className={styles.chartCard}>
                            <div className={styles.chartTitle}>Revenue Trend</div>
                            {chartsLoading ? (
                                <div className="flex items-center justify-center h-64 text-gray-500">Loading...</div>
                            ) : (
                                <RevenueTrendChart data={chartData?.revenueTrend || []} />
                            )}
                        </div>
                    </WidgetWrapper>
                );
            case 'chart-case-status':
                return (
                    <WidgetWrapper
                        id={widgetId}
                        title="Case Status Funnel"
                        onRefresh={() => handleWidgetRefresh(widgetId)}
                        onSettings={() => setSettingsWidgetId(widgetId)}
                        refreshing={isRefreshing}
                    >
                        <div className={styles.chartCard}>
                            <div className={styles.chartTitle}>Case Status Funnel</div>
                            {chartsLoading ? (
                                <div className="flex items-center justify-center h-64 text-gray-500">Loading...</div>
                            ) : (
                                <CaseStatusFunnel data={chartData?.caseStatusFunnel || []} />
                            )}
                        </div>
                    </WidgetWrapper>
                );
            case 'chart-treatment-distribution':
                return (
                    <WidgetWrapper
                        id={widgetId}
                        title="Treatment Distribution"
                        onRefresh={() => handleWidgetRefresh(widgetId)}
                        onSettings={() => setSettingsWidgetId(widgetId)}
                        refreshing={isRefreshing}
                    >
                        <div className={styles.chartCard}>
                            <div className={styles.chartTitle}>Treatment Distribution</div>
                            {chartsLoading ? (
                                <div className="flex items-center justify-center h-64 text-gray-500">Loading...</div>
                            ) : (
                                <TreatmentDistributionChart data={chartData?.treatmentDistribution || []} />
                            )}
                        </div>
                    </WidgetWrapper>
                );
            case 'chart-destination-distribution':
                return (
                    <WidgetWrapper
                        id={widgetId}
                        title="Destination Distribution"
                        onRefresh={() => handleWidgetRefresh(widgetId)}
                        onSettings={() => setSettingsWidgetId(widgetId)}
                        refreshing={isRefreshing}
                    >
                        <div className={styles.chartCard}>
                            <div className={styles.chartTitle}>Destination Distribution</div>
                            {chartsLoading ? (
                                <div className="flex items-center justify-center h-64 text-gray-500">Loading...</div>
                            ) : (
                                <DestinationDistributionChart data={chartData?.destinationDistribution || []} />
                            )}
                        </div>
                    </WidgetWrapper>
                );
            case 'chart-payment-status':
                return (
                    <WidgetWrapper
                        id={widgetId}
                        title="Payment Status"
                        onRefresh={() => handleWidgetRefresh(widgetId)}
                        onSettings={() => setSettingsWidgetId(widgetId)}
                        refreshing={isRefreshing}
                    >
                        <div className={styles.chartCard}>
                            <div className={styles.chartTitle}>Payment Status Breakdown</div>
                            {chartsLoading ? (
                                <div className="flex items-center justify-center h-64 text-gray-500">Loading...</div>
                            ) : (
                                <PaymentStatusChart data={chartData?.paymentStatus || []} />
                            )}
                        </div>
                    </WidgetWrapper>
                );
            case 'chart-quote-conversion':
                return (
                    <WidgetWrapper
                        id={widgetId}
                        title="Quote Conversion"
                        onRefresh={() => handleWidgetRefresh(widgetId)}
                        onSettings={() => setSettingsWidgetId(widgetId)}
                        refreshing={isRefreshing}
                    >
                        <div className={styles.chartCard}>
                            <div className={styles.chartTitle}>Quote Conversion Funnel</div>
                            {chartsLoading ? (
                                <div className="flex items-center justify-center h-64 text-gray-500">Loading...</div>
                            ) : (
                                <QuoteConversionFunnel data={chartData?.quoteConversion || []} />
                            )}
                        </div>
                    </WidgetWrapper>
                );
            case 'chart-monthly-comparison':
                return (
                    <WidgetWrapper
                        id={widgetId}
                        title="Monthly Comparison"
                        onRefresh={() => handleWidgetRefresh(widgetId)}
                        onSettings={() => setSettingsWidgetId(widgetId)}
                        refreshing={isRefreshing}
                    >
                        <div className={styles.chartCard}>
                            <div className={styles.chartTitle}>Monthly Comparison</div>
                            {chartsLoading ? (
                                <div className="flex items-center justify-center h-64 text-gray-500">Loading...</div>
                            ) : (
                                <MonthlyComparisonChart data={chartData?.monthlyComparison || []} />
                            )}
                        </div>
                    </WidgetWrapper>
                );
            case 'chart-staff-workload':
                return (
                    <WidgetWrapper
                        id={widgetId}
                        title="Staff Workload"
                        onRefresh={() => handleWidgetRefresh(widgetId)}
                        onSettings={() => setSettingsWidgetId(widgetId)}
                        refreshing={isRefreshing}
                    >
                        <div className={styles.chartCard}>
                            <div className={styles.chartTitle}>Staff Workload Distribution</div>
                            {chartsLoading ? (
                                <div className="flex items-center justify-center h-64 text-gray-500">Loading...</div>
                            ) : (
                                <StaffWorkloadChart data={chartData?.staffWorkload || []} />
                            )}
                        </div>
                    </WidgetWrapper>
                );
            case 'chart-hospital-performance':
                return (
                    <WidgetWrapper
                        id={widgetId}
                        title="Hospital Performance"
                        onRefresh={() => handleWidgetRefresh(widgetId)}
                        onSettings={() => setSettingsWidgetId(widgetId)}
                        refreshing={isRefreshing}
                    >
                        <div className={styles.chartCard}>
                            <div className={styles.chartTitle}>Hospital Performance</div>
                            {chartsLoading ? (
                                <div className="flex items-center justify-center h-64 text-gray-500">Loading...</div>
                            ) : (
                                <HospitalPerformanceChart data={chartData?.hospitalPerformance || []} />
                            )}
                        </div>
                    </WidgetWrapper>
                );
            case 'chart-doctor-performance':
                return (
                    <WidgetWrapper
                        id={widgetId}
                        title="Doctor Performance"
                        onRefresh={() => handleWidgetRefresh(widgetId)}
                        onSettings={() => setSettingsWidgetId(widgetId)}
                        refreshing={isRefreshing}
                    >
                        <div className={styles.chartCard}>
                            <div className={styles.chartTitle}>Doctor Performance</div>
                            {chartsLoading ? (
                                <div className="flex items-center justify-center h-64 text-gray-500">Loading...</div>
                            ) : (
                                <DoctorPerformanceTable data={chartData?.doctorPerformance || []} />
                            )}
                        </div>
                    </WidgetWrapper>
                );
            case 'refunds-manager':
                return (
                    <div key={widget.id} className={styles.widget} style={{ gridColumn: `span ${widget.w}`, gridRow: `span ${widget.h}` }}>
                        <RefundsManager />
                    </div>
                );
            case 'chart-patient-acquisition':
                return (
                    <WidgetWrapper
                        id={widgetId}
                        title="Patient Acquisition"
                        onRefresh={() => handleWidgetRefresh(widgetId)}
                        onSettings={() => setSettingsWidgetId(widgetId)}
                        refreshing={isRefreshing}
                    >
                        <div className={styles.chartCard}>
                            <div className={styles.chartTitle}>Patient Acquisition Source</div>
                            {chartsLoading ? (
                                <div className="flex items-center justify-center h-64 text-gray-500">Loading...</div>
                            ) : (
                                <PatientAcquisitionChart data={chartData?.patientAcquisition || []} />
                            )}
                        </div>
                    </WidgetWrapper>
                );
            case 'period-comparison':
                return (
                    <WidgetWrapper
                        id={widgetId}
                        title="Period Comparison"
                        onRefresh={() => handleWidgetRefresh(widgetId)}
                        onSettings={() => setSettingsWidgetId(widgetId)}
                        refreshing={isRefreshing}
                    >
                        <PeriodComparison timeRange={timeRange} />
                    </WidgetWrapper>
                );
            case 'export-menu':
                return (
                    <WidgetWrapper
                        id={widgetId}
                        title="Export & Reports"
                        onSettings={() => setSettingsWidgetId(widgetId)}
                    >
                        <ExportMenu dashboardData={data} timeRange={timeRange} />
                    </WidgetWrapper>
                );
            case 'scheduled-reports':
                return (
                    <WidgetWrapper
                        id={widgetId}
                        title="Scheduled Reports"
                        onSettings={() => setSettingsWidgetId(widgetId)}
                    >
                        <ScheduledReports />
                    </WidgetWrapper>
                );
            case 'activity-stream':
                return (
                    <WidgetWrapper
                        id={widgetId}
                        title="Activity Stream"
                        onRefresh={() => handleWidgetRefresh(widgetId)}
                        onSettings={() => setSettingsWidgetId(widgetId)}
                        refreshing={isRefreshing}
                    >
                        <ActivityStream limit={50} autoRefresh={true} />
                    </WidgetWrapper>
                );
            case 'quick-actions':
                return (
                    <WidgetWrapper
                        id={widgetId}
                        title="Quick Actions"
                        onSettings={() => setSettingsWidgetId(widgetId)}
                    >
                        <QuickActions />
                    </WidgetWrapper>
                );
            case 'alerts-center':
                return (
                    <WidgetWrapper
                        id={widgetId}
                        title="Alerts Center"
                        onRefresh={() => handleWidgetRefresh(widgetId)}
                        onSettings={() => setSettingsWidgetId(widgetId)}
                        refreshing={isRefreshing}
                    >
                        <AlertsCenter autoRefresh={true} refreshInterval={30000} />
                    </WidgetWrapper>
                );
            case 'daily-task-list':
                return (
                    <WidgetWrapper
                        id={widgetId}
                        title="Daily Task List"
                        onRefresh={() => handleWidgetRefresh(widgetId)}
                        onSettings={() => setSettingsWidgetId(widgetId)}
                        refreshing={isRefreshing}
                    >
                        <DailyTaskList autoRefresh={true} refreshInterval={60000} />
                    </WidgetWrapper>
                );
            default:
                return null;
        }
    };

    // Show loading state while checking session or loading data
    if (!session || loading) {
        return (
            <div className={styles.container}>
                <div className={styles.loading}>
                    {!session ? 'Checking authentication...' : 'Loading dashboard data...'}
                </div>
            </div>
        );
    }

    if (!data || data.error) {
        return (
            <div className={styles.container}>
                <div className={styles.header}>
                    <h1>Dashboard</h1>
                    <p>Welcome back, here's what's happening today.</p>
                </div>
                {nextActions.length > 0 && (
                    <NextActionIndicator actions={nextActions} role={session?.user?.role === 'SUPER_ADMIN' ? 'ADMIN' : 'STAFF'} />
                )}
                <div className={styles.loading} style={{ color: '#ef4444' }}>
                    {data?.error || 'Failed to load dashboard data. Please try again.'}
                </div>
            </div>
        );
    }

    return (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <div className={styles.container}>
                <div className={styles.header}>
                    <div>
                        <h1>
                            Dashboard Overview
                        </h1>
                        <p>
                            Welcome back, {session?.user?.name || 'Admin'}! Here's a comprehensive view of your platform's performance and key metrics.
                        </p>
                        {data && (
                            <div className={styles.headerStats}>
                                <div className={styles.headerStat}>
                                    <span className={styles.headerStatLabel}>Total Revenue</span>
                                    <span className={styles.headerStatValue}>
                                        ${data?.kpi?.revenue7Days?.toLocaleString() || '0'}
                                    </span>
                                </div>
                                <div className={styles.headerStat}>
                                    <span className={styles.headerStatLabel}>Active Cases</span>
                                    <span className={styles.headerStatValue}>
                                        {data?.kpi?.activeCases || 0}
                                    </span>
                                </div>
                                <div className={styles.headerStat}>
                                    <span className={styles.headerStatLabel}>New Patients</span>
                                    <span className={styles.headerStatValue}>
                                        {data?.kpi?.newCases || 0}
                                    </span>
                                </div>
                            </div>
                        )}
                    </div>
                    <div className={styles.headerActions}>
                        <button
                            onClick={handleRefresh}
                            disabled={refreshing}
                            className={styles.refreshButton}
                            title="Refresh Dashboard"
                        >
                            <RefreshCw className={`w-4 h-4 ${refreshing ? styles.spinning : ''}`} />
                            <span>Refresh</span>
                        </button>
                        <button
                            onClick={() => setShowWidgetSelector(true)}
                            className={styles.widgetButton}
                            title="Customize Widgets"
                        >
                            <Grid3x3 className="w-4 h-4" />
                            <span>Widgets</span>
                        </button>
                        <TimeRangeFilter
                            value={timeRange}
                            onChange={handleTimeRangeChange}
                            startDate={customStartDate}
                            endDate={customEndDate}
                        />
                    </div>
                </div>

                {/* Next Action Indicator */}
                {nextActions.length > 0 && (
                    <NextActionIndicator actions={nextActions} role={session?.user?.role === 'SUPER_ADMIN' ? 'ADMIN' : 'STAFF'} />
                )}

                <SortableContext items={widgetOrder} strategy={rectSortingStrategy}>
                    <div className={styles.widgetsGrid}>
                        {widgetOrder.map((widgetId) => (
                            <div key={widgetId} className={styles.widgetItem}>
                                {renderWidget(widgetId)}
                            </div>
                        ))}
                    </div>
                </SortableContext>

                <WidgetSelector
                    isOpen={showWidgetSelector}
                    onClose={() => setShowWidgetSelector(false)}
                    onUpdate={handleWidgetUpdate}
                />

                {settingsWidgetId && (
                    <WidgetSettings
                        widgetId={settingsWidgetId}
                        isOpen={!!settingsWidgetId}
                        onClose={() => setSettingsWidgetId(null)}
                        onSave={handleWidgetUpdate}
                    />
                )}

                {selectedKPI && (
                    <KPIDetailModal
                        isOpen={!!selectedKPI}
                        onClose={() => setSelectedKPI(null)}
                        kpiId={selectedKPI.id}
                        title={selectedKPI.title}
                        value={selectedKPI.value}
                        timeRange={timeRange}
                    />
                )}
            </div>
        </DndContext>
    );
}
