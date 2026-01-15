'use client';

import { useState, useEffect } from 'react';
import {
    Activity,
    AlertCircle,
    Clock,
    FileText,
    Plane,
    TrendingUp,
    CheckCircle,
    XCircle,
    AlertTriangle,
} from 'lucide-react';
import {
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from 'recharts';
import TimeRangeFilter, { TimeRange } from '@/components/dashboard/TimeRangeFilter';
import styles from './OperationalMetrics.module.css';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

export default function OperationalMetrics() {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [timeRange, setTimeRange] = useState<TimeRange>('30d');
    const [activeTab, setActiveTab] = useState<
        'pipeline' | 'bottleneck' | 'sla' | 'documents' | 'travel'
    >('pipeline');

    useEffect(() => {
        fetchMetrics();
    }, [timeRange]);

    const fetchMetrics = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            params.append('range', timeRange);

            const res = await fetch(`/api/admin/operations/metrics?${params.toString()}`);
            if (res.ok) {
                const json = await res.json();
                setData(json);
            }
        } catch (error) {
            console.error('Error fetching operational metrics:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className={styles.container}>
                <div className={styles.loading}>Loading operational metrics...</div>
            </div>
        );
    }

    if (!data) {
        return (
            <div className={styles.container}>
                <div className={styles.error}>Failed to load operational metrics</div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div>
                    <h2 className={styles.title}>Operational Metrics</h2>
                    <p className={styles.subtitle}>Track case pipeline, bottlenecks, and processing times</p>
                </div>
                <TimeRangeFilter value={timeRange} onChange={setTimeRange} />
            </div>

            {/* Summary Cards */}
            <div className={styles.summaryGrid}>
                <div className={styles.summaryCard}>
                    <Activity className="w-5 h-5" />
                    <div>
                        <div className={styles.summaryValue}>{data.casePipeline.total}</div>
                        <div className={styles.summaryLabel}>Total Cases</div>
                    </div>
                </div>
                <div className={styles.summaryCard}>
                    <AlertCircle className="w-5 h-5" />
                    <div>
                        <div className={styles.summaryValue}>
                            {data.slaCompliance.complianceRate.toFixed(1)}%
                        </div>
                        <div className={styles.summaryLabel}>SLA Compliance</div>
                    </div>
                </div>
                <div className={styles.summaryCard}>
                    <FileText className="w-5 h-5" />
                    <div>
                        <div className={styles.summaryValue}>
                            {Math.round(data.documentProcessing.averageProcessingTime)} days
                        </div>
                        <div className={styles.summaryLabel}>Avg Doc Processing</div>
                    </div>
                </div>
                <div className={styles.summaryCard}>
                    <Plane className="w-5 h-5" />
                    <div>
                        <div className={styles.summaryValue}>
                            {Math.round(data.travelRequestResolution.averageResolutionTime)} days
                        </div>
                        <div className={styles.summaryLabel}>Avg Travel Resolution</div>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className={styles.tabs}>
                <button
                    onClick={() => setActiveTab('pipeline')}
                    className={`${styles.tab} ${activeTab === 'pipeline' ? styles.active : ''}`}
                >
                    <Activity className="w-4 h-4" />
                    Case Pipeline
                </button>
                <button
                    onClick={() => setActiveTab('bottleneck')}
                    className={`${styles.tab} ${activeTab === 'bottleneck' ? styles.active : ''}`}
                >
                    <TrendingUp className="w-4 h-4" />
                    Bottleneck Analysis
                </button>
                <button
                    onClick={() => setActiveTab('sla')}
                    className={`${styles.tab} ${activeTab === 'sla' ? styles.active : ''}`}
                >
                    <CheckCircle className="w-4 h-4" />
                    SLA Compliance
                </button>
                <button
                    onClick={() => setActiveTab('documents')}
                    className={`${styles.tab} ${activeTab === 'documents' ? styles.active : ''}`}
                >
                    <FileText className="w-4 h-4" />
                    Documents
                </button>
                <button
                    onClick={() => setActiveTab('travel')}
                    className={`${styles.tab} ${activeTab === 'travel' ? styles.active : ''}`}
                >
                    <Plane className="w-4 h-4" />
                    Travel Requests
                </button>
            </div>

            {/* Tab Content */}
            <div className={styles.content}>
                {activeTab === 'pipeline' && (
                    <div className={styles.tabContent}>
                        <h3 className={styles.sectionTitle}>Case Pipeline by Stage</h3>
                        <div className={styles.chartCard}>
                            <ResponsiveContainer width="100%" height={400}>
                                <BarChart data={data.casePipeline.stages}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="stage" />
                                    <YAxis />
                                    <Tooltip />
                                    <Legend />
                                    <Bar dataKey="count" fill="#2563eb" name="Case Count" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                        <div className={styles.tableSection}>
                            <h4>Pipeline Breakdown</h4>
                            <div className={styles.tableContainer}>
                                <table className={styles.table}>
                                    <thead>
                                        <tr>
                                            <th>Stage</th>
                                            <th>Count</th>
                                            <th>Percentage</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {data.casePipeline.stages.map((stage: any) => (
                                            <tr key={stage.stage}>
                                                <td>{stage.stage}</td>
                                                <td>{stage.count}</td>
                                                <td>{stage.percentage.toFixed(1)}%</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'bottleneck' && (
                    <div className={styles.tabContent}>
                        <h3 className={styles.sectionTitle}>Bottleneck Analysis</h3>
                        {data.bottleneckAnalysis.worstBottleneck && (
                            <div className={styles.alertCard}>
                                <AlertTriangle className="w-5 h-5" />
                                <div>
                                    <strong>Worst Bottleneck:</strong> {data.bottleneckAnalysis.worstBottleneck.stage}
                                    <br />
                                    Average time: {Math.round(data.bottleneckAnalysis.worstBottleneck.averageDays)} days
                                </div>
                            </div>
                        )}
                        <div className={styles.chartCard}>
                            <h4>Average Time by Stage</h4>
                            <ResponsiveContainer width="100%" height={400}>
                                <BarChart data={data.bottleneckAnalysis.stages}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="stage" />
                                    <YAxis />
                                    <Tooltip />
                                    <Legend />
                                    <Bar dataKey="averageDays" fill="#ef4444" name="Average Days" />
                                    <Bar dataKey="maxDays" fill="#f59e0b" name="Max Days" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                        <div className={styles.tableSection}>
                            <h4>Stage Performance</h4>
                            <div className={styles.tableContainer}>
                                <table className={styles.table}>
                                    <thead>
                                        <tr>
                                            <th>Stage</th>
                                            <th>Avg Days</th>
                                            <th>Max Days</th>
                                            <th>Case Count</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {data.bottleneckAnalysis.stages.map((stage: any) => (
                                            <tr key={stage.stage}>
                                                <td>{stage.stage}</td>
                                                <td>{Math.round(stage.averageDays)}</td>
                                                <td>{stage.maxDays}</td>
                                                <td>{stage.caseCount}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'sla' && (
                    <div className={styles.tabContent}>
                        <h3 className={styles.sectionTitle}>SLA Compliance</h3>
                        <div className={styles.statsGrid}>
                            <div className={styles.statCard}>
                                <div className={styles.statValue}>{data.slaCompliance.total}</div>
                                <div className={styles.statLabel}>Total SLA Cases</div>
                            </div>
                            <div className={styles.statCard}>
                                <div className={styles.statValue}>{data.slaCompliance.compliant}</div>
                                <div className={styles.statLabel}>Compliant</div>
                            </div>
                            <div className={styles.statCard}>
                                <div className={styles.statValue}>{data.slaCompliance.violated}</div>
                                <div className={styles.statLabel}>Violated</div>
                            </div>
                            <div className={styles.statCard}>
                                <div className={styles.statValue}>
                                    {data.slaCompliance.complianceRate.toFixed(1)}%
                                </div>
                                <div className={styles.statLabel}>Compliance Rate</div>
                            </div>
                        </div>
                        <div className={styles.chartCard}>
                            <h4>SLA Compliance Breakdown</h4>
                            <ResponsiveContainer width="100%" height={300}>
                                <PieChart>
                                    <Pie
                                        data={[
                                            { name: 'Compliant', value: data.slaCompliance.compliant },
                                            { name: 'Violated', value: data.slaCompliance.violated },
                                        ]}
                                        dataKey="value"
                                        nameKey="name"
                                        cx="50%"
                                        cy="50%"
                                        outerRadius={100}
                                        label={({ name, percent }: any) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                    >
                                        <Cell fill="#10b981" />
                                        <Cell fill="#ef4444" />
                                    </Pie>
                                    <Tooltip />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                        {data.slaCompliance.violations.length > 0 && (
                            <div className={styles.tableSection}>
                                <h4>Recent SLA Violations</h4>
                                <div className={styles.tableContainer}>
                                    <table className={styles.table}>
                                        <thead>
                                            <tr>
                                                <th>Case ID</th>
                                                <th>Due Date</th>
                                                <th>Actual Response</th>
                                                <th>Violation Days</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {data.slaCompliance.violations.map((violation: any) => (
                                                <tr key={violation.caseId}>
                                                    <td>{violation.caseId.substring(0, 8)}...</td>
                                                    <td>{new Date(violation.dueDate).toLocaleDateString()}</td>
                                                    <td>{violation.actualResponseTime} days</td>
                                                    <td>
                                                        <span className={styles.badgeError}>
                                                            +{violation.violationDays} days
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'documents' && (
                    <div className={styles.tabContent}>
                        <h3 className={styles.sectionTitle}>Document Processing Metrics</h3>
                        <div className={styles.statsGrid}>
                            <div className={styles.statCard}>
                                <div className={styles.statValue}>{data.documentProcessing.totalDocuments}</div>
                                <div className={styles.statLabel}>Total Documents</div>
                            </div>
                            <div className={styles.statCard}>
                                <div className={styles.statValue}>
                                    {Math.round(data.documentProcessing.averageProcessingTime)} days
                                </div>
                                <div className={styles.statLabel}>Avg Processing Time</div>
                            </div>
                            <div className={styles.statCard}>
                                <div className={styles.statValue}>{data.documentProcessing.pendingDocuments}</div>
                                <div className={styles.statLabel}>Pending</div>
                            </div>
                            <div className={styles.statCard}>
                                <div className={styles.statValue}>{data.documentProcessing.processedDocuments}</div>
                                <div className={styles.statLabel}>Processed</div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'travel' && (
                    <div className={styles.tabContent}>
                        <h3 className={styles.sectionTitle}>Travel Request Resolution</h3>
                        <div className={styles.statsGrid}>
                            <div className={styles.statCard}>
                                <div className={styles.statValue}>{data.travelRequestResolution.total}</div>
                                <div className={styles.statLabel}>Total Requests</div>
                            </div>
                            <div className={styles.statCard}>
                                <div className={styles.statValue}>{data.travelRequestResolution.resolved}</div>
                                <div className={styles.statLabel}>Resolved</div>
                            </div>
                            <div className={styles.statCard}>
                                <div className={styles.statValue}>{data.travelRequestResolution.pending}</div>
                                <div className={styles.statLabel}>Pending</div>
                            </div>
                            <div className={styles.statCard}>
                                <div className={styles.statValue}>
                                    {Math.round(data.travelRequestResolution.averageResolutionTime)} days
                                </div>
                                <div className={styles.statLabel}>Avg Resolution Time</div>
                            </div>
                        </div>
                        {data.travelRequestResolution.pendingRequests.length > 0 && (
                            <div className={styles.tableSection}>
                                <h4>Pending Travel Requests</h4>
                                <div className={styles.tableContainer}>
                                    <table className={styles.table}>
                                        <thead>
                                            <tr>
                                                <th>Request Type</th>
                                                <th>Case ID</th>
                                                <th>Status</th>
                                                <th>Days Pending</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {data.travelRequestResolution.pendingRequests.map((req: any) => (
                                                <tr key={req.id}>
                                                    <td>{req.type}</td>
                                                    <td>{req.caseId.substring(0, 8)}...</td>
                                                    <td>
                                                        <span
                                                            className={`${styles.badge} ${req.status === 'OPEN'
                                                                ? styles.badgeWarning
                                                                : styles.badgeInfo
                                                                }`}
                                                        >
                                                            {req.status}
                                                        </span>
                                                    </td>
                                                    <td>{req.daysPending} days</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

