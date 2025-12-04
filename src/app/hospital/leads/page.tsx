'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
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

export default function LeadsPage() {
  const router = useRouter();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [funnel, setFunnel] = useState<Funnel | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({
    status: '',
    temperature: '',
    assignedTo: '',
  });

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [createForm, setCreateForm] = useState({
    name: '',
    email: '',
    phone: '',
    country: '',
    treatmentType: '',
    budgetRange: 'MEDIUM',
    urgency: 'EXPLORING',
    source: 'WEBSITE',
    notes: '',
    priority: 'MEDIUM',
  });

  useEffect(() => {
    fetchLeads();
    fetchStats();
  }, [filter]);

  const fetchLeads = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filter.status) params.append('status', filter.status);
      if (filter.temperature) params.append('temperature', filter.temperature);
      if (filter.assignedTo) params.append('assignedTo', filter.assignedTo);

      const response = await fetch(`/api/hospital/leads?${params}`);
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
      const response = await fetch('/api/hospital/leads/stats');
      const data = await response.json();

      if (response.ok) {
        setStats(data.stats);
        setFunnel(data.funnel);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/hospital/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(createForm),
      });

      if (response.ok) {
        alert('Lead created successfully!');
        setShowCreateForm(false);
        fetchLeads();
        fetchStats();
      }
    } catch (error) {
      console.error('Error creating lead:', error);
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
        <div>
          <h1 className={styles.title}>Lead Management</h1>
          <p className={styles.subtitle}>Track and convert potential patients</p>
        </div>
        <button
          className={styles.createButton}
          onClick={() => setShowCreateForm(!showCreateForm)}
        >
          {showCreateForm ? 'Cancel' : '+ Add Lead'}
        </button>
      </div>

      {/* Create Lead Form */}
      {showCreateForm && (
        <form onSubmit={handleCreateLead} className={styles.createForm}>
          <h2>Add New Lead</h2>
          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label>Name</label>
              <input
                type="text"
                value={createForm.name}
                onChange={(e) =>
                  setCreateForm({ ...createForm, name: e.target.value })
                }
              />
            </div>

            <div className={styles.formGroup}>
              <label>Email *</label>
              <input
                type="email"
                value={createForm.email}
                onChange={(e) =>
                  setCreateForm({ ...createForm, email: e.target.value })
                }
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label>Phone</label>
              <input
                type="tel"
                value={createForm.phone}
                onChange={(e) =>
                  setCreateForm({ ...createForm, phone: e.target.value })
                }
              />
            </div>

            <div className={styles.formGroup}>
              <label>Country</label>
              <input
                type="text"
                value={createForm.country}
                onChange={(e) =>
                  setCreateForm({ ...createForm, country: e.target.value })
                }
              />
            </div>

            <div className={styles.formGroup}>
              <label>Treatment Interest</label>
              <input
                type="text"
                value={createForm.treatmentType}
                onChange={(e) =>
                  setCreateForm({ ...createForm, treatmentType: e.target.value })
                }
              />
            </div>

            <div className={styles.formGroup}>
              <label>Budget Range</label>
              <select
                value={createForm.budgetRange}
                onChange={(e) =>
                  setCreateForm({ ...createForm, budgetRange: e.target.value })
                }
              >
                <option value="LOW">Low (&lt; $5,000)</option>
                <option value="MEDIUM">Medium ($5,000 - $15,000)</option>
                <option value="HIGH">High (&gt; $15,000)</option>
              </select>
            </div>

            <div className={styles.formGroup}>
              <label>Urgency</label>
              <select
                value={createForm.urgency}
                onChange={(e) =>
                  setCreateForm({ ...createForm, urgency: e.target.value })
                }
              >
                <option value="IMMEDIATE">Immediate</option>
                <option value="WITHIN_MONTH">Within 1 Month</option>
                <option value="WITHIN_3MONTHS">Within 3 Months</option>
                <option value="EXPLORING">Just Exploring</option>
              </select>
            </div>

            <div className={styles.formGroup}>
              <label>Source</label>
              <select
                value={createForm.source}
                onChange={(e) =>
                  setCreateForm({ ...createForm, source: e.target.value })
                }
              >
                <option value="WEBSITE">Website</option>
                <option value="FACEBOOK">Facebook</option>
                <option value="GOOGLE">Google</option>
                <option value="REFERRAL">Referral</option>
                <option value="PARTNER">Partner</option>
                <option value="DIRECT">Direct</option>
              </select>
            </div>

            <div className={styles.formGroup} style={{ gridColumn: '1 / -1' }}>
              <label>Notes</label>
              <textarea
                value={createForm.notes}
                onChange={(e) =>
                  setCreateForm({ ...createForm, notes: e.target.value })
                }
                rows={3}
              />
            </div>
          </div>

          <button type="submit" className={styles.submitButton}>
            Create Lead
          </button>
        </form>
      )}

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
              <th>Name / Contact</th>
              <th>Treatment</th>
              <th>Status</th>
              <th>Temp</th>
              <th>Priority</th>
              <th>Budget</th>
              <th>Urgency</th>
              <th>Alerts</th>
              <th>Activities</th>
              <th>Last Contact</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {leads.map((lead) => (
              <tr key={lead.id} onClick={() => router.push(`/hospital/leads/${lead.id}`)}>
                <td>
                  <div className={`${styles.score} ${getScoreColor(lead.score)}`}>
                    {lead.score}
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
                <td>{lead.urgency || '—'}</td>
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
                    onClick={(e) => {
                      e.stopPropagation();
                      router.push(`/hospital/leads/${lead.id}`);
                    }}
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
            <button
              className={styles.createButton}
              onClick={() => setShowCreateForm(true)}
            >
              Add Your First Lead
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

