'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import styles from './journey.module.css';

interface Case {
  id: string;
  caseNumber: string;
  patient: {
    name: string;
  };
  treatment: string;
  status: string;
  journeyMilestones: any[];
}

export default function PatientJourneyPage() {
  const [cases, setCases] = useState<Case[]>([]);
  const [templates, setTemplates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetchCases();
    fetchTemplates();
  }, []);

  const fetchCases = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/hospital/cases?includeJourney=true');
      const data = await response.json();
      if (response.ok) {
        setCases(data.cases || []);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTemplates = async () => {
    try {
      const response = await fetch('/api/hospital/journey/templates');
      const data = await response.json();
      if (response.ok) {
        setTemplates(data.templates || []);
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const viewJourney = (caseId: string) => {
    router.push(`/hospital/cases/${caseId}/journey`);
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>🗺️ Patient Journey Management</h1>
          <p className={styles.subtitle}>
            Track patient progress through their medical tourism journey
          </p>
        </div>
        <button className={styles.primaryButton}>Create Journey Template</button>
      </div>

      {/* Stats Overview */}
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statValue}>{cases.length}</div>
          <div className={styles.statLabel}>Active Journeys</div>
        </div>
        <div className={styles.statCard}>
          <div className={`${styles.statValue} ${styles.success}`}>
            {cases.filter((c) => c.status === 'COMPLETED').length}
          </div>
          <div className={styles.statLabel}>Completed</div>
        </div>
        <div className={styles.statCard}>
          <div className={`${styles.statValue} ${styles.warning}`}>
            {cases.filter((c) => c.status === 'IN_PROGRESS').length}
          </div>
          <div className={styles.statLabel}>In Progress</div>
        </div>
        <div className={styles.statCard}>
          <div className={`${styles.statValue} ${styles.info}`}>{templates.length}</div>
          <div className={styles.statLabel}>Journey Templates</div>
        </div>
      </div>

      {/* Journey Templates Section */}
      <div className={styles.section}>
        <h2>Journey Templates</h2>
        <div className={styles.templatesGrid}>
          {templates.map((template) => (
            <div key={template.id} className={styles.templateCard}>
              <h3>{template.name}</h3>
              <p>{template.description}</p>
              <div className={styles.templateMeta}>
                <span>📍 {template.milestones?.length || 0} milestones</span>
                <span>⏱️ {template.estimatedDays || 0} days</span>
              </div>
            </div>
          ))}
          {templates.length === 0 && (
            <div className={styles.empty}>No templates yet. Create your first template!</div>
          )}
        </div>
      </div>

      {/* Active Journeys */}
      <div className={styles.section}>
        <h2>Active Patient Journeys</h2>
        <div className={styles.casesTable}>
          {loading ? (
            <div className={styles.loading}>Loading journeys...</div>
          ) : cases.length === 0 ? (
            <div className={styles.empty}>No active journeys</div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Case #</th>
                  <th>Patient</th>
                  <th>Treatment</th>
                  <th>Status</th>
                  <th>Milestones</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {cases.map((caseItem) => (
                  <tr key={caseItem.id}>
                    <td>{caseItem.caseNumber}</td>
                    <td>{caseItem.patient.name}</td>
                    <td>{caseItem.treatment}</td>
                    <td>
                      <span className={`${styles.statusBadge} ${styles[caseItem.status.toLowerCase()]}`}>
                        {caseItem.status}
                      </span>
                    </td>
                    <td>{caseItem.journeyMilestones?.length || 0} milestones</td>
                    <td>
                      <button
                        className={styles.actionButton}
                        onClick={() => viewJourney(caseItem.id)}
                      >
                        View Journey
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

