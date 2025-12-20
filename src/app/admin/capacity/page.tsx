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
    treatmentType: string;
    monthlyCapacity: number;
    currentCases: number;
    utilizationPct: string;
    remainingCapacity: number;
    isNearCapacity: boolean;
    status: string;
    hospitalCount: number;
  }>;
  bottlenecks: Array<any>;
  forecast: {
    nextMonth: number;
    nextQuarter: number;
    capacityNeeded: number;
  };
  hospitals?: Array<{ id: string; name: string }>;
}

export default function AdminCapacityPlanningPage() {
  const router = useRouter();
  const [capacityData, setCapacityData] = useState<CapacityData | null>(null);
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedHospital, setSelectedHospital] = useState('');

  useEffect(() => {
    fetchHospitals();
    fetchCapacity();
  }, [selectedHospital]);

  const fetchHospitals = async () => {
    try {
      const response = await fetch('/api/admin/hospitals');
      const data = await response.json();
      if (response.ok) {
        setHospitals(data.hospitals || []);
      }
    } catch (error) {
      console.error('Error fetching hospitals:', error);
    }
  };

  const fetchCapacity = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (selectedHospital) params.append('hospitalId', selectedHospital);

      const response = await fetch(`/api/admin/capacity?${params}`);
      const data = await response.json();

      if (response.ok) {
        setCapacityData(data);
      }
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
      default:
        return styles.statusNormal;
    }
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>Loading capacity data...</div>
      </div>
    );
  }

  if (!capacityData) {
    return (
      <div className={styles.container}>
        <div className={styles.error}>Failed to load capacity data</div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Capacity Planning</h1>
          <p className={styles.subtitle}>Platform-wide capacity overview and resource optimization</p>
        </div>
        <div className={styles.hospitalFilter}>
          <label>Filter by Hospital</label>
          <select
            value={selectedHospital}
            onChange={(e) => setSelectedHospital(e.target.value)}
          >
            <option value="">All Hospitals</option>
            {hospitals.map((hospital) => (
              <option key={hospital.id} value={hospital.id}>
                {hospital.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Summary Cards */}
      <div className={styles.summaryGrid}>
        <div className={styles.summaryCard}>
          <div className={styles.summaryValue}>{capacityData.summary.totalCapacity}</div>
          <div className={styles.summaryLabel}>Total Capacity</div>
        </div>
        <div className={styles.summaryCard}>
          <div className={styles.summaryValue}>{capacityData.summary.currentCases}</div>
          <div className={styles.summaryLabel}>Current Cases</div>
        </div>
        <div className={styles.summaryCard}>
          <div className={`${styles.summaryValue} ${styles.utilization}`}>
            {capacityData.summary.utilizationPct}%
          </div>
          <div className={styles.summaryLabel}>Utilization</div>
        </div>
        <div className={styles.summaryCard}>
          <div className={styles.summaryValue}>{capacityData.summary.remainingCapacity}</div>
          <div className={styles.summaryLabel}>Remaining Capacity</div>
        </div>
      </div>

      {/* Capacity by Treatment */}
      <div className={styles.section}>
        <h2>Capacity by Treatment Type</h2>
        <div className={styles.capacityTable}>
          <table>
            <thead>
              <tr>
                <th>Treatment Type</th>
                <th>Monthly Capacity</th>
                <th>Current Cases</th>
                <th>Utilization</th>
                <th>Remaining</th>
                <th>Hospitals</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {capacityData.capacityByTreatment.map((treatment) => (
                <tr key={treatment.treatmentType}>
                  <td className={styles.treatmentName}>{treatment.treatmentType}</td>
                  <td>{treatment.monthlyCapacity}</td>
                  <td>{treatment.currentCases}</td>
                  <td>
                    <div className={styles.utilizationBar}>
                      <div
                        className={styles.utilizationFill}
                        style={{ width: `${Math.min(parseFloat(treatment.utilizationPct), 100)}%` }}
                      >
                        {treatment.utilizationPct}%
                      </div>
                    </div>
                  </td>
                  <td>{treatment.remainingCapacity}</td>
                  <td>{treatment.hospitalCount}</td>
                  <td>
                    <span className={`${styles.statusBadge} ${getStatusColor(treatment.status)}`}>
                      {treatment.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottlenecks */}
      {capacityData.bottlenecks.length > 0 && (
        <div className={styles.section}>
          <h2>⚠️ Capacity Bottlenecks</h2>
          <div className={styles.bottlenecksList}>
            {capacityData.bottlenecks.map((bottleneck, index) => (
              <div key={index} className={styles.bottleneckCard}>
                <div className={styles.bottleneckTitle}>{bottleneck.treatmentType}</div>
                <div className={styles.bottleneckDetails}>
                  Utilization: {bottleneck.utilizationPct}% • 
                  Status: {bottleneck.status}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Forecast */}
      <div className={styles.section}>
        <h2>📈 Capacity Forecast</h2>
        <div className={styles.forecastGrid}>
          <div className={styles.forecastCard}>
            <div className={styles.forecastLabel}>Next Month</div>
            <div className={styles.forecastValue}>{capacityData.forecast.nextMonth.toFixed(0)}</div>
            <div className={styles.forecastSubtext}>projected cases</div>
          </div>
          <div className={styles.forecastCard}>
            <div className={styles.forecastLabel}>Next Quarter</div>
            <div className={styles.forecastValue}>{capacityData.forecast.nextQuarter.toFixed(0)}</div>
            <div className={styles.forecastSubtext}>projected cases</div>
          </div>
          <div className={styles.forecastCard}>
            <div className={styles.forecastLabel}>Capacity Needed</div>
            <div className={styles.forecastValue}>{capacityData.forecast.capacityNeeded.toFixed(0)}</div>
            <div className={styles.forecastSubtext}>additional capacity</div>
          </div>
        </div>
      </div>
    </div>
  );
}












