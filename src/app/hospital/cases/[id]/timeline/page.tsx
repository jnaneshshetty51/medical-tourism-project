'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import styles from './timeline.module.css';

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
  delayReason?: string;
  dependsOn: string[];
  isCritical: boolean;
  progressPercent: number;
  assignedTo?: string;
  nextActions: string[];
  displayOrder: number;
  color?: string;
  icon?: string;
}

interface TimelineSummary {
  totalMilestones: number;
  completedMilestones: number;
  overallProgress: number;
  expectedDuration: number;
  actualDuration: number;
  isDelayed: boolean;
  delayDays: number;
}

export default function CaseTimelinePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const router = useRouter();
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [summary, setSummary] = useState<TimelineSummary | null>(null);
  const [criticalPath, setCriticalPath] = useState<Milestone[]>([]);
  const [nextMilestone, setNextMilestone] = useState<Milestone | null>(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'timeline' | 'gantt'>('timeline');

  useEffect(() => {
    fetchTimeline();
  }, []);

  const fetchTimeline = async () => {
    try {
      const response = await fetch(
        `/api/hospital/cases/${resolvedParams.id}/timeline`
      );
      const data = await response.json();

      if (response.ok) {
        setMilestones(data.milestones || []);
        setSummary(data.summary);
        setCriticalPath(data.criticalPath || []);
        setNextMilestone(data.nextMilestone);
      }
    } catch (error) {
      console.error('Error fetching timeline:', error);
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
      case 'PENDING':
        return styles.pending;
      default:
        return '';
    }
  };

  const getCategoryIcon = (category: string) => {
    const icons: { [key: string]: string } = {
      ENQUIRY: '📝',
      QUOTE: '💰',
      PAYMENT: '💳',
      DOCUMENT: '📄',
      TRAVEL: '✈️',
      TREATMENT: '🏥',
      RECOVERY: '🌟',
      FOLLOW_UP: '📞',
    };
    return icons[category] || '📌';
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>Loading timeline...</div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Patient Journey Timeline</h1>
          <p className={styles.subtitle}>Track progress and milestones</p>
        </div>
        <div className={styles.headerActions}>
          <div className={styles.viewToggle}>
            <button
              className={`${styles.viewButton} ${view === 'timeline' ? styles.active : ''
                }`}
              onClick={() => setView('timeline')}
            >
              📊 Timeline View
            </button>
            <button
              className={`${styles.viewButton} ${view === 'gantt' ? styles.active : ''
                }`}
              onClick={() => setView('gantt')}
            >
              📅 Gantt Chart
            </button>
          </div>
          <button
            className={styles.backButton}
            onClick={() => router.back()}
          >
            ← Back to Case
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className={styles.summaryGrid}>
          <div className={styles.summaryCard}>
            <div className={styles.summaryValue}>{summary.overallProgress}%</div>
            <div className={styles.summaryLabel}>Overall Progress</div>
            <div className={styles.progressBar}>
              <div
                className={styles.progressFill}
                style={{ width: `${summary.overallProgress}%` }}
              />
            </div>
          </div>

          <div className={styles.summaryCard}>
            <div className={styles.summaryValue}>
              {summary.completedMilestones}/{summary.totalMilestones}
            </div>
            <div className={styles.summaryLabel}>Milestones Completed</div>
          </div>

          <div className={styles.summaryCard}>
            <div
              className={`${styles.summaryValue} ${summary.isDelayed ? styles.delayed : styles.onTrack
                }`}
            >
              {summary.isDelayed
                ? `+${summary.delayDays} days`
                : 'On Track'}
            </div>
            <div className={styles.summaryLabel}>Timeline Status</div>
          </div>

          <div className={styles.summaryCard}>
            <div className={styles.summaryValue}>
              {summary.expectedDuration} days
            </div>
            <div className={styles.summaryLabel}>Expected Duration</div>
            <div className={styles.summarySubtext}>
              Actual: {summary.actualDuration} days
            </div>
          </div>
        </div>
      )}

      {/* Next Action Alert */}
      {nextMilestone && (
        <div className={styles.nextActionAlert}>
          <h3>🎯 Next Action Recommended</h3>
          <div className={styles.nextMilestone}>
            <strong>{nextMilestone.name}</strong>
            {nextMilestone.nextActions.length > 0 && (
              <ul>
                {nextMilestone.nextActions.map((action, i) => (
                  <li key={i}>{action}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Timeline View */}
      {view === 'timeline' && (
        <div className={styles.timelineView}>
          <div className={styles.timeline}>
            {milestones.map((milestone, index) => (
              <div
                key={milestone.id}
                className={`${styles.milestoneCard} ${milestone.isCritical ? styles.critical : ''
                  } ${getStatusColor(milestone.status)}`}
              >
                <div className={styles.milestoneConnector}>
                  {index < milestones.length - 1 && (
                    <div className={styles.connector} />
                  )}
                </div>

                <div className={styles.milestoneContent}>
                  <div className={styles.milestoneHeader}>
                    <div className={styles.milestoneIcon}>
                      {milestone.icon || getCategoryIcon(milestone.category)}
                    </div>
                    <div className={styles.milestoneInfo}>
                      <h3 className={styles.milestoneName}>
                        {milestone.name}
                        {milestone.isCritical && (
                          <span className={styles.criticalBadge}>
                            🔴 Critical
                          </span>
                        )}
                      </h3>
                      <div className={styles.milestoneCategory}>
                        {milestone.category}
                      </div>
                    </div>
                    <div className={styles.milestoneStatus}>
                      <span className={`${styles.statusBadge} ${getStatusColor(milestone.status)}`}>
                        {milestone.status}
                      </span>
                    </div>
                  </div>

                  {milestone.description && (
                    <div className={styles.milestoneDescription}>
                      {milestone.description}
                    </div>
                  )}

                  <div className={styles.milestoneDates}>
                    <div className={styles.dateRow}>
                      <span className={styles.dateLabel}>Expected:</span>
                      <span className={styles.dateValue}>
                        {milestone.expectedDate
                          ? new Date(milestone.expectedDate).toLocaleDateString()
                          : 'Not set'}
                      </span>
                    </div>
                    {milestone.actualDate && (
                      <div className={styles.dateRow}>
                        <span className={styles.dateLabel}>Actual:</span>
                        <span
                          className={`${styles.dateValue} ${milestone.isDelayed ? styles.delayedDate : ''
                            }`}
                        >
                          {new Date(milestone.actualDate).toLocaleDateString()}
                          {milestone.isDelayed && (
                            <span className={styles.delayIndicator}>
                              ({milestone.delayDays} days late)
                            </span>
                          )}
                        </span>
                      </div>
                    )}
                  </div>

                  {milestone.isDelayed && milestone.delayReason && (
                    <div className={styles.delayReason}>
                      ⚠️ Delay Reason: {milestone.delayReason}
                    </div>
                  )}

                  <div className={styles.milestoneProgress}>
                    <div className={styles.progressLabel}>
                      Progress: {milestone.progressPercent}%
                    </div>
                    <div className={styles.progressBarContainer}>
                      <div
                        className={styles.progressBarFill}
                        style={{ width: `${milestone.progressPercent}%` }}
                      />
                    </div>
                  </div>

                  {milestone.nextActions.length > 0 && (
                    <div className={styles.nextActions}>
                      <strong>Next Actions:</strong>
                      <ul>
                        {milestone.nextActions.map((action, i) => (
                          <li key={i}>{action}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Gantt Chart View */}
      {view === 'gantt' && (
        <div className={styles.ganttView}>
          <div className={styles.ganttChart}>
            <div className={styles.ganttHeader}>
              <div className={styles.ganttLabel}>Milestone</div>
              <div className={styles.ganttTimeline}>Timeline</div>
            </div>

            {milestones.map((milestone) => {
              const start = milestone.expectedDate
                ? new Date(milestone.expectedDate)
                : new Date();
              const end = milestone.actualDate
                ? new Date(milestone.actualDate)
                : new Date();

              // Calculate position and width (simplified)
              const daysSinceStart = summary?.expectedDuration || 90;
              const startDay = milestone.expectedDate
                ? Math.floor(
                  (start.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
                )
                : 0;

              return (
                <div key={milestone.id} className={styles.ganttRow}>
                  <div className={styles.ganttMilestoneName}>
                    {getCategoryIcon(milestone.category)} {milestone.name}
                    {milestone.isCritical && <span className={styles.criticalStar}>⭐</span>}
                  </div>
                  <div className={styles.ganttBar}>
                    <div
                      className={`${styles.ganttBarFill} ${getStatusColor(
                        milestone.status
                      )} ${milestone.isCritical ? styles.criticalBar : ''}`}
                      style={{
                        left: `${Math.max(0, (startDay / daysSinceStart) * 100)}%`,
                        width: '15%',
                      }}
                      title={`${milestone.name} - ${milestone.status}`}
                    >
                      {milestone.progressPercent}%
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Critical Path */}
      {criticalPath.length > 0 && (
        <div className={styles.criticalPathSection}>
          <h2>🔴 Critical Path</h2>
          <p className={styles.criticalPathDesc}>
            These milestones are critical to the patient journey timeline
          </p>
          <div className={styles.criticalPathList}>
            {criticalPath.map((milestone) => (
              <div key={milestone.id} className={styles.criticalPathItem}>
                <div className={styles.criticalIcon}>
                  {getCategoryIcon(milestone.category)}
                </div>
                <div className={styles.criticalInfo}>
                  <div className={styles.criticalName}>{milestone.name}</div>
                  <div className={styles.criticalDate}>
                    Expected:{' '}
                    {milestone.expectedDate
                      ? new Date(milestone.expectedDate).toLocaleDateString()
                      : 'TBD'}
                  </div>
                </div>
                <div className={`${styles.criticalStatus} ${getStatusColor(milestone.status)}`}>
                  {milestone.status}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

