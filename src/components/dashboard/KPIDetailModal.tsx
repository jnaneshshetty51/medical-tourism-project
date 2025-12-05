'use client';

import { useState, useEffect } from 'react';
import { X, ExternalLink, ArrowRight, Download, Share2, Filter, BarChart3 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import styles from './KPIDetailModal.module.css';

interface KPIDetailModalProps {
    isOpen: boolean;
    onClose: () => void;
    kpiId: string;
    title: string;
    value: string | number;
    timeRange?: string;
}

interface DetailItem {
    id: string;
    label: string;
    value: string | number;
    link?: string;
    linkParams?: Record<string, string>;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

export default function KPIDetailModal({
    isOpen,
    onClose,
    kpiId,
    title,
    value,
    timeRange = '7d',
}: KPIDetailModalProps) {
    const router = useRouter();
    const [details, setDetails] = useState<DetailItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [breakdown, setBreakdown] = useState<any>(null);
    const [chartData, setChartData] = useState<any[]>([]);
    const [showFilters, setShowFilters] = useState(false);
    const [filters, setFilters] = useState<Record<string, any>>({});
    const [activeTab, setActiveTab] = useState<'details' | 'chart'>('details');

    useEffect(() => {
        if (isOpen) {
            fetchDetails();
        }
    }, [isOpen, kpiId, timeRange, filters]);

    const fetchDetails = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            params.append('kpi', kpiId);
            params.append('range', timeRange);
            
            // Add filters to params
            Object.entries(filters).forEach(([key, val]) => {
                if (val) {
                    params.append(key, String(val));
                }
            });

            const res = await fetch(`/api/admin/dashboard/kpi-details?${params.toString()}`);
            if (res.ok) {
                const data = await res.json();
                setDetails(data.details || []);
                setBreakdown(data.breakdown || null);
                
                // Prepare chart data
                if (data.breakdown) {
                    const chartDataArray = Object.entries(data.breakdown).map(([name, value]) => ({
                        name,
                        value: typeof value === 'string' ? parseFloat(value.replace(/[^0-9.]/g, '')) || 0 : value,
                    }));
                    setChartData(chartDataArray);
                }
            }
        } catch (error) {
            console.error('Error fetching KPI details:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleViewAll = (link: string, params?: Record<string, string>) => {
        if (params) {
            const queryString = new URLSearchParams(params).toString();
            router.push(`${link}?${queryString}`);
        } else {
            router.push(link);
        }
        onClose();
    };

    const handleExport = async (format: 'csv' | 'json') => {
        try {
            const params = new URLSearchParams();
            params.append('kpi', kpiId);
            params.append('range', timeRange);
            params.append('format', format);
            
            Object.entries(filters).forEach(([key, val]) => {
                if (val) {
                    params.append(key, String(val));
                }
            });

            const res = await fetch(`/api/admin/dashboard/kpi-details/export?${params.toString()}`);
            if (res.ok) {
                const blob = await res.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${kpiId}-${new Date().toISOString().split('T')[0]}.${format}`;
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
                document.body.removeChild(a);
            }
        } catch (error) {
            console.error('Error exporting data:', error);
            alert('Failed to export data. Please try again.');
        }
    };

    const handleShare = () => {
        const link = getViewAllLink();
        if (link) {
            const baseUrl = window.location.origin;
            const queryString = link.params ? new URLSearchParams(link.params).toString() : '';
            const shareUrl = `${baseUrl}${link.url}${queryString ? `?${queryString}` : ''}`;
            
            if (navigator.share) {
                navigator.share({
                    title: `${title} - Dashboard View`,
                    text: `View ${title} details`,
                    url: shareUrl,
                }).catch(() => {
                    copyToClipboard(shareUrl);
                });
            } else {
                copyToClipboard(shareUrl);
            }
        }
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text).then(() => {
            alert('Link copied to clipboard!');
        }).catch(() => {
            alert('Failed to copy link. Please copy manually: ' + text);
        });
    };

    const getBreakdownTitle = () => {
        switch (kpiId) {
            case 'kpi-new-cases':
                return 'New Cases Breakdown';
            case 'kpi-active-cases':
                return 'Active Cases by Status';
            case 'kpi-total-patients':
                return 'Patients Overview';
            case 'kpi-revenue':
                return 'Revenue Breakdown';
            case 'kpi-pending-payments':
                return 'Pending Payments';
            case 'kpi-failed-payments':
                return 'Failed Payments';
            case 'kpi-active-appointments':
                return 'Active Appointments';
            default:
                return 'Details';
        }
    };

    if (!isOpen) return null;

    return (
        <div className={styles.overlay} onClick={onClose}>
            <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                <div className={styles.header}>
                    <div>
                        <h2>{title}</h2>
                        <p className={styles.subtitle}>{getBreakdownTitle()}</p>
                    </div>
                    <div className={styles.headerActions}>
                        <button onClick={handleShare} className={styles.iconButton} title="Share">
                            <Share2 className="w-5 h-5" />
                        </button>
                        <button onClick={() => setShowFilters(!showFilters)} className={styles.iconButton} title="Filters">
                            <Filter className="w-5 h-5" />
                        </button>
                        <button onClick={onClose} className={styles.closeButton}>
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Filters */}
                {showFilters && (
                    <div className={styles.filters}>
                        <div className={styles.filterGroup}>
                            <label>Status</label>
                            <select
                                value={filters.status || ''}
                                onChange={(e) => setFilters({ ...filters, status: e.target.value || undefined })}
                            >
                                <option value="">All</option>
                                <option value="NEW">New</option>
                                <option value="IN_PROGRESS">In Progress</option>
                                <option value="CLOSED">Closed</option>
                            </select>
                        </div>
                        <div className={styles.filterGroup}>
                            <label>Sort By</label>
                            <select
                                value={filters.sortBy || 'date'}
                                onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}
                            >
                                <option value="date">Date</option>
                                <option value="amount">Amount</option>
                                <option value="name">Name</option>
                            </select>
                        </div>
                        <button onClick={() => setFilters({})} className={styles.clearFilters}>
                            Clear Filters
                        </button>
                    </div>
                )}

                <div className={styles.content}>
                    <div className={styles.summary}>
                        <div className={styles.summaryValue}>{value}</div>
                        <div className={styles.summaryLabel}>Total {title}</div>
                    </div>

                    {/* Tabs */}
                    <div className={styles.tabs}>
                        <button
                            onClick={() => setActiveTab('details')}
                            className={`${styles.tab} ${activeTab === 'details' ? styles.active : ''}`}
                        >
                            Details
                        </button>
                        {chartData.length > 0 && (
                            <button
                                onClick={() => setActiveTab('chart')}
                                className={`${styles.tab} ${activeTab === 'chart' ? styles.active : ''}`}
                            >
                                <BarChart3 className="w-4 h-4" />
                                Chart
                            </button>
                        )}
                    </div>

                    {loading ? (
                        <div className={styles.loading}>Loading details...</div>
                    ) : (
                        <>
                            {activeTab === 'details' && (
                                <>
                                    {breakdown && (
                                        <div className={styles.breakdown}>
                                            <h3>Breakdown</h3>
                                            <div className={styles.breakdownGrid}>
                                                {Object.entries(breakdown).map(([key, val]: [string, any]) => (
                                                    <div key={key} className={styles.breakdownItem}>
                                                        <span className={styles.breakdownLabel}>{key}</span>
                                                        <span className={styles.breakdownValue}>{val}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {details.length > 0 && (
                                        <div className={styles.details}>
                                            <h3>Recent Items</h3>
                                            <div className={styles.detailsList}>
                                                {details.slice(0, 10).map((item) => (
                                                    <div key={item.id} className={styles.detailItem}>
                                                        <div className={styles.detailInfo}>
                                                            <span className={styles.detailLabel}>{item.label}</span>
                                                            <span className={styles.detailValue}>{item.value}</span>
                                                        </div>
                                                        {item.link && (
                                                            <button
                                                                onClick={() =>
                                                                    handleViewAll(item.link!, item.linkParams)
                                                                }
                                                                className={styles.viewButton}
                                                            >
                                                                <ExternalLink className="w-4 h-4" />
                                                            </button>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </>
                            )}

                            {activeTab === 'chart' && chartData.length > 0 && (
                                <div className={styles.chartContainer}>
                                    <ResponsiveContainer width="100%" height={300}>
                                        {kpiId.includes('revenue') || kpiId.includes('payment') ? (
                                            <BarChart data={chartData}>
                                                <CartesianGrid strokeDasharray="3 3" />
                                                <XAxis dataKey="name" />
                                                <YAxis />
                                                <Tooltip />
                                                <Legend />
                                                <Bar dataKey="value" fill="#11766e" />
                                            </BarChart>
                                        ) : (
                                            <PieChart>
                                                <Pie
                                                    data={chartData}
                                                    cx="50%"
                                                    cy="50%"
                                                    labelLine={false}
                                                    label={({ name, percent }) => `${name} ${percent ? (percent * 100).toFixed(0) : 0}%`}
                                                    outerRadius={100}
                                                    fill="#8884d8"
                                                    dataKey="value"
                                                >
                                                    {chartData.map((entry, index) => (
                                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                                    ))}
                                                </Pie>
                                                <Tooltip />
                                                <Legend />
                                            </PieChart>
                                        )}
                                    </ResponsiveContainer>
                                </div>
                            )}
                        </>
                    )}
                </div>

                <div className={styles.footer}>
                    <div className={styles.footerActions}>
                        <button
                            onClick={() => handleExport('csv')}
                            className={styles.exportButton}
                        >
                            <Download className="w-4 h-4" />
                            Export CSV
                        </button>
                        <button
                            onClick={() => handleExport('json')}
                            className={styles.exportButton}
                        >
                            <Download className="w-4 h-4" />
                            Export JSON
                        </button>
                    </div>
                    <button
                        onClick={() => {
                            const link = getViewAllLink();
                            if (link) {
                                handleViewAll(link.url, link.params);
                            }
                        }}
                        className={styles.viewAllButton}
                    >
                        View All
                        <ArrowRight className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>
    );

    function getViewAllLink(): { url: string; params?: Record<string, string> } | null {
        const now = new Date();
        let startDate: string = '';
        let endDate: string = '';

        // Calculate date range
        switch (timeRange) {
            case 'today':
                startDate = new Date(now.setHours(0, 0, 0, 0)).toISOString();
                endDate = new Date(now.setHours(23, 59, 59, 999)).toISOString();
                break;
            case '7d':
                startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
                endDate = new Date().toISOString();
                break;
            case '30d':
                startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();
                endDate = new Date().toISOString();
                break;
        }

        // Add filters to params
        const params: Record<string, string> = {};
        if (filters.status) params.status = filters.status;
        if (startDate) params.createdFrom = startDate;
        if (endDate) params.createdTo = endDate;

        switch (kpiId) {
            case 'kpi-new-cases':
            case 'kpi-active-cases':
                return {
                    url: '/admin/cases',
                    params: Object.keys(params).length > 0 ? params : undefined,
                };
            case 'kpi-total-patients':
                return {
                    url: '/admin/patients',
                    params: Object.keys(params).length > 0 ? params : undefined,
                };
            case 'kpi-revenue':
            case 'kpi-pending-payments':
            case 'kpi-failed-payments':
                return {
                    url: '/admin/finance',
                    params: {
                        ...params,
                        filter: kpiId === 'kpi-pending-payments' ? 'pending' : kpiId === 'kpi-failed-payments' ? 'failed' : 'all',
                    },
                };
            case 'kpi-active-appointments':
                return {
                    url: '/admin/appointments',
                    params: { ...params, status: 'upcoming' },
                };
            default:
                return null;
        }
    }
}
