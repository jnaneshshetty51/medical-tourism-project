'use client';

import { useState, useEffect, useRef } from 'react';
import {
    DollarSign,
    TrendingUp,
    AlertCircle,
    CreditCard,
    PieChart,
    BarChart3,
    Calendar,
} from 'lucide-react';
import {
    PieChart as RechartsPieChart,
    Pie,
    Cell,
    BarChart,
    Bar,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from 'recharts';
import TimeRangeFilter, { TimeRange } from '@/components/dashboard/TimeRangeFilter';
import { useRealtimeAnalytics } from '@/hooks/useRealtimeAnalytics';
import styles from './FinancialAnalytics.module.css';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658'];

export default function FinancialAnalytics() {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [realTimeEnabled, setRealTimeEnabled] = useState(true);
    const [timeRange, setTimeRange] = useState<TimeRange>('30d');
    const [activeTab, setActiveTab] = useState<
        'revenue' | 'methods' | 'partial' | 'refunds' | 'outstanding' | 'forecast'
    >('revenue');
    const initialFetchDone = useRef(false);

    // Real-time analytics hook
    const { isConnected, lastUpdate } = useRealtimeAnalytics({
        enabled: realTimeEnabled && !!data, // Only enable after initial fetch
        timeRange,
        onUpdate: () => {
            // Trigger refresh on real-time update
            if (realTimeEnabled) {
                fetchAnalytics();
            }
        },
    });

    useEffect(() => {
        if (!initialFetchDone.current) {
            fetchAnalytics();
            initialFetchDone.current = true;
        }
    }, []);

    useEffect(() => {
        // Refetch when time range changes
        if (initialFetchDone.current) {
            fetchAnalytics();
        }
    }, [timeRange]);

    const fetchAnalytics = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            params.append('range', timeRange);

            const res = await fetch(`/api/admin/finance/analytics?${params.toString()}`);
            if (res.ok) {
                const json = await res.json();
                setData(json);
            }
        } catch (error) {
            console.error('Error fetching financial analytics:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className={styles.container}>
                <div className={styles.loading}>Loading financial analytics...</div>
            </div>
        );
    }

    if (!data) {
        return (
            <div className={styles.container}>
                <div className={styles.error}>Failed to load financial analytics</div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div>
                    <h2 className={styles.title}>Financial Analytics</h2>
                    <p className={styles.subtitle}>Comprehensive financial insights and forecasts</p>
                </div>
                <TimeRangeFilter value={timeRange} onChange={setTimeRange} />
            </div>

            {/* Summary Cards */}
            <div className={styles.summaryGrid}>
                <div className={styles.summaryCard}>
                    <DollarSign className="w-5 h-5" />
                    <div>
                        <div className={styles.summaryValue}>
                            $
                            {data.revenueBreakdown.byTreatment
                                .reduce((sum: number, item: any) => sum + item.revenue, 0)
                                .toLocaleString()}
                        </div>
                        <div className={styles.summaryLabel}>Total Revenue</div>
                    </div>
                </div>
                <div className={styles.summaryCard}>
                    <AlertCircle className="w-5 h-5" />
                    <div>
                        <div className={styles.summaryValue}>
                            ${data.outstandingPayments.totalAmount.toLocaleString()}
                        </div>
                        <div className={styles.summaryLabel}>Outstanding</div>
                    </div>
                </div>
                <div className={styles.summaryCard}>
                    <TrendingUp className="w-5 h-5" />
                    <div>
                        <div className={styles.summaryValue}>
                            ${data.refundAnalytics.totalRefundAmount.toLocaleString()}
                        </div>
                        <div className={styles.summaryLabel}>Total Refunds</div>
                    </div>
                </div>
                <div className={styles.summaryCard}>
                    <PieChart className="w-5 h-5" />
                    <div>
                        <div className={styles.summaryValue}>
                            {data.partialPayments.casesWithPartialPayments}
                        </div>
                        <div className={styles.summaryLabel}>Installment Cases</div>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className={styles.tabs}>
                <button
                    onClick={() => setActiveTab('revenue')}
                    className={`${styles.tab} ${activeTab === 'revenue' ? styles.active : ''}`}
                >
                    <BarChart3 className="w-4 h-4" />
                    Revenue Breakdown
                </button>
                <button
                    onClick={() => setActiveTab('methods')}
                    className={`${styles.tab} ${activeTab === 'methods' ? styles.active : ''}`}
                >
                    <CreditCard className="w-4 h-4" />
                    Payment Methods
                </button>
                <button
                    onClick={() => setActiveTab('partial')}
                    className={`${styles.tab} ${activeTab === 'partial' ? styles.active : ''}`}
                >
                    <PieChart className="w-4 h-4" />
                    Partial Payments
                </button>
                <button
                    onClick={() => setActiveTab('refunds')}
                    className={`${styles.tab} ${activeTab === 'refunds' ? styles.active : ''}`}
                >
                    <TrendingUp className="w-4 h-4" />
                    Refund Analytics
                </button>
                <button
                    onClick={() => setActiveTab('outstanding')}
                    className={`${styles.tab} ${activeTab === 'outstanding' ? styles.active : ''}`}
                >
                    <AlertCircle className="w-4 h-4" />
                    Outstanding
                </button>
                <button
                    onClick={() => setActiveTab('forecast')}
                    className={`${styles.tab} ${activeTab === 'forecast' ? styles.active : ''}`}
                >
                    <Calendar className="w-4 h-4" />
                    Forecast
                </button>
            </div>

            {/* Tab Content */}
            <div className={styles.content}>
                {activeTab === 'revenue' && (
                    <div className={styles.tabContent}>
                        <h3 className={styles.sectionTitle}>Revenue Breakdown</h3>
                        <div className={styles.chartsGrid}>
                            {/* By Treatment */}
                            <div className={styles.chartCard}>
                                <h4>By Treatment Type</h4>
                                <ResponsiveContainer width="100%" height={300}>
                                    <RechartsPieChart>
                                        <Pie
                                            data={data.revenueBreakdown.byTreatment}
                                            dataKey="revenue"
                                            nameKey="treatment"
                                            cx="50%"
                                            cy="50%"
                                            outerRadius={100}
                                            label={({ payload, percent }: any) =>
                                                `${payload.treatment} ${(percent * 100).toFixed(0)}%`
                                            }
                                        >
                                            {data.revenueBreakdown.byTreatment.map((_: any, index: number) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip formatter={(value: number) => `$${value.toLocaleString()}`} />
                                        <Legend />
                                    </RechartsPieChart>
                                </ResponsiveContainer>
                            </div>

                            {/* By Destination */}
                            <div className={styles.chartCard}>
                                <h4>By Destination</h4>
                                <ResponsiveContainer width="100%" height={300}>
                                    <BarChart data={data.revenueBreakdown.byDestination}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="destination" />
                                        <YAxis />
                                        <Tooltip formatter={(value: number) => `$${value.toLocaleString()}`} />
                                        <Legend />
                                        <Bar dataKey="revenue" fill="#2563eb" />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>

                            {/* By Hospital */}
                            {data.revenueBreakdown.byHospital.length > 0 && (
                                <div className={styles.chartCard}>
                                    <h4>By Hospital</h4>
                                    <ResponsiveContainer width="100%" height={300}>
                                        <BarChart data={data.revenueBreakdown.byHospital}>
                                            <CartesianGrid strokeDasharray="3 3" />
                                            <XAxis dataKey="hospitalName" />
                                            <YAxis />
                                            <Tooltip formatter={(value: number) => `$${value.toLocaleString()}`} />
                                            <Legend />
                                            <Bar dataKey="revenue" fill="#10b981" />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'methods' && (
                    <div className={styles.tabContent}>
                        <h3 className={styles.sectionTitle}>Payment Method Distribution</h3>
                        <div className={styles.chartCard}>
                            <ResponsiveContainer width="100%" height={400}>
                                <RechartsPieChart>
                                    <Pie
                                        data={data.paymentMethodDistribution}
                                        dataKey="amount"
                                        nameKey="method"
                                        cx="50%"
                                        cy="50%"
                                        outerRadius={120}
                                        label={({ payload, percent }: any) => `${payload.method}: ${(percent * 100).toFixed(1)}%`}
                                    >
                                        {data.paymentMethodDistribution.map((_: any, index: number) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip formatter={(value: number) => `$${value.toLocaleString()}`} />
                                    <Legend />
                                </RechartsPieChart>
                            </ResponsiveContainer>
                        </div>
                        <div className={styles.methodsTable}>
                            <table className={styles.table}>
                                <thead>
                                    <tr>
                                        <th>Payment Method</th>
                                        <th>Amount</th>
                                        <th>Percentage</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {data.paymentMethodDistribution.map((item: any) => (
                                        <tr key={item.method}>
                                            <td>{item.method}</td>
                                            <td>${item.amount.toLocaleString()}</td>
                                            <td>{item.percentage.toFixed(1)}%</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {activeTab === 'partial' && (
                    <div className={styles.tabContent}>
                        <h3 className={styles.sectionTitle}>Partial Payment & Installment Analytics</h3>
                        <div className={styles.statsGrid}>
                            <div className={styles.statCard}>
                                <div className={styles.statValue}>
                                    {data.partialPayments.casesWithPartialPayments}
                                </div>
                                <div className={styles.statLabel}>Cases with Partial Payments</div>
                            </div>
                            <div className={styles.statCard}>
                                <div className={styles.statValue}>
                                    {data.partialPayments.installmentData.totalInstallments}
                                </div>
                                <div className={styles.statLabel}>Total Installments</div>
                            </div>
                            <div className={styles.statCard}>
                                <div className={styles.statValue}>
                                    ${data.partialPayments.installmentData.totalAmount.toLocaleString()}
                                </div>
                                <div className={styles.statLabel}>Total Installment Amount</div>
                            </div>
                        </div>
                        {data.partialPayments.recentPartialPayments.length > 0 && (
                            <div className={styles.tableSection}>
                                <h4>Recent Partial Payment Cases</h4>
                                <div className={styles.tableContainer}>
                                    <table className={styles.table}>
                                        <thead>
                                            <tr>
                                                <th>Case ID</th>
                                                <th>Payment Count</th>
                                                <th>Total Paid</th>
                                                <th>First Payment</th>
                                                <th>Last Payment</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {data.partialPayments.recentPartialPayments.map((item: any) => (
                                                <tr key={item.caseId}>
                                                    <td>{item.caseId.substring(0, 8)}...</td>
                                                    <td>{item.paymentCount}</td>
                                                    <td>${item.totalPaid.toLocaleString()}</td>
                                                    <td>{new Date(item.firstPaymentDate).toLocaleDateString()}</td>
                                                    <td>{new Date(item.lastPaymentDate).toLocaleDateString()}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'refunds' && (
                    <div className={styles.tabContent}>
                        <h3 className={styles.sectionTitle}>Refund Analytics</h3>
                        <div className={styles.statsGrid}>
                            <div className={styles.statCard}>
                                <div className={styles.statValue}>{data.refundAnalytics.totalRefunds}</div>
                                <div className={styles.statLabel}>Total Refunds</div>
                            </div>
                            <div className={styles.statCard}>
                                <div className={styles.statValue}>
                                    ${data.refundAnalytics.totalRefundAmount.toLocaleString()}
                                </div>
                                <div className={styles.statLabel}>Total Refund Amount</div>
                            </div>
                        </div>

                        {/* Refund Trends */}
                        {data.refundAnalytics.trends.length > 0 && (
                            <div className={styles.chartCard}>
                                <h4>Refund Trends</h4>
                                <ResponsiveContainer width="100%" height={300}>
                                    <LineChart data={data.refundAnalytics.trends}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="date" />
                                        <YAxis />
                                        <Tooltip />
                                        <Legend />
                                        <Line type="monotone" dataKey="amount" stroke="#ef4444" name="Refund Amount" />
                                        <Line type="monotone" dataKey="count" stroke="#f59e0b" name="Refund Count" />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        )}

                        {/* By Reason */}
                        {data.refundAnalytics.byReason.length > 0 && (
                            <div className={styles.chartCard}>
                                <h4>Refunds by Reason</h4>
                                <ResponsiveContainer width="100%" height={300}>
                                    <BarChart data={data.refundAnalytics.byReason}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="reason" />
                                        <YAxis />
                                        <Tooltip formatter={(value: number) => `$${value.toLocaleString()}`} />
                                        <Legend />
                                        <Bar dataKey="amount" fill="#ef4444" name="Amount" />
                                        <Bar dataKey="count" fill="#f59e0b" name="Count" />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        )}

                        {/* Status Breakdown */}
                        <div className={styles.chartCard}>
                            <h4>Refund Status Breakdown</h4>
                            <ResponsiveContainer width="100%" height={300}>
                                <RechartsPieChart>
                                    <Pie
                                        data={Object.entries(data.refundAnalytics.statusBreakdown).map(
                                            ([status, count]) => ({ status, count })
                                        )}
                                        dataKey="count"
                                        nameKey="status"
                                        cx="50%"
                                        cy="50%"
                                        outerRadius={100}
                                        label={({ payload, percent }: any) => `${payload.status} ${(percent * 100).toFixed(0)}%`}
                                    >
                                        {Object.keys(data.refundAnalytics.statusBreakdown).map(
                                            (_: any, index: number) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            )
                                        )}
                                    </Pie>
                                    <Tooltip />
                                    <Legend />
                                </RechartsPieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                )}

                {activeTab === 'outstanding' && (
                    <div className={styles.tabContent}>
                        <h3 className={styles.sectionTitle}>Outstanding Payments - Aging Analysis</h3>
                        <div className={styles.statsGrid}>
                            <div className={styles.statCard}>
                                <div className={styles.statValue}>{data.outstandingPayments.total}</div>
                                <div className={styles.statLabel}>Total Outstanding</div>
                            </div>
                            <div className={styles.statCard}>
                                <div className={styles.statValue}>
                                    ${data.outstandingPayments.totalAmount.toLocaleString()}
                                </div>
                                <div className={styles.statLabel}>Total Amount</div>
                            </div>
                        </div>

                        {/* Aging Analysis Chart */}
                        <div className={styles.chartCard}>
                            <h4>Aging Analysis</h4>
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart
                                    data={Object.entries(data.outstandingPayments.agingAnalysis).map(
                                        ([bucket, data]: [string, any]) => ({
                                            bucket: `${bucket} days`,
                                            count: data.count,
                                            amount: data.amount,
                                        })
                                    )}
                                >
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="bucket" />
                                    <YAxis yAxisId="left" />
                                    <YAxis yAxisId="right" orientation="right" />
                                    <Tooltip />
                                    <Legend />
                                    <Bar yAxisId="left" dataKey="count" fill="#3b82f6" name="Count" />
                                    <Bar yAxisId="right" dataKey="amount" fill="#ef4444" name="Amount ($)" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>

                        {/* Outstanding Payments Table */}
                        {data.outstandingPayments.recentOutstanding.length > 0 && (
                            <div className={styles.tableSection}>
                                <h4>Recent Outstanding Payments</h4>
                                <div className={styles.tableContainer}>
                                    <table className={styles.table}>
                                        <thead>
                                            <tr>
                                                <th>Patient</th>
                                                <th>Treatment</th>
                                                <th>Amount</th>
                                                <th>Days Old</th>
                                                <th>Aging Bucket</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {data.outstandingPayments.recentOutstanding.map((item: any) => {
                                                let bucket = '0-30';
                                                if (item.daysOld > 90) bucket = '90+';
                                                else if (item.daysOld > 60) bucket = '61-90';
                                                else if (item.daysOld > 30) bucket = '31-60';

                                                return (
                                                    <tr key={item.id}>
                                                        <td>{item.patientName}</td>
                                                        <td>{item.treatmentType}</td>
                                                        <td>${item.amount.toLocaleString()}</td>
                                                        <td>{item.daysOld} days</td>
                                                        <td>
                                                            <span
                                                                className={`${styles.agingBadge} ${bucket === '90+'
                                                                    ? styles.critical
                                                                    : bucket === '61-90'
                                                                        ? styles.warning
                                                                        : styles.normal
                                                                    }`}
                                                            >
                                                                {bucket} days
                                                            </span>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'forecast' && (
                    <div className={styles.tabContent}>
                        <h3 className={styles.sectionTitle}>Revenue Forecasting</h3>
                        <div className={styles.statsGrid}>
                            <div className={styles.statCard}>
                                <div className={styles.statValue}>
                                    ${Math.round(data.revenueForecast.averageMonthlyRevenue).toLocaleString()}
                                </div>
                                <div className={styles.statLabel}>Average Monthly Revenue</div>
                            </div>
                            <div className={styles.statCard}>
                                <div className={styles.statValue}>
                                    $
                                    {Math.round(
                                        data.revenueForecast.forecast.reduce(
                                            (sum: number, f: any) => sum + f.projected,
                                            0
                                        ) / data.revenueForecast.forecast.length
                                    ).toLocaleString()}
                                </div>
                                <div className={styles.statLabel}>Projected Monthly Average</div>
                            </div>
                        </div>

                        {/* Historical + Forecast Chart */}
                        <div className={styles.chartCard}>
                            <h4>Historical Revenue & 6-Month Forecast</h4>
                            <ResponsiveContainer width="100%" height={400}>
                                <LineChart
                                    data={[
                                        ...data.revenueForecast.historical.map((h: any) => ({
                                            month: h.month,
                                            historical: h.revenue,
                                            projected: null,
                                        })),
                                        ...data.revenueForecast.forecast.map((f: any) => ({
                                            month: f.month,
                                            historical: null,
                                            projected: f.projected,
                                        })),
                                    ]}
                                >
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="month" />
                                    <YAxis />
                                    <Tooltip formatter={(value: number) => value ? `$${value.toLocaleString()}` : ''} />
                                    <Legend />
                                    <Line
                                        type="monotone"
                                        dataKey="historical"
                                        stroke="#2563eb"
                                        name="Historical Revenue"
                                        strokeWidth={2}
                                        dot={{ r: 4 }}
                                    />
                                    <Line
                                        type="monotone"
                                        dataKey="projected"
                                        stroke="#10b981"
                                        strokeDasharray="5 5"
                                        name="Projected Revenue"
                                        strokeWidth={2}
                                        dot={{ r: 4 }}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>

                        {/* Forecast Table */}
                        <div className={styles.tableSection}>
                            <h4>6-Month Revenue Forecast</h4>
                            <div className={styles.tableContainer}>
                                <table className={styles.table}>
                                    <thead>
                                        <tr>
                                            <th>Month</th>
                                            <th>Projected Revenue</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {data.revenueForecast.forecast.map((item: any) => (
                                            <tr key={item.month}>
                                                <td>{new Date(item.month + '-01').toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</td>
                                                <td>${Math.round(item.projected).toLocaleString()}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

