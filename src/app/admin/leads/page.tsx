'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Target, LayoutList, Kanban as KanbanIcon, Plus } from 'lucide-react';
import KanbanBoard from '@/components/admin/leads/KanbanBoard';
import AddLeadModal from '@/components/admin/leads/AddLeadModal';
import { DragEndEvent } from '@dnd-kit/core';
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
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [filter, setFilter] = useState({
    status: '',
    temperature: '',
    hospitalId: '',
  });

  const statusFilters = [
    { value: '', label: 'All' },
    { value: 'NEW', label: 'New' },
    { value: 'CONTACTED', label: 'Contacted' },
    { value: 'QUALIFIED', label: 'Qualified' },
    { value: 'QUOTED', label: 'Quoted' },
    { value: 'NEGOTIATING', label: 'Negotiating' },
    { value: 'CONVERTED', label: 'Converted' },
    { value: 'LOST', label: 'Lost' },
  ];

  const temperatureFilters = [
    { value: '', label: 'All temps' },
    { value: 'HOT', label: 'Hot' },
    { value: 'WARM', label: 'Warm' },
    { value: 'COLD', label: 'Cold' },
  ];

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

  const formatStatus = (status: string) => status.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (l) => l.toUpperCase());
  const formatTemp = (temp: string) => temp ? temp.charAt(0) + temp.slice(1).toLowerCase() : '—';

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

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over) return;

    const leadId = active.id as string;
    const newStatus = over.id as string;

    const lead = leads.find(l => l.id === leadId);
    if (!lead || lead.status === newStatus) return;

    // Optimistic update
    setLeads(prev => prev.map(l =>
      l.id === leadId ? { ...l, status: newStatus } : l
    ));

    try {
      const res = await fetch(`/api/admin/leads/${leadId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });

      if (!res.ok) throw new Error('Failed to update status');

      // Refresh stats to reflect changes in funnel/counts
      fetchStats();
    } catch (error) {
      console.error('Error updating status:', error);
      // Revert optimistic update
      setLeads(prev => prev.map(l =>
        l.id === leadId ? { ...l, status: lead.status } : l
      ));
      alert('Failed to update lead status');
    }
  };

  const getKanbanColumns = () => {
    const columns = [
      { id: 'NEW', title: 'New Leads' },
      { id: 'CONTACTED', title: 'Contacted' },
      { id: 'QUALIFIED', title: 'Qualified' },
      { id: 'QUOTED', title: 'Quoted' },
      { id: 'NEGOTIATING', title: 'Negotiating' },
      { id: 'CONVERTED', title: 'Converted' },
      { id: 'LOST', title: 'Lost' }
    ];

    return columns.map(col => ({
      ...col,
      leads: leads.filter(l => l.status === col.id)
    }));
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
        <div className={styles.headerMeta}>
          <div className="flex bg-gray-100 p-1 rounded-lg border border-gray-200 mr-4 h-fit self-center">
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-md transition-all ${viewMode === 'list' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
              title="List View"
            >
              <LayoutList size={18} />
            </button>
            <button
              onClick={() => setViewMode('kanban')}
              className={`p-1.5 rounded-md transition-all ${viewMode === 'kanban' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
              title="Kanban View"
            >
              <KanbanIcon size={18} />
            </button>
          </div>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm text-sm"
          >
            <Plus size={16} />
            Add Lead
          </button>
        </div>
      </div>

      <AddLeadModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={() => {
          fetchLeads();
          fetchStats();
        }}
        hospitals={hospitals}
      />

      {/* Stats Cards */}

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
      <div className={styles.filtersCard}>
        <div className={styles.filtersGrid}>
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
              {statusFilters.map((s) => (
                <option key={s.value || 'all'} value={s.value}>
                  {s.label}
                </option>
              ))}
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
              {temperatureFilters.map((t) => (
                <option key={t.value || 'all'} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className={styles.quickFilters}>
          <div className={styles.quickFilterLabel}>Quick filters</div>
          <div className={styles.quickFilterChips}>
            {statusFilters.map((s) => (
              <button
                type="button"
                key={s.value || 'all-status'}
                className={`${styles.quickFilterChip} ${filter.status === s.value ? styles.quickFilterActive : ''}`}
                onClick={() => setFilter((prev) => ({ ...prev, status: s.value }))}
              >
                {s.label}
              </button>
            ))}
            {temperatureFilters.filter((t) => t.value).map((t) => (
              <button
                type="button"
                key={t.value}
                className={`${styles.quickFilterChip} ${filter.temperature === t.value ? styles.quickFilterActive : ''}`}
                onClick={() => setFilter((prev) => ({ ...prev, temperature: t.value }))}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Leads Content */}
      {viewMode === 'list' ? (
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
                      <div className={styles.avatarCircle}>
                        {(lead.name || lead.email || 'L').slice(0, 1).toUpperCase()}
                      </div>
                      <div>
                        <div className={styles.name}>{lead.name || 'No name'}</div>
                        <div className={styles.email}>{lead.email}</div>
                        {lead.phone && (
                          <div className={styles.phone}>{lead.phone}</div>
                        )}
                        <div className={styles.leadMeta}>ID #{lead.id.slice(0, 8)}</div>
                      </div>
                    </div>
                  </td>
                  <td>{lead.treatmentType || '—'}</td>
                  <td>
                    <span className={`${styles.statusBadge} ${styles[lead.status.toLowerCase()]}`}>
                      {formatStatus(lead.status)}
                    </span>
                  </td>
                  <td>
                    <span className={`${styles.tempBadge} ${getTemperatureColor(lead.temperature)}`}>
                      {formatTemp(lead.temperature)}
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
                    <div className={styles.actionsCell}>
                      <button
                        className={styles.actionButton}
                        onClick={() => router.push(`/admin/leads/${lead.id}`)}
                      >
                        View
                      </button>
                      <button
                        className={styles.secondaryAction}
                        onClick={() => router.push(`/admin/leads/${lead.id}#follow-ups`)}
                      >
                        Follow-ups
                      </button>
                    </div>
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
      ) : (
        <div className="h-[calc(100vh-320px)] mt-6 overflow-hidden">
          <KanbanBoard
            columns={getKanbanColumns()}
            onDragEnd={handleDragEnd}
            onLeadClick={(id) => router.push(`/admin/leads/${id}`)}
          />
        </div>
      )}
    </div>
  );
}






