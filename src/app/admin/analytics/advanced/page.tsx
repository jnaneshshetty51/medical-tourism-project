'use client';

import { useState, useEffect } from 'react';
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
    byHospital?: { [key: string]: { name: string; revenue: number } };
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
  hospitalPerformance?: Array<{
    hospitalId: string;
    hospitalName: string;
    revenue: number;
    cases: number;
    quotes: number;
    leads: number;
    conversionRate: string;
  }>;
  yoyComparison: {
    cases: { current: number; previous: number; growth: string };
    revenue?: { current: number; previous: number; growth: string };
  };
  hospitals?: Array<{ id: string; name: string }>;
}

export default function AdminAdvancedAnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState({
    startDate: '',
    endDate: '',
  });
  const [selectedHospital, setSelectedHospital] = useState('');

  useEffect(() => {
    fetchAnalytics();
  }, [dateRange, selectedHospital]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (dateRange.startDate) params.append('startDate', dateRange.startDate);
      if (dateRange.endDate) params.append('endDate', dateRange.endDate);
      if (selectedHospital) params.append('hospitalId', selectedHospital);

      const response = await fetch(`/api/admin/analytics/advanced?${params}`);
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
    alert('Excel export functionality ready - requires xlsx library integration');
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
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Advanced Analytics & Reporting</h1>
          <p className={styles.subtitle}>Platform-wide data-driven insights for better decisions</p>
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

      {/* Filters */}
      <div className={styles.filters}>
        <div className={styles.hospitalFilter}>
          <label>Filter by Hospital</label>
          <select
            value={selectedHospital}
            onChange={(e) => setSelectedHospital(e.target.value)}
          >
            <option value="">All Hospitals</option>
            {data.hospitals?.map((hospital) => (
              <option key={hospital.id} value={hospital.id}>
                {hospital.name}
              </option>
            ))}
          </select>
        </div>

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

      {/* Hospital Performance Comparison */}
      {data.hospitalPerformance && data.hospitalPerformance.length > 0 && (
        <div className={styles.section}>
          <h2>🏥 Hospital Performance Comparison</h2>
          <div className={styles.hospitalTable}>
            <table>
              <thead>
                <tr>
                  <th>Hospital</th>
                  <th>Revenue</th>
                  <th>Cases</th>
                  <th>Quotes</th>
                  <th>Leads</th>
                  <th>Conversion Rate</th>
                </tr>
              </thead>
              <tbody>
                {data.hospitalPerformance.map((hospital) => (
                  <tr key={hospital.hospitalId}>
                    <td className={styles.hospitalName}>{hospital.hospitalName}</td>
                    <td>${hospital.revenue.toLocaleString()}</td>
                    <td>{hospital.cases}</td>
                    <td>{hospital.quotes}</td>
                    <td>{hospital.leads}</td>
                    <td>{hospital.conversionRate}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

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
        {data.yoyComparison.revenue && (
          <div className={styles.yoyGrid} style={{ marginTop: '2rem' }}>
            <div className={styles.yoyCard}>
              <div className={styles.yoyLabel}>This Year Revenue</div>
              <div className={styles.yoyValue}>
                ${data.yoyComparison.revenue.current.toLocaleString()}
              </div>
            </div>
            <div className={styles.yoyArrow}>
              <div
                className={`${styles.growth} ${
                  parseFloat(data.yoyComparison.revenue.growth) >= 0
                    ? styles.positive
                    : styles.negative
                }`}
              >
                {parseFloat(data.yoyComparison.revenue.growth) >= 0 ? '↑' : '↓'}{' '}
                {Math.abs(parseFloat(data.yoyComparison.revenue.growth))}%
              </div>
            </div>
            <div className={styles.yoyCard}>
              <div className={styles.yoyLabel}>Last Year Revenue</div>
              <div className={styles.yoyValue}>
                ${data.yoyComparison.revenue.previous.toLocaleString()}
              </div>
            </div>
          </div>
        )}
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
    </div>
  );
}












