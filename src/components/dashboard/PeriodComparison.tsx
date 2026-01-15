'use client';

import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Minus, ArrowUp, ArrowDown } from 'lucide-react';
import styles from './PeriodComparison.module.css';

interface ComparisonMetric {
    current: number;
    previous: number;
    change: number;
}

interface ComparisonData {
    comparisonType: string;
    timeRange: string;
    periods: {
        current: { start: string; end: string };
        previous: { start: string; end: string };
    };
    metrics: {
        newCases: ComparisonMetric;
        newPatients: ComparisonMetric;
        revenue: ComparisonMetric;
        payments: ComparisonMetric;
        quotes: ComparisonMetric;
        appointments: ComparisonMetric;
    };
}

interface PeriodComparisonProps {
    timeRange: string;
    comparisonType?: 'period' | 'yoy' | 'mom' | 'wow';
}

export default function PeriodComparison({
    timeRange,
    comparisonType = 'period',
}: PeriodComparisonProps) {
    const [data, setData] = useState<ComparisonData | null>(null);
    const [loading, setLoading] = useState(true);
    const [selectedComparison, setSelectedComparison] = useState(comparisonType);

    useEffect(() => {
        fetchComparisonData();
    }, [timeRange, selectedComparison]);

    const fetchComparisonData = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            params.append('range', timeRange);
            params.append('type', selectedComparison);

            const res = await fetch(`/api/admin/dashboard/comparison?${params.toString()}`);
            if (!res.ok) {
                throw new Error('Failed to fetch comparison data');
            }
            const json = await res.json();
            setData(json);
        } catch (error) {
            console.error('Error fetching comparison data:', error);
            setData(null);
        } finally {
            setLoading(false);
        }
    };

    const formatChange = (change: number) => {
        const absChange = Math.abs(change);
        const sign = change > 0 ? '+' : change < 0 ? '-' : '';
        return `${sign}${absChange.toFixed(1)}%`;
    };

    const getChangeColor = (change: number) => {
        if (change > 0) return 'text-green-600';
        if (change < 0) return 'text-red-600';
        return 'text-gray-600';
    };

    const getChangeIcon = (change: number) => {
        if (change > 0) return <TrendingUp className="w-4 h-4" />;
        if (change < 0) return <TrendingDown className="w-4 h-4" />;
        return <Minus className="w-4 h-4" />;
    };

    const formatPeriod = (start: string, end: string) => {
        const startDate = new Date(start);
        const endDate = new Date(end);
        const startStr = startDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        const endStr = endDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        return `${startStr} - ${endStr}`;
    };

    const getComparisonLabel = () => {
        switch (selectedComparison) {
            case 'yoy':
                return 'Year-over-Year';
            case 'mom':
                return 'Month-over-Month';
            case 'wow':
                return 'Week-over-Week';
            default:
                return 'Period Comparison';
        }
    };

    if (loading) {
        return (
            <div className={styles.container}>
                <div className={styles.loading}>Loading comparison data...</div>
            </div>
        );
    }

    if (!data) {
        return (
            <div className={styles.container}>
                <div className={styles.error}>Failed to load comparison data</div>
            </div>
        );
    }

    const metrics = [
        {
            label: 'New Cases',
            current: data.metrics.newCases.current,
            previous: data.metrics.newCases.previous,
            change: data.metrics.newCases.change,
            format: (val: number) => val.toString(),
        },
        {
            label: 'New Patients',
            current: data.metrics.newPatients.current,
            previous: data.metrics.newPatients.previous,
            change: data.metrics.newPatients.change,
            format: (val: number) => val.toString(),
        },
        {
            label: 'Revenue',
            current: data.metrics.revenue.current,
            previous: data.metrics.revenue.previous,
            change: data.metrics.revenue.change,
            format: (val: number) => `$${val.toLocaleString()}`,
        },
        {
            label: 'Payments',
            current: data.metrics.payments.current,
            previous: data.metrics.payments.previous,
            change: data.metrics.payments.change,
            format: (val: number) => val.toString(),
        },
        {
            label: 'Quotes',
            current: data.metrics.quotes.current,
            previous: data.metrics.quotes.previous,
            change: data.metrics.quotes.change,
            format: (val: number) => val.toString(),
        },
        {
            label: 'Appointments',
            current: data.metrics.appointments.current,
            previous: data.metrics.appointments.previous,
            change: data.metrics.appointments.change,
            format: (val: number) => val.toString(),
        },
    ];

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div>
                    <h3 className={styles.title}>{getComparisonLabel()}</h3>
                    <p className={styles.subtitle}>
                        Current: {formatPeriod(data.periods.current.start, data.periods.current.end)}
                    </p>
                </div>
                <div className={styles.comparisonTabs}>
                    <button
                        onClick={() => setSelectedComparison('period')}
                        className={`${styles.tab} ${selectedComparison === 'period' ? styles.active : ''}`}
                        title="Period Comparison"
                    >
                        Period
                    </button>
                    <button
                        onClick={() => setSelectedComparison('wow')}
                        className={`${styles.tab} ${selectedComparison === 'wow' ? styles.active : ''}`}
                        title="Week-over-Week"
                    >
                        WoW
                    </button>
                    <button
                        onClick={() => setSelectedComparison('mom')}
                        className={`${styles.tab} ${selectedComparison === 'mom' ? styles.active : ''}`}
                        title="Month-over-Month"
                    >
                        MoM
                    </button>
                    <button
                        onClick={() => setSelectedComparison('yoy')}
                        className={`${styles.tab} ${selectedComparison === 'yoy' ? styles.active : ''}`}
                        title="Year-over-Year"
                    >
                        YoY
                    </button>
                </div>
            </div>

            <div className={styles.metricsGrid}>
                {metrics.map((metric) => (
                    <div key={metric.label} className={styles.metricCard}>
                        <div className={styles.metricHeader}>
                            <span className={styles.metricLabel}>{metric.label}</span>
                            <div className={`${styles.changeIndicator} ${getChangeColor(metric.change)}`}>
                                {getChangeIcon(metric.change)}
                                <span>{formatChange(metric.change)}</span>
                            </div>
                        </div>
                        <div className={styles.metricValues}>
                            <div className={styles.currentValue}>
                                {metric.format(metric.current)}
                            </div>
                            <div className={styles.previousValue}>
                                Previous: {metric.format(metric.previous)}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

