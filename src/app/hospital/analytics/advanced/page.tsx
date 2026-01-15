'use client';

import { useState, useEffect, useRef } from 'react';
import * as XLSX from 'xlsx';
import { useRealtimeAnalytics } from '@/hooks/useRealtimeAnalytics';
import styles from './advanced.module.css';

interface AnalyticsData {
  quoteWinLoss: {
    total: number;
    accepted: number;
    rejected: number;
    pending: number;
    winRate: string;
    averageQuoteValue: number;
  };
  avgTimeToQuote: string;
  avgResponseTime: string;
  revenue: {
    total: number;
    byTreatment: { [key: string]: number };
    forecasted: {
      nextMonth: number;
      nextQuarter: number;
      nextYear: number;
    };
  };
  treatmentCapacity: { [key: string]: number };
  seasonalTrends: {
    [key: string]: { cases: number; revenue: number; quotes: number };
  };
  topCountries: Array<{ country: string; count: number }>;
  profitableTreatments: Array<{
    treatment: string;
    revenue: number;
    count: number;
    avgValue: number;
  }>;
  leadMetrics: {
    total: number;
    converted: number;
    lost: number;
    conversionRate: string;
    avgScore: string;
  };
  surgeonUtilization: Array<{
    name: string;
    specialization: string;
    bookings: number;
    utilization: string;
  }>;
  yoyComparison: {
    cases: { current: number; previous: number; growth: string };
  };
}

export default function AdvancedAnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [realTimeEnabled, setRealTimeEnabled] = useState(true);
  const [dateRange, setDateRange] = useState({
    startDate: '',
    endDate: '',
  });
  const initialFetchDone = useRef(false);

  // Real-time analytics hook
  const { isConnected, lastUpdate } = useRealtimeAnalytics({
    enabled: realTimeEnabled && !!data, // Only enable after initial fetch
    startDate: dateRange.startDate || undefined,
    endDate: dateRange.endDate || undefined,
    onUpdate: (updatedData) => {
      // Update data when real-time updates arrive
      // Note: The SSE endpoint sends hospital analytics format, 
      // but this page uses detailed analytics format
      // For now, we'll trigger a refresh on update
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
    // Refetch when date range changes
    if (initialFetchDone.current) {
      fetchAnalytics();
    }
  }, [dateRange]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (dateRange.startDate) params.append('startDate', dateRange.startDate);
      if (dateRange.endDate) params.append('endDate', dateRange.endDate);

      const response = await fetch(`/api/hospital/analytics/detailed?${params}`);
      const result = await response.json();

      if (response.ok) {
        setData(result);
      }
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExportExcel = () => {
    if (!data) return;

    try {
      const workbook = XLSX.utils.book_new();

      // Sheet 1: Summary
      const summaryData = [
        ['Hospital Analytics Report'],
        ['Generated:', new Date().toLocaleString()],
        ['Date Range:', `${dateRange.startDate || 'All'} to ${dateRange.endDate || 'All'}`],
        [],
        ['QUOTE WIN/LOSS ANALYSIS'],
        ['Total Quotes', data.quoteWinLoss.total],
        ['Accepted', data.quoteWinLoss.accepted],
        ['Rejected', data.quoteWinLoss.rejected],
        ['Pending', data.quoteWinLoss.pending],
        ['Win Rate (%)', data.quoteWinLoss.winRate],
        ['Average Quote Value', data.quoteWinLoss.averageQuoteValue],
        [],
        ['RESPONSE TIME METRICS'],
        ['Avg Time to Quote (hrs)', data.avgTimeToQuote],
        ['Avg Response Time (hrs)', data.avgResponseTime],
        [],
        ['REVENUE'],
        ['Total Revenue', data.revenue.total],
        ['Forecasted - Next Month', data.revenue.forecasted.nextMonth],
        ['Forecasted - Next Quarter', data.revenue.forecasted.nextQuarter],
        ['Forecasted - Next Year', data.revenue.forecasted.nextYear],
        [],
        ['LEAD METRICS'],
        ['Total Leads', data.leadMetrics.total],
        ['Converted', data.leadMetrics.converted],
        ['Lost', data.leadMetrics.lost],
        ['Conversion Rate (%)', data.leadMetrics.conversionRate],
        ['Avg Lead Score', data.leadMetrics.avgScore],
        [],
        ['YEAR-OVER-YEAR COMPARISON'],
        ['Cases - Current Year', data.yoyComparison.cases.current],
        ['Cases - Previous Year', data.yoyComparison.cases.previous],
        ['Cases - Growth (%)', data.yoyComparison.cases.growth],
      ];

      const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
      XLSX.utils.book_append_sheet(workbook, summarySheet, 'Summary');

      // Sheet 2: Revenue by Treatment
      const treatmentData = [
        ['Treatment', 'Revenue'],
        ...Object.entries(data.revenue.byTreatment).map(([treatment, revenue]) => [
          treatment,
          revenue,
        ]),
      ];
      const treatmentSheet = XLSX.utils.aoa_to_sheet(treatmentData);
      XLSX.utils.book_append_sheet(workbook, treatmentSheet, 'Revenue by Treatment');

      // Sheet 3: Profitable Treatments
      const profitableData = [
        ['Rank', 'Treatment', 'Revenue', 'Cases', 'Avg Value'],
        ...data.profitableTreatments.map((t, index) => [
          index + 1,
          t.treatment,
          t.revenue,
          t.count,
          t.avgValue,
        ]),
      ];
      const profitableSheet = XLSX.utils.aoa_to_sheet(profitableData);
      XLSX.utils.book_append_sheet(workbook, profitableSheet, 'Profitable Treatments');

      // Sheet 4: Top Countries
      const countriesData = [
        ['Rank', 'Country', 'Patient Count'],
        ...data.topCountries.map((c, index) => [index + 1, c.country, c.count]),
      ];
      const countriesSheet = XLSX.utils.aoa_to_sheet(countriesData);
      XLSX.utils.book_append_sheet(workbook, countriesSheet, 'Top Countries');

      // Sheet 5: Seasonal Trends
      const seasonalData = [
        ['Month', 'Cases', 'Revenue', 'Quotes'],
        ...Object.entries(data.seasonalTrends).map(([month, metrics]) => [
          month,
          metrics.cases,
          metrics.revenue,
          metrics.quotes,
        ]),
      ];
      const seasonalSheet = XLSX.utils.aoa_to_sheet(seasonalData);
      XLSX.utils.book_append_sheet(workbook, seasonalSheet, 'Seasonal Trends');

      // Sheet 6: Surgeon Utilization
      if (data.surgeonUtilization && data.surgeonUtilization.length > 0) {
        const surgeonData = [
          ['Surgeon', 'Specialization', 'Bookings', 'Utilization (%)'],
          ...data.surgeonUtilization.map((s) => [
            s.name,
            s.specialization,
            s.bookings,
            s.utilization,
          ]),
        ];
        const surgeonSheet = XLSX.utils.aoa_to_sheet(surgeonData);
        XLSX.utils.book_append_sheet(workbook, surgeonSheet, 'Surgeon Utilization');
      }

      // Sheet 7: Treatment Capacity
      const capacityData = [
        ['Treatment', 'Capacity'],
        ...Object.entries(data.treatmentCapacity).map(([treatment, capacity]) => [
          treatment,
          capacity,
        ]),
      ];
      const capacitySheet = XLSX.utils.aoa_to_sheet(capacityData);
      XLSX.utils.book_append_sheet(workbook, capacitySheet, 'Treatment Capacity');

      // Generate filename
      const filename = `hospital-analytics-${dateRange.startDate || 'all'}-${dateRange.endDate || 'all'}-${new Date().toISOString().split('T')[0]}.xlsx`;

      // Write file
      XLSX.writeFile(workbook, filename);
    } catch (error) {
      console.error('Error exporting to Excel:', error);
      alert('Failed to export to Excel. Please try again.');
    }
  };

  const handleExportPDF = () => {
    if (!data) return;
    window.print();
  };

  const setPresetRange = (preset: string) => {
    const end = new Date();
    const start = new Date();

    switch (preset) {
      case 'today':
        start.setHours(0, 0, 0, 0);
        break;
      case 'week':
        start.setDate(end.getDate() - 7);
        break;
      case 'month':
        start.setMonth(end.getMonth() - 1);
        break;
      case 'quarter':
        start.setMonth(end.getMonth() - 3);
        break;
      case 'year':
        start.setFullYear(end.getFullYear() - 1);
        break;
      case 'ytd':
        start.setMonth(0, 1);
        break;
      default:
        return;
    }

    setDateRange({
      startDate: start.toISOString().split('T')[0],
      endDate: end.toISOString().split('T')[0],
    });
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>Loading analytics...</div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className={styles.container}>
        <div className={styles.error}>Failed to load analytics data</div>
      </div>
    );
  }

  return (
    <>
      {/* Real-time indicator */}
      {realTimeEnabled && isConnected && (
        <div style={{
          position: 'fixed',
          top: '80px',
          right: '20px',
          zIndex: 1000,
          background: '#10b981',
          color: 'white',
          padding: '8px 16px',
          borderRadius: '8px',
          fontSize: '14px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        }}>
          <span style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            background: 'white',
            animation: 'pulse 2s infinite',
          }} />
          Live Updates {lastUpdate && `(${new Date(lastUpdate).toLocaleTimeString()})`}
          <button
            onClick={() => setRealTimeEnabled(false)}
            style={{
              marginLeft: '8px',
              background: 'rgba(255,255,255,0.2)',
              border: 'none',
              color: 'white',
              padding: '4px 8px',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            Disable
          </button>
        </div>
      )}
      {!realTimeEnabled && (
        <div style={{
          position: 'fixed',
          top: '80px',
          right: '20px',
          zIndex: 1000,
          background: '#6b7280',
          color: 'white',
          padding: '8px 16px',
          borderRadius: '8px',
          fontSize: '14px',
        }}>
          <button
            onClick={() => setRealTimeEnabled(true)}
            style={{
              background: 'transparent',
              border: '1px solid white',
              color: 'white',
              padding: '4px 8px',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            Enable Live Updates
          </button>
        </div>
      )}
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Advanced Analytics & Reporting</h1>
          <p className={styles.subtitle}>Data-driven insights for better decisions</p>
        </div>
        <div className={styles.exportButtons}>
          <button className={styles.exportButton} onClick={handleExportExcel}>
            📊 Export Excel
          </button>
          <button className={styles.exportButton} onClick={handleExportPDF}>
            📄 Export PDF
          </button>
        </div>
      </div>

      {/* Date Range Filter */}
      <div className={styles.dateFilter}>
        <div className={styles.presetButtons}>
          <button onClick={() => setPresetRange('today')}>Today</button>
          <button onClick={() => setPresetRange('week')}>Last 7 Days</button>
          <button onClick={() => setPresetRange('month')}>Last 30 Days</button>
          <button onClick={() => setPresetRange('quarter')}>Last Quarter</button>
          <button onClick={() => setPresetRange('year')}>Last Year</button>
          <button onClick={() => setPresetRange('ytd')}>YTD</button>
        </div>
        <div className={styles.customRange}>
          <input
            type="date"
            value={dateRange.startDate}
            onChange={(e) =>
              setDateRange({ ...dateRange, startDate: e.target.value })
            }
          />
          <span>to</span>
          <input
            type="date"
            value={dateRange.endDate}
            onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
          />
        </div>
      </div>

      {/* Quote Win/Loss Analysis */}
      <div className={styles.section}>
        <h2>📊 Quote Win/Loss Analysis</h2>
        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{data.quoteWinLoss.total}</div>
            <div className={styles.statLabel}>Total Quotes</div>
          </div>
          <div className={styles.statCard}>
            <div className={`${styles.statValue} ${styles.success}`}>
              {data.quoteWinLoss.accepted}
            </div>
            <div className={styles.statLabel}>Accepted</div>
          </div>
          <div className={styles.statCard}>
            <div className={`${styles.statValue} ${styles.danger}`}>
              {data.quoteWinLoss.rejected}
            </div>
            <div className={styles.statLabel}>Rejected</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{data.quoteWinLoss.winRate}%</div>
            <div className={styles.statLabel}>Win Rate</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statValue}>
              ${data.quoteWinLoss.averageQuoteValue.toLocaleString()}
            </div>
            <div className={styles.statLabel}>Avg Quote Value</div>
          </div>
        </div>
      </div>

      {/* Response Time Metrics */}
      <div className={styles.section}>
        <h2>⚡ Response Time Metrics</h2>
        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{data.avgTimeToQuote}</div>
            <div className={styles.statLabel}>Avg Time to Quote (hrs)</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{data.avgResponseTime}</div>
            <div className={styles.statLabel}>Avg Response Time (hrs)</div>
          </div>
        </div>
      </div>

      {/* Revenue Forecasting */}
      <div className={styles.section}>
        <h2>💰 Revenue Forecasting</h2>
        <div className={styles.revenueSection}>
          <div className={styles.currentRevenue}>
            <div className={styles.bigNumber}>
              ${data.revenue.total.toLocaleString()}
            </div>
            <div className={styles.label}>Total Revenue</div>
          </div>
          <div className={styles.forecastGrid}>
            <div className={styles.forecastCard}>
              <div className={styles.forecastLabel}>Next Month</div>
              <div className={styles.forecastValue}>
                ${data.revenue.forecasted.nextMonth.toLocaleString()}
              </div>
            </div>
            <div className={styles.forecastCard}>
              <div className={styles.forecastLabel}>Next Quarter</div>
              <div className={styles.forecastValue}>
                ${data.revenue.forecasted.nextQuarter.toLocaleString()}
              </div>
            </div>
            <div className={styles.forecastCard}>
              <div className={styles.forecastLabel}>Next Year</div>
              <div className={styles.forecastValue}>
                ${data.revenue.forecasted.nextYear.toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Seasonal Trends */}
      <div className={styles.section}>
        <h2>📈 Seasonal Trends</h2>
        <div className={styles.chartContainer}>
          {Object.entries(data.seasonalTrends).map(([month, metrics]) => (
            <div key={month} className={styles.trendBar}>
              <div className={styles.monthLabel}>{month}</div>
              <div className={styles.barContainer}>
                <div
                  className={styles.bar}
                  style={{
                    width: `${(metrics.cases / 20) * 100}%`,
                    background: '#667eea',
                  }}
                >
                  {metrics.cases} cases
                </div>
              </div>
              <div className={styles.revenueLabel}>
                ${metrics.revenue.toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Top Referring Countries */}
      <div className={styles.section}>
        <h2>🌍 Top Referring Countries</h2>
        <div className={styles.countriesGrid}>
          {data.topCountries.map((item, index) => (
            <div key={item.country} className={styles.countryCard}>
              <div className={styles.rank}>#{index + 1}</div>
              <div className={styles.countryName}>{item.country}</div>
              <div className={styles.countryCount}>{item.count} patients</div>
            </div>
          ))}
        </div>
      </div>

      {/* Most Profitable Treatments */}
      <div className={styles.section}>
        <h2>💎 Most Profitable Treatments</h2>
        <div className={styles.treatmentsList}>
          {data.profitableTreatments.map((treatment, index) => (
            <div key={treatment.treatment} className={styles.treatmentCard}>
              <div className={styles.treatmentRank}>#{index + 1}</div>
              <div className={styles.treatmentInfo}>
                <div className={styles.treatmentName}>{treatment.treatment}</div>
                <div className={styles.treatmentStats}>
                  {treatment.count} cases • Avg: $
                  {treatment.avgValue.toLocaleString()}
                </div>
              </div>
              <div className={styles.treatmentRevenue}>
                ${treatment.revenue.toLocaleString()}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Lead Metrics */}
      <div className={styles.section}>
        <h2>🎯 Lead Conversion Metrics</h2>
        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{data.leadMetrics.total}</div>
            <div className={styles.statLabel}>Total Leads</div>
          </div>
          <div className={styles.statCard}>
            <div className={`${styles.statValue} ${styles.success}`}>
              {data.leadMetrics.converted}
            </div>
            <div className={styles.statLabel}>Converted</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statValue}>
              {data.leadMetrics.conversionRate}%
            </div>
            <div className={styles.statLabel}>Conversion Rate</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{data.leadMetrics.avgScore}</div>
            <div className={styles.statLabel}>Avg Lead Score</div>
          </div>
        </div>
      </div>

      {/* Surgeon Utilization */}
      <div className={styles.section}>
        <h2>👨‍⚕️ Surgeon Utilization</h2>
        <div className={styles.surgeonList}>
          {data.surgeonUtilization.map((surgeon) => (
            <div key={surgeon.name} className={styles.surgeonCard}>
              <div className={styles.surgeonName}>{surgeon.name}</div>
              <div className={styles.surgeonSpec}>{surgeon.specialization}</div>
              <div className={styles.surgeonMetrics}>
                <div className={styles.bookingCount}>{surgeon.bookings} bookings</div>
                <div
                  className={styles.utilizationBar}
                  style={{
                    width: `${Math.min(parseFloat(surgeon.utilization), 100)}%`,
                  }}
                >
                  {surgeon.utilization}%
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Year-over-Year Comparison */}
      <div className={styles.section}>
        <h2>📅 Year-over-Year Comparison</h2>
        <div className={styles.yoyGrid}>
          <div className={styles.yoyCard}>
            <div className={styles.yoyLabel}>This Year</div>
            <div className={styles.yoyValue}>{data.yoyComparison.cases.current}</div>
            <div className={styles.yoySubtext}>cases</div>
          </div>
          <div className={styles.yoyArrow}>
            <div
              className={`${styles.growth} ${
                parseFloat(data.yoyComparison.cases.growth) >= 0
                  ? styles.positive
                  : styles.negative
              }`}
            >
              {parseFloat(data.yoyComparison.cases.growth) >= 0 ? '↑' : '↓'}{' '}
              {Math.abs(parseFloat(data.yoyComparison.cases.growth))}%
            </div>
          </div>
          <div className={styles.yoyCard}>
            <div className={styles.yoyLabel}>Last Year</div>
            <div className={styles.yoyValue}>{data.yoyComparison.cases.previous}</div>
            <div className={styles.yoySubtext}>cases</div>
          </div>
        </div>
      </div>

      {/* Treatment Capacity Utilization */}
      <div className={styles.section}>
        <h2>🏥 Treatment Capacity Utilization</h2>
        <div className={styles.capacityChart}>
          {Object.entries(data.treatmentCapacity)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 8)
            .map(([treatment, count]) => (
              <div key={treatment} className={styles.capacityBar}>
                <div className={styles.capacityLabel}>{treatment}</div>
                <div className={styles.capacityBarContainer}>
                  <div
                    className={styles.capacityFill}
                    style={{ width: `${(count / 50) * 100}%` }}
                  >
                    {count}
                  </div>
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
    </>
  );
}

