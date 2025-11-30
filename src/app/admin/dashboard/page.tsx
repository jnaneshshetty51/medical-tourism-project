'use client';

import { useState, useEffect } from 'react';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, rectSortingStrategy } from '@dnd-kit/sortable';
import { Grid3x3, Layout } from 'lucide-react';
import StatCard from '@/components/dashboard/StatCard';
import TimeRangeFilter, { TimeRange } from '@/components/dashboard/TimeRangeFilter';
import RevenueTrendChart from '@/components/dashboard/charts/RevenueTrendChart';
import CaseStatusFunnel from '@/components/dashboard/charts/CaseStatusFunnel';
import TreatmentDistributionChart from '@/components/dashboard/charts/TreatmentDistributionChart';
import PaymentStatusChart from '@/components/dashboard/charts/PaymentStatusChart';
import QuoteConversionFunnel from '@/components/dashboard/charts/QuoteConversionFunnel';
import MonthlyComparisonChart from '@/components/dashboard/charts/MonthlyComparisonChart';
import StaffWorkloadChart from '@/components/dashboard/charts/StaffWorkloadChart';
import HospitalPerformanceChart from '@/components/dashboard/charts/HospitalPerformanceChart';
import PatientAcquisitionChart from '@/components/dashboard/charts/PatientAcquisitionChart';
import DestinationDistributionChart from '@/components/dashboard/charts/DestinationDistributionChart';
import ActivityStream from '@/components/dashboard/ActivityStream';
import QuickActions from '@/components/dashboard/QuickActions';
import AlertsCenter from '@/components/dashboard/AlertsCenter';
import PeriodComparison from '@/components/dashboard/PeriodComparison';
import ExportMenu from '@/components/dashboard/ExportMenu';
import ScheduledReports from '@/components/dashboard/ScheduledReports';
import WidgetWrapper from '@/components/dashboard/WidgetWrapper';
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
    const [selectedKPI, setSelectedKPI] = useState<{ id: string; title: string; value: string | number } | null>(null);

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    useEffect(() => {
        const visible = getVisibleWidgets();
        setWidgetOrder(visible.map((w) => w.id));
        fetchDashboardData();
        fetchChartData();
    }, [timeRange, customStartDate, customEndDate]);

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
                throw new Error(`Failed to fetch dashboard data: ${res.status}`);
            }
            const json = await res.json();
            setData(json);
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
            setData(null);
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
            default:
                return null;
        }
    };

    if (loading) {
        return (
            <div className={styles.container}>
                <div className={styles.loading}>Loading dashboard data...</div>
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
                        <h1>Dashboard</h1>
                        <p>Welcome back, here's what's happening today.</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setShowWidgetSelector(true)}
                            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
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
