'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import styles from './surveys.module.css';

interface Survey {
  id: string;
  title: string;
  description?: string;
  type: string;
  status: string;
  sentAt?: string;
  completedAt?: string;
  npsScore?: number;
  rating?: number;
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
  responses?: Array<{
    question: string;
    answer: string;
  }>;
}

interface NPSStats {
  overallScore: number;
  promoters: number;
  passives: number;
  detractors: number;
  totalResponses: number;
  responseRate: string;
  trend: string;
}

interface HospitalNPS {
  hospitalId: string;
  hospitalName: string;
  npsScore: number;
  totalSurveys: number;
  avgRating: number;
}

export default function AdminSurveysPage() {
  const router = useRouter();
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [npsStats, setNpsStats] = useState<NPSStats | null>(null);
  const [hospitalNPS, setHospitalNPS] = useState<HospitalNPS[]>([]);
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'surveys' | 'nps' | 'comparison'>('surveys');
  const [filters, setFilters] = useState({
    hospitalId: '',
    status: '',
    type: '',
    startDate: '',
    endDate: '',
  });

  useEffect(() => {
    fetchHospitals();
    fetchData();
  }, [filters, activeTab]);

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

  const fetchData = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.hospitalId) params.append('hospitalId', filters.hospitalId);
      if (filters.status) params.append('status', filters.status);
      if (filters.type) params.append('type', filters.type);
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);

      const response = await fetch(`/api/admin/surveys?${params}`);
      const data = await response.json();

      if (response.ok) {
        setSurveys(data.surveys || []);
        setNpsStats(data.npsStats);
        setHospitalNPS(data.hospitalComparison || []);
      }
    } catch (error) {
      console.error('Error fetching surveys:', error);
    } finally {
      setLoading(false);
    }
  };

  const getNPSCategory = (score?: number) => {
    if (!score) return { label: 'N/A', color: styles.neutral };
    if (score >= 9) return { label: 'Promoter', color: styles.promoter };
    if (score >= 7) return { label: 'Passive', color: styles.passive };
    return { label: 'Detractor', color: styles.detractor };
  };

  const getScoreColor = (score: number) => {
    if (score >= 70) return styles.excellent;
    if (score >= 50) return styles.good;
    if (score >= 30) return styles.fair;
    return styles.poor;
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Patient Surveys & NPS</h1>
          <p className={styles.subtitle}>Track patient satisfaction and Net Promoter Score</p>
        </div>
      </div>

      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${activeTab === 'surveys' ? styles.active : ''}`}
          onClick={() => setActiveTab('surveys')}
        >
          📋 Surveys ({surveys.length})
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'nps' ? styles.active : ''}`}
          onClick={() => setActiveTab('nps')}
        >
          📊 NPS Dashboard
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'comparison' ? styles.active : ''}`}
          onClick={() => setActiveTab('comparison')}
        >
          🏥 Hospital Comparison ({hospitalNPS.length})
        </button>
      </div>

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
            <option value="SENT">Sent</option>
            <option value="COMPLETED">Completed</option>
            <option value="EXPIRED">Expired</option>
          </select>
        </div>

        <div className={styles.filterGroup}>
          <label>Type</label>
          <select
            value={filters.type}
            onChange={(e) => setFilters({ ...filters, type: e.target.value })}
          >
            <option value="">All Types</option>
            <option value="POST_TREATMENT">Post Treatment</option>
            <option value="FOLLOW_UP">Follow Up</option>
            <option value="NPS">NPS</option>
            <option value="SATISFACTION">Satisfaction</option>
          </select>
        </div>

        <div className={styles.filterGroup}>
          <label>Start Date</label>
          <input
            type="date"
            value={filters.startDate}
            onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
          />
        </div>

        <div className={styles.filterGroup}>
          <label>End Date</label>
          <input
            type="date"
            value={filters.endDate}
            onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
          />
        </div>
      </div>

      {loading ? (
        <div className={styles.loading}>Loading surveys data...</div>
      ) : (
        <>
          {activeTab === 'surveys' && (
            <div className={styles.section}>
              <div className={styles.surveysTable}>
                <table>
                  <thead>
                    <tr>
                      <th>Patient</th>
                      <th>Hospital</th>
                      <th>Survey Title</th>
                      <th>Type</th>
                      <th>Status</th>
                      <th>NPS Score</th>
                      <th>Rating</th>
                      <th>Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {surveys.map((survey) => {
                      const npsCategory = getNPSCategory(survey.npsScore);
                      return (
                        <tr key={survey.id}>
                          <td>
                            <div className={styles.patientInfo}>
                              <div className={styles.patientName}>{survey.case.patient.name}</div>
                              <div className={styles.patientEmail}>{survey.case.patient.email}</div>
                            </div>
                          </td>
                          <td>{survey.hospital?.name || '—'}</td>
                          <td>
                            <div className={styles.surveyTitle}>{survey.title}</div>
                            {survey.description && (
                              <div className={styles.surveyDescription}>{survey.description}</div>
                            )}
                          </td>
                          <td>
                            <span className={styles.typeBadge}>{survey.type}</span>
                          </td>
                          <td>
                            <span className={`${styles.statusBadge} ${styles[survey.status.toLowerCase()]}`}>
                              {survey.status}
                            </span>
                          </td>
                          <td>
                            {survey.npsScore !== undefined && (
                              <div className={styles.npsScore}>
                                <span className={`${styles.scoreValue} ${npsCategory.color}`}>
                                  {survey.npsScore}/10
                                </span>
                                <span className={`${styles.categoryLabel} ${npsCategory.color}`}>
                                  {npsCategory.label}
                                </span>
                              </div>
                            )}
                          </td>
                          <td>
                            {survey.rating !== undefined && (
                              <div className={styles.rating}>
                                {'⭐'.repeat(survey.rating)}
                                <span className={styles.ratingValue}>{survey.rating}/5</span>
                              </div>
                            )}
                          </td>
                          <td>
                            {survey.completedAt
                              ? new Date(survey.completedAt).toLocaleDateString()
                              : survey.sentAt
                              ? new Date(survey.sentAt).toLocaleDateString()
                              : '—'}
                          </td>
                          <td>
                            <button
                              className={styles.viewButton}
                              onClick={() => router.push(`/admin/surveys/${survey.id}`)}
                            >
                              View
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {surveys.length === 0 && (
                  <div className={styles.empty}>No surveys found</div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'nps' && npsStats && (
            <div className={styles.section}>
              <div className={styles.npsOverview}>
                <div className={`${styles.npsCard} ${styles.mainScore}`}>
                  <div className={styles.npsLabel}>Overall NPS Score</div>
                  <div className={`${styles.npsValue} ${getScoreColor(npsStats.overallScore)}`}>
                    {npsStats.overallScore}
                  </div>
                  <div className={styles.npsTrend}>
                    {npsStats.trend === 'up' && <span className={styles.trendUp}>↑ Improving</span>}
                    {npsStats.trend === 'down' && <span className={styles.trendDown}>↓ Declining</span>}
                    {npsStats.trend === 'stable' && <span className={styles.trendStable}>→ Stable</span>}
                  </div>
                </div>

                <div className={styles.npsCard}>
                  <div className={styles.npsLabel}>Promoters (9-10)</div>
                  <div className={`${styles.npsValue} ${styles.promoter}`}>{npsStats.promoters}</div>
                  <div className={styles.percentage}>
                    {npsStats.totalResponses > 0
                      ? ((npsStats.promoters / npsStats.totalResponses) * 100).toFixed(1)
                      : 0}%
                  </div>
                </div>

                <div className={styles.npsCard}>
                  <div className={styles.npsLabel}>Passives (7-8)</div>
                  <div className={`${styles.npsValue} ${styles.passive}`}>{npsStats.passives}</div>
                  <div className={styles.percentage}>
                    {npsStats.totalResponses > 0
                      ? ((npsStats.passives / npsStats.totalResponses) * 100).toFixed(1)
                      : 0}%
                  </div>
                </div>

                <div className={styles.npsCard}>
                  <div className={styles.npsLabel}>Detractors (0-6)</div>
                  <div className={`${styles.npsValue} ${styles.detractor}`}>{npsStats.detractors}</div>
                  <div className={styles.percentage}>
                    {npsStats.totalResponses > 0
                      ? ((npsStats.detractors / npsStats.totalResponses) * 100).toFixed(1)
                      : 0}%
                  </div>
                </div>

                <div className={styles.npsCard}>
                  <div className={styles.npsLabel}>Total Responses</div>
                  <div className={styles.npsValue}>{npsStats.totalResponses}</div>
                  <div className={styles.percentage}>Response Rate: {npsStats.responseRate}%</div>
                </div>
              </div>

              <div className={styles.npsChart}>
                <h3>NPS Distribution</h3>
                <div className={styles.chartBars}>
                  <div className={styles.barGroup}>
                    <div className={styles.barLabel}>Promoters</div>
                    <div className={styles.barContainer}>
                      <div
                        className={`${styles.bar} ${styles.promoterBar}`}
                        style={{
                          width: `${npsStats.totalResponses > 0 ? (npsStats.promoters / npsStats.totalResponses) * 100 : 0}%`,
                        }}
                      >
                        {npsStats.promoters}
                      </div>
                    </div>
                  </div>
                  <div className={styles.barGroup}>
                    <div className={styles.barLabel}>Passives</div>
                    <div className={styles.barContainer}>
                      <div
                        className={`${styles.bar} ${styles.passiveBar}`}
                        style={{
                          width: `${npsStats.totalResponses > 0 ? (npsStats.passives / npsStats.totalResponses) * 100 : 0}%`,
                        }}
                      >
                        {npsStats.passives}
                      </div>
                    </div>
                  </div>
                  <div className={styles.barGroup}>
                    <div className={styles.barLabel}>Detractors</div>
                    <div className={styles.barContainer}>
                      <div
                        className={`${styles.bar} ${styles.detractorBar}`}
                        style={{
                          width: `${npsStats.totalResponses > 0 ? (npsStats.detractors / npsStats.totalResponses) * 100 : 0}%`,
                        }}
                      >
                        {npsStats.detractors}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'comparison' && (
            <div className={styles.section}>
              <h2>Hospital Comparison by Patient Satisfaction</h2>
              <div className={styles.comparisonTable}>
                <table>
                  <thead>
                    <tr>
                      <th>Rank</th>
                      <th>Hospital</th>
                      <th>NPS Score</th>
                      <th>Total Surveys</th>
                      <th>Avg Rating</th>
                      <th>Performance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {hospitalNPS
                      .sort((a, b) => b.npsScore - a.npsScore)
                      .map((hospital, index) => (
                        <tr key={hospital.hospitalId}>
                          <td>
                            <div className={styles.rank}>
                              {index === 0 && <span className={styles.gold}>🥇</span>}
                              {index === 1 && <span className={styles.silver}>🥈</span>}
                              {index === 2 && <span className={styles.bronze}>🥉</span>}
                              {index > 2 && <span>#{index + 1}</span>}
                            </div>
                          </td>
                          <td>
                            <div className={styles.hospitalName}>{hospital.hospitalName}</div>
                          </td>
                          <td>
                            <span className={`${styles.npsScoreValue} ${getScoreColor(hospital.npsScore)}`}>
                              {hospital.npsScore}
                            </span>
                          </td>
                          <td>{hospital.totalSurveys}</td>
                          <td>
                            <div className={styles.rating}>
                              {'⭐'.repeat(Math.round(hospital.avgRating))}
                              <span>{hospital.avgRating.toFixed(1)}</span>
                            </div>
                          </td>
                          <td>
                            <div className={styles.performanceBar}>
                              <div
                                className={`${styles.performanceFill} ${getScoreColor(hospital.npsScore)}`}
                                style={{ width: `${Math.max(0, Math.min(100, hospital.npsScore + 50))}%` }}
                              />
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
                {hospitalNPS.length === 0 && (
                  <div className={styles.empty}>No hospital comparison data available</div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

