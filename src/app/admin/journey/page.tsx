'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import styles from './journey.module.css';

interface Milestone {
  id: string;
  name: string;
  description?: string;
  category: string;
  status: string;
  expectedDate?: string;
  actualDate?: string;
  completedAt?: string;
  isDelayed: boolean;
  delayDays?: number;
  isCritical: boolean;
  progressPercent: number;
  case: {
    id: string;
    patient: {
      name: string;
    };
    treatmentType?: string;
  };
}

export default function AdminJourneyTimelinePage() {
  const router = useRouter();
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [cases, setCases] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    caseId: '',
    status: '',
    category: '',
  });

  useEffect(() => {
    fetchCases();
    fetchMilestones();
  }, [filters]);

  const fetchCases = async () => {
    try {
      const response = await fetch('/api/admin/cases');
      const data = await response.json();
      if (response.ok) {
        setCases(data.cases || []);
      }
    } catch (error) {
      console.error('Error fetching cases:', error);
    }
  };

  const fetchMilestones = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.caseId) params.append('caseId', filters.caseId);
      if (filters.status) params.append('status', filters.status);
      if (filters.category) params.append('category', filters.category);

      const response = await fetch(`/api/admin/journey?${params}`);
      const data = await response.json();

      if (response.ok) {
        setMilestones(data.milestones || []);
      }
    } catch (error) {
      console.error('Error fetching milestones:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return styles.completed;
      case 'IN_PROGRESS':
        return styles.inProgress;
      case 'DELAYED':
        return styles.delayed;
      default:
        return styles.pending;
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'ENQUIRY':
        return '📧';
      case 'QUOTE':
        return '💰';
      case 'PAYMENT':
        return '💳';
      case 'DOCUMENT':
        return '📄';
      case 'TRAVEL':
        return '✈️';
      case 'TREATMENT':
        return '🏥';
      case 'RECOVERY':
        return '💊';
      case 'FOLLOW_UP':
        return '📅';
      default:
        return '📍';
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Patient Journey Timeline</h1>
          <p className={styles.subtitle}>Platform-wide patient journey milestone tracking</p>
        </div>
      </div>

      <div className={styles.filters}>
        <div className={styles.filterGroup}>
          <label>Case</label>
          <select
            value={filters.caseId}
            onChange={(e) => setFilters({ ...filters, caseId: e.target.value })}
          >
            <option value="">All Cases</option>
            {cases.map((c) => (
              <option key={c.id} value={c.id}>
                {c.patient?.name || 'Unknown'} - {c.treatmentType || 'No treatment'}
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
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
            <option value="DELAYED">Delayed</option>
          </select>
        </div>

        <div className={styles.filterGroup}>
          <label>Category</label>
          <select
            value={filters.category}
            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
          >
            <option value="">All Categories</option>
            <option value="ENQUIRY">Enquiry</option>
            <option value="QUOTE">Quote</option>
            <option value="PAYMENT">Payment</option>
            <option value="DOCUMENT">Document</option>
            <option value="TRAVEL">Travel</option>
            <option value="TREATMENT">Treatment</option>
            <option value="RECOVERY">Recovery</option>
            <option value="FOLLOW_UP">Follow-up</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className={styles.loading}>Loading milestones...</div>
      ) : (
        <div className={styles.milestonesList}>
          {milestones.map((milestone) => (
            <div key={milestone.id} className={styles.milestoneCard}>
              <div className={styles.cardHeader}>
                <div className={styles.milestoneIcon}>
                  {getCategoryIcon(milestone.category)}
                </div>
                <div className={styles.milestoneInfo}>
                  <h3 className={styles.milestoneName}>{milestone.name}</h3>
                  <p className={styles.milestoneCategory}>{milestone.category}</p>
                </div>
                <span className={`${styles.statusBadge} ${getStatusColor(milestone.status)}`}>
                  {milestone.status}
                </span>
              </div>
              {milestone.description && (
                <p className={styles.description}>{milestone.description}</p>
              )}
              <div className={styles.milestoneDetails}>
                <div className={styles.detailRow}>
                  <span className={styles.label}>Case:</span>
                  <span className={styles.value}>{milestone.case.patient.name}</span>
                  {milestone.case.treatmentType && (
                    <span className={styles.treatmentTag}>{milestone.case.treatmentType}</span>
                  )}
                </div>
                {milestone.expectedDate && (
                  <div className={styles.detailRow}>
                    <span className={styles.label}>Expected:</span>
                    <span className={styles.value}>
                      {new Date(milestone.expectedDate).toLocaleDateString()}
                    </span>
                  </div>
                )}
                {milestone.actualDate && (
                  <div className={styles.detailRow}>
                    <span className={styles.label}>Actual:</span>
                    <span className={styles.value}>
                      {new Date(milestone.actualDate).toLocaleDateString()}
                    </span>
                  </div>
                )}
                {milestone.isDelayed && milestone.delayDays && (
                  <div className={styles.delayWarning}>
                    ⚠️ Delayed by {milestone.delayDays} days
                  </div>
                )}
                {milestone.isCritical && (
                  <div className={styles.criticalBadge}>🔴 Critical Path</div>
                )}
                <div className={styles.progressBar}>
                  <div
                    className={styles.progressFill}
                    style={{ width: `${milestone.progressPercent}%` }}
                  >
                    {milestone.progressPercent}%
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && milestones.length === 0 && (
        <div className={styles.empty}>
          <p>No milestones found</p>
        </div>
      )}
    </div>
  );
}

