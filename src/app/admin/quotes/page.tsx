'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import styles from './quotes.module.css';

interface Quote {
  id: string;
  procedureName: string;
  costMin: number;
  costMax: number;
  currency: string;
  status: string;
  tier?: string;
  packageName?: string;
  isRecommended: boolean;
  createdAt: string;
  case: {
    id: string;
    patient: {
      name: string;
      email: string;
    };
    treatmentType?: string;
  };
  hospital?: {
    id: string;
    name: string;
  };
}

export default function AdminQuotesDashboardPage() {
  const router = useRouter();
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: '',
    hospitalId: '',
    currency: '',
  });

  useEffect(() => {
    fetchHospitals();
    fetchQuotes();
    fetchStats();
  }, [filters]);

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

  const fetchQuotes = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.status) params.append('status', filters.status);
      if (filters.hospitalId) params.append('hospitalId', filters.hospitalId);
      if (filters.currency) params.append('currency', filters.currency);

      const response = await fetch(`/api/admin/quotes?${params}`);
      const data = await response.json();

      if (response.ok) {
        setQuotes(data.quotes || []);
      }
    } catch (error) {
      console.error('Error fetching quotes:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const params = new URLSearchParams();
      if (filters.hospitalId) params.append('hospitalId', filters.hospitalId);

      const response = await fetch(`/api/admin/quotes/stats?${params}`);
      const data = await response.json();

      if (response.ok) {
        setStats(data.stats);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACCEPTED':
        return styles.accepted;
      case 'REJECTED':
        return styles.rejected;
      default:
        return styles.pending;
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Quote Management Dashboard</h1>
          <p className={styles.subtitle}>Platform-wide quote tracking and analytics</p>
        </div>
      </div>

      {stats && (
        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{stats.total}</div>
            <div className={styles.statLabel}>Total Quotes</div>
          </div>
          <div className={styles.statCard}>
            <div className={`${styles.statValue} ${styles.success}`}>
              {stats.accepted}
            </div>
            <div className={styles.statLabel}>Accepted</div>
          </div>
          <div className={styles.statCard}>
            <div className={`${styles.statValue} ${styles.danger}`}>
              {stats.rejected}
            </div>
            <div className={styles.statLabel}>Rejected</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{stats.conversionRate}%</div>
            <div className={styles.statLabel}>Conversion Rate</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statValue}>
              ${stats.averageValue?.toLocaleString() || '0'}
            </div>
            <div className={styles.statLabel}>Avg Quote Value</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{stats.pending}</div>
            <div className={styles.statLabel}>Pending</div>
          </div>
        </div>
      )}

      <div className={styles.filters}>
        <div className={styles.filterGroup}>
          <label>Hospital</label>
          <select
            value={filters.hospitalId}
            onChange={(e) => setFilters({ ...filters, hospitalId: e.target.value })}
          >
            <option value="">All Hospitals</option>
            {hospitals.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.filterGroup}>
          <label>Status</label>
          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          >
            <option value="">All Status</option>
            <option value="PENDING">Pending</option>
            <option value="ACCEPTED">Accepted</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>

        <div className={styles.filterGroup}>
          <label>Currency</label>
          <select
            value={filters.currency}
            onChange={(e) => setFilters({ ...filters, currency: e.target.value })}
          >
            <option value="">All Currencies</option>
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
            <option value="GBP">GBP</option>
            <option value="INR">INR</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className={styles.loading}>Loading quotes...</div>
      ) : (
        <div className={styles.quotesTable}>
          <table>
            <thead>
              <tr>
                <th>Patient</th>
                <th>Procedure</th>
                <th>Hospital</th>
                <th>Amount</th>
                <th>Package</th>
                <th>Status</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {quotes.map((quote) => (
                <tr key={quote.id}>
                  <td>
                    <div className={styles.patientInfo}>
                      <div className={styles.patientName}>{quote.case.patient.name}</div>
                      <div className={styles.patientEmail}>{quote.case.patient.email}</div>
                    </div>
                  </td>
                  <td>
                    <div>{quote.procedureName}</div>
                    {quote.case.treatmentType && (
                      <div className={styles.treatmentTag}>{quote.case.treatmentType}</div>
                    )}
                  </td>
                  <td>{quote.hospital?.name || '—'}</td>
                  <td>
                    <div className={styles.amount}>
                      {quote.currency} {quote.costMin.toLocaleString()} - {quote.costMax.toLocaleString()}
                    </div>
                  </td>
                  <td>
                    {quote.packageName && (
                      <span className={styles.packageBadge}>{quote.packageName}</span>
                    )}
                    {quote.isRecommended && (
                      <span className={styles.recommendedBadge}>⭐ Recommended</span>
                    )}
                  </td>
                  <td>
                    <span className={`${styles.statusBadge} ${getStatusColor(quote.status)}`}>
                      {quote.status}
                    </span>
                  </td>
                  <td>{new Date(quote.createdAt).toLocaleDateString()}</td>
                  <td>
                    <button
                      className={styles.viewButton}
                      onClick={() => router.push(`/admin/cases/${quote.case.id}`)}
                    >
                      View Case
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && quotes.length === 0 && (
        <div className={styles.empty}>
          <p>No quotes found</p>
        </div>
      )}
    </div>
  );
}

