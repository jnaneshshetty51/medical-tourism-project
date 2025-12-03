'use client';

import { useState, useEffect } from 'react';
import {
    Users,
    TrendingUp,
    Clock,
    Repeat,
    DollarSign,
    UserPlus,
    Globe,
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
import styles from './PatientAnalytics.module.css';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658'];

export default function PatientAnalytics() {
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [timeRange, setTimeRange] = useState<TimeRange>('30d');
    const [activeTab, setActiveTab] = useState<
        'demographics' | 'journey' | 'repeat' | 'ltv' | 'referrals'
    >('demographics');

    useEffect(() => {
        fetchAnalytics();
    }, [timeRange]);

    const fetchAnalytics = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            params.append('range', timeRange);

            const res = await fetch(`/api/admin/patients/analytics?${params.toString()}`);
            if (res.ok) {
                const json = await res.json();
                setData(json);
            }
        } catch (error) {
            console.error('Error fetching patient analytics:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className={styles.container}>
                <div className={styles.loading}>Loading patient analytics...</div>
            </div>
        );
    }

    if (!data) {
        return (
            <div className={styles.container}>
                <div className={styles.error}>Failed to load patient analytics</div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div>
                    <h2 className={styles.title}>Patient Analytics</h2>
                    <p className={styles.subtitle}>Comprehensive patient insights and demographics</p>
                </div>
                <TimeRangeFilter value={timeRange} onChange={setTimeRange} />
            </div>

            {/* Summary Cards */}
            <div className={styles.summaryGrid}>
                <div className={styles.summaryCard}>
                    <Users className="w-5 h-5" />
                    <div>
                        <div className={styles.summaryValue}>{data.demographics.totalPatients}</div>
                        <div className={styles.summaryLabel}>Total Patients</div>
                    </div>
                </div>
                <div className={styles.summaryCard}>
                    <Repeat className="w-5 h-5" />
                    <div>
                        <div className={styles.summaryValue}>
                            {data.repeatPatients.repeatPatients}
                        </div>
                        <div className={styles.summaryLabel}>Repeat Patients</div>
                    </div>
                </div>
                <div className={styles.summaryCard}>
                    <DollarSign className="w-5 h-5" />
                    <div>
                        <div className={styles.summaryValue}>
                            ${Math.round(data.lifetimeValue.averageLTV).toLocaleString()}
                        </div>
                        <div className={styles.summaryLabel}>Avg Lifetime Value</div>
                    </div>
                </div>
                <div className={styles.summaryCard}>
                    <UserPlus className="w-5 h-5" />
                    <div>
                        <div className={styles.summaryValue}>{data.referrals.totalReferrals}</div>
                        <div className={styles.summaryLabel}>Total Referrals</div>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className={styles.tabs}>
                <button
                    onClick={() => setActiveTab('demographics')}
                    className={`${styles.tab} ${activeTab === 'demographics' ? styles.active : ''}`}
                >
                    <Users className="w-4 h-4" />
                    Demographics
                </button>
                <button
                    onClick={() => setActiveTab('journey')}
                    className={`${styles.tab} ${activeTab === 'journey' ? styles.active : ''}`}
                >
                    <Clock className="w-4 h-4" />
                    Patient Journey
                </button>
                <button
                    onClick={() => setActiveTab('repeat')}
                    className={`${styles.tab} ${activeTab === 'repeat' ? styles.active : ''}`}
                >
                    <Repeat className="w-4 h-4" />
                    Repeat Patients
                </button>
                <button
                    onClick={() => setActiveTab('ltv')}
                    className={`${styles.tab} ${activeTab === 'ltv' ? styles.active : ''}`}
                >
                    <DollarSign className="w-4 h-4" />
                    Lifetime Value
                </button>
                <button
                    onClick={() => setActiveTab('referrals')}
                    className={`${styles.tab} ${activeTab === 'referrals' ? styles.active : ''}`}
                >
                    <UserPlus className="w-4 h-4" />
                    Referrals
                </button>
            </div>

            {/* Tab Content */}
            <div className={styles.content}>
                {activeTab === 'demographics' && (
                    <div className={styles.tabContent}>
                        <h3 className={styles.sectionTitle}>Patient Demographics</h3>
                        <div className={styles.chartsGrid}>
                            {/* Age Distribution */}
                            <div className={styles.chartCard}>
                                <h4>Age Distribution</h4>
                                <ResponsiveContainer width="100%" height={300}>
                                    <RechartsPieChart>
                                        <Pie
                                            data={data.demographics.ageDistribution}
                                            dataKey="count"
                                            nameKey="age"
                                            cx="50%"
                                            cy="50%"
                                            outerRadius={100}
                                            label={({ payload, percent }: any) => `${payload.age}: ${(percent * 100).toFixed(0)}%`}
                                        >
                                            {data.demographics.ageDistribution.map((_: any, index: number) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip />
                                        <Legend />
                                    </RechartsPieChart>
                                </ResponsiveContainer>
                            </div>

                            {/* Gender Distribution */}
                            <div className={styles.chartCard}>
                                <h4>Gender Distribution</h4>
                                <ResponsiveContainer width="100%" height={300}>
                                    <RechartsPieChart>
                                        <Pie
                                            data={data.demographics.genderDistribution}
                                            dataKey="count"
                                            nameKey="gender"
                                            cx="50%"
                                            cy="50%"
                                            outerRadius={100}
                                            label={({ payload, percent }: any) => `${payload.gender}: ${(percent * 100).toFixed(0)}%`}
                                        >
                                            {data.demographics.genderDistribution.map((_: any, index: number) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip />
                                        <Legend />
                                    </RechartsPieChart>
                                </ResponsiveContainer>
                            </div>

                            {/* Top Countries */}
                            <div className={styles.chartCard}>
                                <h4>Top Countries</h4>
                                <ResponsiveContainer width="100%" height={300}>
                                    <BarChart data={data.demographics.countryDistribution.slice(0, 10)}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="country" angle={-45} textAnchor="end" height={100} />
                                        <YAxis />
                                        <Tooltip />
                                        <Legend />
                                        <Bar dataKey="count" fill="#2563eb" />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Demographics Table */}
                        <div className={styles.tableSection}>
                            <h4>Country Distribution</h4>
                            <div className={styles.tableContainer}>
                                <table className={styles.table}>
                                    <thead>
                                        <tr>
                                            <th>Country</th>
                                            <th>Count</th>
                                            <th>Percentage</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {data.demographics.countryDistribution.map((item: any) => (
                                            <tr key={item.country}>
                                                <td>{item.country}</td>
                                                <td>{item.count}</td>
                                                <td>{item.percentage.toFixed(1)}%</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'journey' && (
                    <div className={styles.tabContent}>
                        <h3 className={styles.sectionTitle}>Patient Journey Analytics</h3>
                        <div className={styles.statsGrid}>
                            <div className={styles.statCard}>
                                <div className={styles.statValue}>
                                    {Math.round(data.patientJourney.averageEnquiryToTreatment)} days
                                </div>
                                <div className={styles.statLabel}>Avg Enquiry to Treatment</div>
                            </div>
                            <div className={styles.statCard}>
                                <div className={styles.statValue}>
                                    {Math.round(data.patientJourney.averageEnquiryToQuote)} days
                                </div>
                                <div className={styles.statLabel}>Avg Enquiry to Quote</div>
                            </div>
                            <div className={styles.statCard}>
                                <div className={styles.statValue}>
                                    {Math.round(data.patientJourney.averageQuoteToPayment)} days
                                </div>
                                <div className={styles.statLabel}>Avg Quote to Payment</div>
                            </div>
                            <div className={styles.statCard}>
                                <div className={styles.statValue}>
                                    {Math.round(data.patientJourney.averagePaymentToTreatment)} days
                                </div>
                                <div className={styles.statLabel}>Avg Payment to Treatment</div>
                            </div>
                        </div>

                        {/* Journey Stages Chart */}
                        <div className={styles.chartCard}>
                            <h4>Journey Stage Averages</h4>
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart
                                    data={[
                                        {
                                            stage: 'Enquiry → Quote',
                                            days: Math.round(data.patientJourney.journeyStages.enquiryToQuote.average),
                                            count: data.patientJourney.journeyStages.enquiryToQuote.count,
                                        },
                                        {
                                            stage: 'Quote → Payment',
                                            days: Math.round(data.patientJourney.journeyStages.quoteToPayment.average),
                                            count: data.patientJourney.journeyStages.quoteToPayment.count,
                                        },
                                        {
                                            stage: 'Payment → Treatment',
                                            days: Math.round(data.patientJourney.journeyStages.paymentToTreatment.average),
                                            count: data.patientJourney.journeyStages.paymentToTreatment.count,
                                        },
                                        {
                                            stage: 'Enquiry → Treatment',
                                            days: Math.round(data.patientJourney.journeyStages.enquiryToTreatment.average),
                                            count: data.patientJourney.journeyStages.enquiryToTreatment.count,
                                        },
                                    ]}
                                >
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="stage" />
                                    <YAxis />
                                    <Tooltip />
                                    <Legend />
                                    <Bar dataKey="days" fill="#2563eb" name="Average Days" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                )}

                {activeTab === 'repeat' && (
                    <div className={styles.tabContent}>
                        <h3 className={styles.sectionTitle}>Repeat Patient Statistics</h3>
                        <div className={styles.statsGrid}>
                            <div className={styles.statCard}>
                                <div className={styles.statValue}>{data.repeatPatients.totalPatients}</div>
                                <div className={styles.statLabel}>Total Patients</div>
                            </div>
                            <div className={styles.statCard}>
                                <div className={styles.statValue}>{data.repeatPatients.newPatients}</div>
                                <div className={styles.statLabel}>New Patients</div>
                            </div>
                            <div className={styles.statCard}>
                                <div className={styles.statValue}>{data.repeatPatients.repeatPatients}</div>
                                <div className={styles.statLabel}>Repeat Patients</div>
                            </div>
                            <div className={styles.statCard}>
                                <div className={styles.statValue}>
                                    {data.repeatPatients.repeatRate.toFixed(1)}%
                                </div>
                                <div className={styles.statLabel}>Repeat Rate</div>
                            </div>
                            <div className={styles.statCard}>
                                <div className={styles.statValue}>
                                    {data.repeatPatients.averageCasesPerPatient.toFixed(1)}
                                </div>
                                <div className={styles.statLabel}>Avg Cases per Patient</div>
                            </div>
                            <div className={styles.statCard}>
                                <div className={styles.statValue}>{data.repeatPatients.maxCasesPerPatient}</div>
                                <div className={styles.statLabel}>Max Cases (Single Patient)</div>
                            </div>
                        </div>

                        {/* Distribution Chart */}
                        <div className={styles.chartCard}>
                            <h4>Patient Distribution</h4>
                            <ResponsiveContainer width="100%" height={300}>
                                <RechartsPieChart>
                                    <Pie
                                        data={[
                                            {
                                                name: 'Single Case',
                                                value: data.repeatPatients.distribution.singleCase,
                                            },
                                            {
                                                name: 'Multiple Cases',
                                                value: data.repeatPatients.distribution.multiCase,
                                            },
                                        ]}
                                        dataKey="value"
                                        nameKey="name"
                                        cx="50%"
                                        cy="50%"
                                        outerRadius={100}
                                        label={({ name, percent }: any) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                    >
                                        <Cell fill="#0088FE" />
                                        <Cell fill="#00C49F" />
                                    </Pie>
                                    <Tooltip />
                                    <Legend />
                                </RechartsPieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                )}

                {activeTab === 'ltv' && (
                    <div className={styles.tabContent}>
                        <h3 className={styles.sectionTitle}>Patient Lifetime Value</h3>
                        <div className={styles.statsGrid}>
                            <div className={styles.statCard}>
                                <div className={styles.statValue}>
                                    ${Math.round(data.lifetimeValue.averageLTV).toLocaleString()}
                                </div>
                                <div className={styles.statLabel}>Average LTV</div>
                            </div>
                            <div className={styles.statCard}>
                                <div className={styles.statValue}>
                                    ${Math.round(data.lifetimeValue.medianLTV).toLocaleString()}
                                </div>
                                <div className={styles.statLabel}>Median LTV</div>
                            </div>
                        </div>

                        {/* LTV Distribution */}
                        <div className={styles.chartCard}>
                            <h4>LTV Distribution</h4>
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart
                                    data={Object.entries(data.lifetimeValue.distribution).map(([bucket, count]) => ({
                                        bucket,
                                        count,
                                    }))}
                                >
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="bucket" />
                                    <YAxis />
                                    <Tooltip />
                                    <Legend />
                                    <Bar dataKey="count" fill="#2563eb" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>

                        {/* Top Patients by LTV */}
                        {data.lifetimeValue.topPatients.length > 0 && (
                            <div className={styles.tableSection}>
                                <h4>Top Patients by Lifetime Value</h4>
                                <div className={styles.tableContainer}>
                                    <table className={styles.table}>
                                        <thead>
                                            <tr>
                                                <th>Patient Name</th>
                                                <th>Email</th>
                                                <th>Total Revenue</th>
                                                <th>Case Count</th>
                                                <th>Avg Case Value</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {data.lifetimeValue.topPatients.map((patient: any) => (
                                                <tr key={patient.patientId}>
                                                    <td>{patient.patientName}</td>
                                                    <td>{patient.patientEmail}</td>
                                                    <td>${patient.totalRevenue.toLocaleString()}</td>
                                                    <td>{patient.caseCount}</td>
                                                    <td>${Math.round(patient.averageCaseValue).toLocaleString()}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'referrals' && (
                    <div className={styles.tabContent}>
                        <h3 className={styles.sectionTitle}>Referral Tracking</h3>
                        <div className={styles.statsGrid}>
                            <div className={styles.statCard}>
                                <div className={styles.statValue}>{data.referrals.totalReferrals}</div>
                                <div className={styles.statLabel}>Total Referrals</div>
                            </div>
                            <div className={styles.statCard}>
                                <div className={styles.statValue}>{data.referrals.successfulReferrals}</div>
                                <div className={styles.statLabel}>Successful Referrals</div>
                            </div>
                            <div className={styles.statCard}>
                                <div className={styles.statValue}>
                                    {data.referrals.referralConversionRate.toFixed(1)}%
                                </div>
                                <div className={styles.statLabel}>Conversion Rate</div>
                            </div>
                            <div className={styles.statCard}>
                                <div className={styles.statValue}>
                                    ${Math.round(data.referrals.totalRevenueFromReferrals).toLocaleString()}
                                </div>
                                <div className={styles.statLabel}>Revenue from Referrals</div>
                            </div>
                        </div>

                        {/* Top Referrers */}
                        {data.referrals.topReferrers.length > 0 && (
                            <div className={styles.tableSection}>
                                <h4>Top Referrers</h4>
                                <div className={styles.tableContainer}>
                                    <table className={styles.table}>
                                        <thead>
                                            <tr>
                                                <th>Referrer Name</th>
                                                <th>Email</th>
                                                <th>Referrals</th>
                                                <th>Revenue Generated</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {data.referrals.topReferrers.map((referrer: any, index: number) => (
                                                <tr key={index}>
                                                    <td>{referrer.name}</td>
                                                    <td>{referrer.email}</td>
                                                    <td>{referrer.count}</td>
                                                    <td>${Math.round(referrer.revenue).toLocaleString()}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {/* Recent Referrals */}
                        {data.referrals.recentReferrals.length > 0 && (
                            <div className={styles.tableSection}>
                                <h4>Recent Referrals</h4>
                                <div className={styles.tableContainer}>
                                    <table className={styles.table}>
                                        <thead>
                                            <tr>
                                                <th>Referrer</th>
                                                <th>Referred Patient</th>
                                                <th>Email</th>
                                                <th>Date</th>
                                                <th>Status</th>
                                                <th>Revenue</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {data.referrals.recentReferrals.map((referral: any) => (
                                                <tr key={referral.id}>
                                                    <td>{referral.referrerName}</td>
                                                    <td>{referral.referredName}</td>
                                                    <td>{referral.referredEmail}</td>
                                                    <td>{new Date(referral.createdAt).toLocaleDateString()}</td>
                                                    <td>
                                                        <span
                                                            className={`${styles.statusBadge} ${referral.hasConverted ? styles.success : styles.pending
                                                                }`}
                                                        >
                                                            {referral.hasConverted ? 'Converted' : 'Pending'}
                                                        </span>
                                                    </td>
                                                    <td>${Math.round(referral.revenue).toLocaleString()}</td>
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

