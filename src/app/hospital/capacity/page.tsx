'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import styles from './capacity.module.css';

interface CapacityData {
  summary: {
    totalCapacity: number;
    currentCases: number;
    utilizationPct: string;
    remainingCapacity: number;
  };
  capacityByTreatment: Array<{
    id: string;
    treatmentType: string;
    monthlyCapacity: number;
    currentCases: number;
    utilizationPct: string;
    remainingCapacity: number;
    isNearCapacity: boolean;
    status: string;
    alertThreshold: number;
  }>;
  bottlenecks: Array<any>;
  forecast: {
    nextMonth: number;
    nextQuarter: number;
    capacityNeeded: number;
  };
}

interface WaitlistEntry {
  id: string;
  treatmentType: string;
  urgency: string;
  position: number;
  estimatedWait?: number;
  preferredDate?: string;
  patient: {
    name: string;
    email: string;
    country: string;
  };
}

interface Alert {
  id: string;
  alertType: string;
  severity: string;
  title: string;
  message: string;
  status: string;
  utilizationPct?: number;
  createdAt: string;
}

export default function CapacityPlanningPage() {
  const router = useRouter();
  const [capacityData, setCapacityData] = useState<CapacityData | null>(null);
  const [waitlist, setWaitlist] = useState<WaitlistEntry[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'waitlist' | 'alerts'>('overview');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);

      const [capacityRes, waitlistRes, alertsRes] = await Promise.all([
        fetch('/api/hospital/capacity'),
        fetch('/api/hospital/waitlist?status=WAITING'),
        fetch('/api/hospital/capacity/alerts?status=ACTIVE'),
      ]);

      const [capacityData, waitlistData, alertsData] = await Promise.all([
        capacityRes.json(),
        waitlistRes.json(),
        alertsRes.json(),
      ]);

      if (capacityRes.ok) setCapacityData(capacityData);
      if (waitlistRes.ok) setWaitlist(waitlistData.waitlist || []);
      if (alertsRes.ok) setAlerts(alertsData.alerts || []);
    } catch (error) {
      console.error('Error fetching capacity data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'FULL':
        return styles.statusFull;
      case 'HIGH':
        return styles.statusHigh;
      case 'MODERATE':
        return styles.statusModerate;
      case 'LOW':
        return styles.statusLow;
      default:
        return '';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'CRITICAL':
        return styles.critical;
      case 'HIGH':
        return styles.high;
      case 'MEDIUM':
        return styles.medium;
      case 'LOW':
        return styles.low;
      default:
        return '';
    }
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>Loading capacity data...</div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Treatment Capacity Planning</h1>
          <p className={styles.subtitle}>Optimize resource allocation and planning</p>
        </div>
        <button
          className={styles.configButton}
          onClick={() => router.push('/hospital/capacity/config')}
        >
          ⚙️ Configure Capacity
        </button>
      </div>

      {/* Tabs */}
      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${activeTab === 'overview' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          📊 Overview
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'waitlist' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('waitlist')}
        >
          ⏳ Waitlist ({waitlist.length})
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'alerts' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('alerts')}
        >
          🚨 Alerts ({alerts.filter((a) => a.status === 'ACTIVE').length})
        </button>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && capacityData && (
        <div className={styles.content}>
          {/* Summary Cards */}
          <div className={styles.summaryGrid}>
            <div className={styles.summaryCard}>
              <div className={styles.summaryValue}>
                {capacityData.summary.totalCapacity}
              </div>
              <div className={styles.summaryLabel}>Total Monthly Capacity</div>
            </div>
            <div className={styles.summaryCard}>
              <div className={styles.summaryValue}>
                {capacityData.summary.currentCases}
              </div>
              <div className={styles.summaryLabel}>Current Cases</div>
            </div>
            <div className={styles.summaryCard}>
              <div
                className={`${styles.summaryValue} ${
                  parseFloat(capacityData.summary.utilizationPct) >= 80
                    ? styles.warning
                    : styles.success
                }`}
              >
                {capacityData.summary.utilizationPct}%
              </div>
              <div className={styles.summaryLabel}>Utilization Rate</div>
            </div>
            <div className={styles.summaryCard}>
              <div className={styles.summaryValue}>
                {capacityData.summary.remainingCapacity}
              </div>
              <div className={styles.summaryLabel}>Remaining Capacity</div>
            </div>
          </div>

          {/* Bottleneck Alerts */}
          {capacityData.bottlenecks.length > 0 && (
            <div className={styles.bottleneckAlert}>
              <h3>⚠️ Capacity Bottlenecks Detected</h3>
              <div className={styles.bottleneckList}>
                {capacityData.bottlenecks.map((bottleneck) => (
                  <div key={bottleneck.id} className={styles.bottleneckItem}>
                    <strong>{bottleneck.treatmentType}</strong> is at{' '}
                    {bottleneck.utilizationPct}% capacity
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Capacity by Treatment */}
          <div className={styles.section}>
            <h2>Capacity by Treatment Type</h2>
            <div className={styles.capacityList}>
              {capacityData.capacityByTreatment.map((item) => (
                <div key={item.id} className={styles.capacityCard}>
                  <div className={styles.capacityHeader}>
                    <h3>{item.treatmentType}</h3>
                    <span className={`${styles.statusBadge} ${getStatusColor(item.status)}`}>
                      {item.status}
                    </span>
                  </div>

                  <div className={styles.capacityMetrics}>
                    <div className={styles.metricRow}>
                      <span>Current Cases:</span>
                      <strong>{item.currentCases}</strong>
                    </div>
                    <div className={styles.metricRow}>
                      <span>Monthly Limit:</span>
                      <strong>{item.monthlyCapacity}</strong>
                    </div>
                    <div className={styles.metricRow}>
                      <span>Remaining:</span>
                      <strong>{item.remainingCapacity}</strong>
                    </div>
                  </div>

                  <div className={styles.utilizationBar}>
                    <div
                      className={`${styles.utilizationFill} ${
                        parseFloat(item.utilizationPct) >= item.alertThreshold
                          ? styles.warning
                          : styles.normal
                      }`}
                      style={{ width: `${Math.min(parseFloat(item.utilizationPct), 100)}%` }}
                    >
                      {item.utilizationPct}%
                    </div>
                  </div>

                  {item.isNearCapacity && (
                    <div className={styles.capacityWarning}>
                      ⚠️ Approaching capacity threshold
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Capacity Forecasting */}
          <div className={styles.section}>
            <h2>📈 Capacity Forecasting</h2>
            <div className={styles.forecastGrid}>
              <div className={styles.forecastCard}>
                <div className={styles.forecastLabel}>Next Month Forecast</div>
                <div className={styles.forecastValue}>
                  {capacityData.forecast.nextMonth} cases
                </div>
                <div className={styles.forecastVsCapacity}>
                  vs {capacityData.summary.totalCapacity} capacity
                </div>
              </div>
              <div className={styles.forecastCard}>
                <div className={styles.forecastLabel}>Next Quarter Forecast</div>
                <div className={styles.forecastValue}>
                  {capacityData.forecast.nextQuarter} cases
                </div>
                <div className={styles.forecastVsCapacity}>
                  ~{Math.round(capacityData.forecast.nextQuarter / 3)} per month
                </div>
              </div>
              <div className={styles.forecastCard}>
                <div className={styles.forecastLabel}>Capacity Needed</div>
                <div className={styles.forecastValue}>
                  {capacityData.forecast.capacityNeeded}
                </div>
                <div className={styles.forecastVsCapacity}>
                  +{capacityData.forecast.capacityNeeded - capacityData.summary.totalCapacity}{' '}
                  additional
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Waitlist Tab */}
      {activeTab === 'waitlist' && (
        <div className={styles.content}>
          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2>Patient Waitlist</h2>
              <button
                className={styles.addButton}
                onClick={() => router.push('/hospital/waitlist/add')}
              >
                + Add to Waitlist
              </button>
            </div>

            {waitlist.length === 0 ? (
              <div className={styles.empty}>
                <p>No patients on waitlist</p>
              </div>
            ) : (
              <div className={styles.waitlistTable}>
                <table>
                  <thead>
                    <tr>
                      <th>Position</th>
                      <th>Patient</th>
                      <th>Treatment</th>
                      <th>Urgency</th>
                      <th>Preferred Date</th>
                      <th>Est. Wait</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {waitlist.map((entry) => (
                      <tr key={entry.id}>
                        <td>
                          <div className={styles.position}>#{entry.position}</div>
                        </td>
                        <td>
                          <div className={styles.patientInfo}>
                            <div>{entry.patient.name}</div>
                            <div className={styles.patientEmail}>
                              {entry.patient.email}
                            </div>
                          </div>
                        </td>
                        <td>{entry.treatmentType}</td>
                        <td>
                          <span
                            className={`${styles.urgencyBadge} ${
                              styles[entry.urgency.toLowerCase()]
                            }`}
                          >
                            {entry.urgency}
                          </span>
                        </td>
                        <td>
                          {entry.preferredDate
                            ? new Date(entry.preferredDate).toLocaleDateString()
                            : '—'}
                        </td>
                        <td>{entry.estimatedWait || '—'} days</td>
                        <td>
                          <button className={styles.actionButton}>Offer Slot</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Alerts Tab */}
      {activeTab === 'alerts' && (
        <div className={styles.content}>
          <div className={styles.section}>
            <h2>Capacity Alerts</h2>

            {alerts.length === 0 ? (
              <div className={styles.empty}>
                <p>No active alerts</p>
              </div>
            ) : (
              <div className={styles.alertsList}>
                {alerts.map((alert) => (
                  <div
                    key={alert.id}
                    className={`${styles.alertCard} ${getSeverityColor(
                      alert.severity
                    )}`}
                  >
                    <div className={styles.alertHeader}>
                      <div className={styles.alertTitle}>
                        {alert.severity === 'CRITICAL' && '🚨 '}
                        {alert.severity === 'HIGH' && '⚠️ '}
                        {alert.title}
                      </div>
                      <span className={styles.alertTime}>
                        {new Date(alert.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div className={styles.alertMessage}>{alert.message}</div>
                    {alert.utilizationPct && (
                      <div className={styles.alertMetric}>
                        Utilization: {alert.utilizationPct}%
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

