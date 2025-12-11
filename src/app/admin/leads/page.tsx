'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Target } from 'lucide-react';
import styles from './leads.module.css';

interface Lead {
  id: string;
  name?: string;
  email: string;
  phone?: string;
  treatmentType?: string;
  status: string;
  temperature: string;
  score: number;
  budgetRange?: string;
  urgency?: string;
  quoteSent: boolean;
  quoteExpiresAt?: string;
  nextFollowUpAt?: string;
  lastContactedAt?: string;
  source?: string;
  competitorNotes?: string;
  lostReason?: string;
  assignedTo?: string;
  priority: string;
  createdAt: string;
  hospital?: {
    id: string;
    name: string;
    slug: string;
  };
  _count: {
    activities: number;
    followUpTasks: number;
  };
}

interface Stats {
  total: number;
  active: number;
  converted: number;
  lost: number;
  conversionRate: string;
  expiringSoon: number;
  overdueFollowUps: number;
}

interface Funnel {
  NEW: number;
  CONTACTED: number;
  QUALIFIED: number;
  QUOTED: number;
  NEGOTIATING: number;
  CONVERTED: number;
  LOST: number;
}

export default function AdminLeadsPage() {
  const router = useRouter();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [funnel, setFunnel] = useState<Funnel | null>(null);
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({
    status: '',
    temperature: '',
    hospitalId: '',
  });

  useEffect(() => {
    fetchHospitals();
    fetchLeads();
    fetchStats();
  }, [filter]);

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

  const fetchLeads = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filter.status) params.append('status', filter.status);
      if (filter.temperature) params.append('temperature', filter.temperature);
      if (filter.hospitalId) params.append('hospitalId', filter.hospitalId);

      const response = await fetch(`/api/admin/leads?${params}`);
      const data = await response.json();

      if (response.ok) {
        setLeads(data.leads || []);
      }
    } catch (error) {
      console.error('Error fetching leads:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const params = new URLSearchParams();
      if (filter.hospitalId) params.append('hospitalId', filter.hospitalId);

      const response = await fetch(`/api/admin/leads/stats?${params}`);
      const data = await response.json();

      if (response.ok) {
        setStats(data.stats);
        setFunnel(data.funnel);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const getTemperatureColor = (temp: string) => {
    switch (temp) {
      case 'HOT':
        return styles.hot;
      case 'WARM':
        return styles.warm;
      case 'COLD':
        return styles.cold;
      default:
        return '';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 70) return styles.scoreHigh;
    if (score >= 40) return styles.scoreMedium;
    return styles.scoreLow;
  };

  const isQuoteExpiring = (date?: string) => {
    if (!date) return false;
    const expiry = new Date(date);
    const now = new Date();
    const daysUntil = (expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
    return daysUntil > 0 && daysUntil <= 7;
  };

  const isFollowUpOverdue = (date?: string) => {
    if (!date) return false;
    return new Date(date) < new Date();
  };

  if (loading && !stats) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>Loading leads...</div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <div className={styles.headerTitle}>
            <div className={styles.iconWrapper}>
              <Target className={styles.headerIcon} />
            </div>
            <div>
              <h1 className={styles.title}>Lead Management</h1>
              <p className={styles.headerSubtitle}>Track and convert potential patients across all hospitals</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{stats.total}</div>
            <div className={styles.statLabel}>Total Leads</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{stats.active}</div>
            <div className={styles.statLabel}>Active Leads</div>
          </div>
          <div className={styles.statCard}>
            <div className={`${styles.statValue} ${styles.success}`}>
              {stats.converted}
            </div>
            <div className={styles.statLabel}>Converted</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{stats.conversionRate}%</div>
            <div className={styles.statLabel}>Conversion Rate</div>
          </div>
          <div className={styles.statCard}>
            <div className={`${styles.statValue} ${styles.warning}`}>
              {stats.expiringSoon}
            </div>
            <div className={styles.statLabel}>Quotes Expiring Soon</div>
          </div>
          <div className={styles.statCard}>
            <div className={`${styles.statValue} ${styles.danger}`}>
              {stats.overdueFollowUps}
            </div>
            <div className={styles.statLabel}>Overdue Follow-ups</div>
          </div>
        </div>
      )}

      {/* Conversion Funnel */}
      {funnel && (
        <div className={styles.funnelSection}>
          <h2>Conversion Funnel</h2>
          <div className={styles.funnel}>
            {Object.entries(funnel).map(([stage, count]) => {
              const total = stats?.total || 1;
              const percentage = ((count / total) * 100).toFixed(1);
              return (
                <div key={stage} className={styles.funnelStage}>
                  <div className={styles.stageName}>{stage}</div>
                  <div
                    className={styles.stageBar}
                    style={{ width: `${percentage}%` }}
                  >
                    <span className={styles.stageCount}>
                      {count} ({percentage}%)
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className={styles.filters}>
        <div className={styles.filterGroup}>
          <label>Hospital</label>
          <select
            value={filter.hospitalId}
            onChange={(e) => setFilter({ ...filter, hospitalId: e.target.value })}
          >
            <option value="">All Hospitals</option>
            {hospitals.map((hospital) => (
              <option key={hospital.id} value={hospital.id}>
                {hospital.name}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.filterGroup}>
          <label>Status</label>
          <select
            value={filter.status}
            onChange={(e) => setFilter({ ...filter, status: e.target.value })}
          >
            <option value="">All Status</option>
            <option value="NEW">New</option>
            <option value="CONTACTED">Contacted</option>
            <option value="QUALIFIED">Qualified</option>
            <option value="QUOTED">Quoted</option>
            <option value="NEGOTIATING">Negotiating</option>
            <option value="CONVERTED">Converted</option>
            <option value="LOST">Lost</option>
          </select>
        </div>

        <div className={styles.filterGroup}>
          <label>Temperature</label>
          <select
            value={filter.temperature}
            onChange={(e) =>
              setFilter({ ...filter, temperature: e.target.value })
            }
          >
            <option value="">All</option>
            <option value="HOT">🔥 Hot</option>
            <option value="WARM">🌡️ Warm</option>
            <option value="COLD">❄️ Cold</option>
          </select>
        </div>
      </div>

      {/* Leads Table */}
      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Score</th>
              <th>Hospital</th>
              <th>Name / Contact</th>
              <th>Treatment</th>
              <th>Status</th>
              <th>Temp</th>
              <th>Priority</th>
              <th>Budget</th>
              <th>Alerts</th>
              <th>Activities</th>
              <th>Last Contact</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {leads.map((lead) => (
              <tr key={lead.id}>
                <td>
                  <div className={`${styles.score} ${getScoreColor(lead.score)}`}>
                    {lead.score}
                  </div>
                </td>
                <td>
                  <div className={styles.hospitalName}>
                    {lead.hospital?.name || 'Unknown'}
                  </div>
                </td>
                <td>
                  <div className={styles.contactInfo}>
                    <div className={styles.name}>{lead.name || 'No name'}</div>
                    <div className={styles.email}>{lead.email}</div>
                    {lead.phone && (
                      <div className={styles.phone}>{lead.phone}</div>
                    )}
                  </div>
                </td>
                <td>{lead.treatmentType || '—'}</td>
                <td>
                  <span className={`${styles.statusBadge} ${styles[lead.status.toLowerCase()]}`}>
                    {lead.status}
                  </span>
                </td>
                <td>
                  <span className={`${styles.tempBadge} ${getTemperatureColor(lead.temperature)}`}>
                    {lead.temperature}
                  </span>
                </td>
                <td>
                  <span className={`${styles.priorityBadge} ${styles[lead.priority.toLowerCase()]}`}>
                    {lead.priority}
                  </span>
                </td>
                <td>{lead.budgetRange || '—'}</td>
                <td>
                  <div className={styles.alerts}>
                    {isQuoteExpiring(lead.quoteExpiresAt) && (
                      <span className={styles.alertBadge} title="Quote expiring soon">
                        ⏰
                      </span>
                    )}
                    {isFollowUpOverdue(lead.nextFollowUpAt) && (
                      <span className={styles.alertBadge} title="Follow-up overdue">
                        ⚠️
                      </span>
                    )}
                  </div>
                </td>
                <td>{lead._count.activities}</td>
                <td>
                  {lead.lastContactedAt
                    ? new Date(lead.lastContactedAt).toLocaleDateString()
                    : 'Never'}
                </td>
                <td>
                  <button
                    className={styles.actionButton}
                    onClick={() => router.push(`/admin/leads/${lead.id}`)}
                  >
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {leads.length === 0 && !loading && (
          <div className={styles.empty}>
            <p>No leads found</p>
          </div>
        )}
      </div>
    </div>
  );
}









