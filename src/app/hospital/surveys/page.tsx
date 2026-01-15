'use client';

import { useState, useEffect } from 'react';
import styles from './surveys.module.css';

interface Survey {
  id: string;
  surveyType: string;
  status: string;
  sentAt?: string;
  respondedAt?: string;
  case?: {
    patient: {
      name: string;
    };
  };
}

interface NPSRecord {
  month: number;
  year: number;
  totalResponses: number;
  promoters: number;
  passives: number;
  detractors: number;
  npsScore: number;
  avgRating: number;
}

interface ActionItem {
  id: string;
  title: string;
  description: string;
  category: string;
  severity: string;
  status: string;
  patientFeedback?: string;
  npsScore?: number;
  createdAt: string;
}

export default function SurveysPage() {
  const [activeTab, setActiveTab] = useState<'overview' | 'surveys' | 'templates' | 'action-items'>('overview');
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [surveySummary, setSurveySummary] = useState<any>(null);
  const [nps, setNps] = useState<NPSRecord | null>(null);
  const [npsHistory, setNpsHistory] = useState<NPSRecord[]>([]);
  const [actionItems, setActionItems] = useState<ActionItem[]>([]);
  const [actionSummary, setActionSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (activeTab === 'overview') {
      fetchSurveys();
      fetchAnalytics();
      fetchActionItems();
    } else if (activeTab === 'surveys') {
      fetchSurveys();
    } else if (activeTab === 'action-items') {
      fetchActionItems();
    }
  }, [activeTab]);

  const fetchSurveys = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/hospital/surveys');
      const data = await response.json();
      if (response.ok) {
        setSurveys(data.surveys || []);
        setSurveySummary(data.summary);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const response = await fetch('/api/hospital/surveys/analytics');
      const data = await response.json();
      if (response.ok) {
        setNps(data.nps);
        setNpsHistory(data.npsHistory || []);
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const fetchActionItems = async () => {
    try {
      const response = await fetch('/api/hospital/surveys/action-items');
      const data = await response.json();
      if (response.ok) {
        setActionItems(data.actionItems || []);
        setActionSummary(data.summary);
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const getNPSColor = (score: number) => {
    if (score >= 50) return styles.excellent;
    if (score >= 0) return styles.good;
    if (score >= -50) return styles.poor;
    return styles.critical;
  };

  const getNPSLabel = (score: number) => {
    if (score >= 70) return 'Excellent';
    if (score >= 50) return 'Great';
    if (score >= 30) return 'Good';
    if (score >= 0) return 'Needs Improvement';
    return 'Critical';
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Patient Satisfaction Surveys</h1>
          <p className={styles.subtitle}>Track feedback, NPS, and continuous improvement</p>
        </div>
      </div>

      {/* NPS Display */}
      {nps && activeTab === 'overview' && (
        <div className={styles.npsSection}>
          <div className={styles.npsCard}>
            <h2>Net Promoter Score (NPS)</h2>
            <div className={`${styles.npsScore} ${getNPSColor(nps.npsScore)}`}>
              {nps.npsScore.toFixed(0)}
            </div>
            <div className={styles.npsLabel}>{getNPSLabel(nps.npsScore)}</div>
            <div className={styles.npsBreakdown}>
              <div className={styles.npsItem}>
                <div className={styles.npsCategory}>😊 Promoters (9-10)</div>
                <div className={styles.npsCount}>
                  {nps.promoters} ({nps.totalResponses > 0 ? ((nps.promoters / nps.totalResponses) * 100).toFixed(0) : 0}%)
                </div>
              </div>
              <div className={styles.npsItem}>
                <div className={styles.npsCategory}>😐 Passives (7-8)</div>
                <div className={styles.npsCount}>
                  {nps.passives} ({nps.totalResponses > 0 ? ((nps.passives / nps.totalResponses) * 100).toFixed(0) : 0}%)
                </div>
              </div>
              <div className={styles.npsItem}>
                <div className={styles.npsCategory}>😞 Detractors (0-6)</div>
                <div className={styles.npsCount}>
                  {nps.detractors} ({nps.totalResponses > 0 ? ((nps.detractors / nps.totalResponses) * 100).toFixed(0) : 0}%)
                </div>
              </div>
            </div>
          </div>

          {/* NPS Trend */}
          {npsHistory.length > 1 && (
            <div className={styles.npsHistory}>
              <h3>NPS Trend (Last 6 Months)</h3>
              <div className={styles.trendChart}>
                {npsHistory.reverse().map((record, i) => (
                  <div key={i} className={styles.trendItem}>
                    <div className={styles.trendLabel}>
                      {new Date(record.year, record.month - 1).toLocaleDateString('en-US', { month: 'short' })}
                    </div>
                    <div className={`${styles.trendBar} ${getNPSColor(record.npsScore)}`} style={{ height: `${Math.abs(record.npsScore)}%` }}>
                      {record.npsScore.toFixed(0)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Quick Stats */}
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statValue}>{surveySummary?.total || 0}</div>
          <div className={styles.statLabel}>Total Surveys</div>
        </div>
        <div className={styles.statCard}>
          <div className={`${styles.statValue} ${styles.success}`}>
            {surveySummary?.completed || 0}
          </div>
          <div className={styles.statLabel}>Completed</div>
        </div>
        <div className={styles.statCard}>
          <div className={`${styles.statValue} ${styles.warning}`}>
            {surveySummary?.responseRate || 0}%
          </div>
          <div className={styles.statLabel}>Response Rate</div>
        </div>
        <div className={styles.statCard}>
          <div className={`${styles.statValue} ${styles.danger}`}>
            {actionSummary?.pending || 0}
          </div>
          <div className={styles.statLabel}>Action Items</div>
        </div>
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
          className={`${styles.tab} ${activeTab === 'surveys' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('surveys')}
        >
          📋 All Surveys
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'templates' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('templates')}
        >
          📝 Templates
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'action-items' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('action-items')}
        >
          ⚠️ Action Items
        </button>
      </div>

      {/* Content */}
      <div className={styles.content}>
        {/* Surveys List */}
        {activeTab === 'surveys' && (
          <div className={styles.surveysList}>
            {surveys.map((survey) => (
              <div key={survey.id} className={styles.surveyCard}>
                <div className={styles.surveyHeader}>
                  <div>
                    <h3>{survey.surveyType}</h3>
                    {survey.case && (
                      <div className={styles.patientName}>{survey.case.patient.name}</div>
                    )}
                  </div>
                  <span className={`${styles.statusBadge} ${styles[survey.status.toLowerCase()]}`}>
                    {survey.status}
                  </span>
                </div>
                <div className={styles.surveyInfo}>
                  {survey.sentAt && (
                    <div>Sent: {new Date(survey.sentAt).toLocaleDateString()}</div>
                  )}
                  {survey.respondedAt && (
                    <div>Responded: {new Date(survey.respondedAt).toLocaleDateString()}</div>
                  )}
                </div>
              </div>
            ))}
            {surveys.length === 0 && <div className={styles.empty}>No surveys yet</div>}
          </div>
        )}

        {/* Action Items */}
        {activeTab === 'action-items' && (
          <div className={styles.actionsList}>
            {actionItems.map((item) => (
              <div key={item.id} className={styles.actionCard}>
                <div className={styles.actionHeader}>
                  <div>
                    <h3>{item.title}</h3>
                    <div className={styles.actionCategory}>{item.category}</div>
                  </div>
                  <div className={styles.badges}>
                    <span className={`${styles.severityBadge} ${styles[item.severity.toLowerCase()]}`}>
                      {item.severity}
                    </span>
                    <span className={`${styles.statusBadge} ${styles[item.status.toLowerCase()]}`}>
                      {item.status}
                    </span>
                  </div>
                </div>
                <p className={styles.actionDescription}>{item.description}</p>
                {item.patientFeedback && (
                  <div className={styles.feedback}>
                    💬 "{item.patientFeedback}"
                  </div>
                )}
                {item.npsScore !== undefined && (
                  <div className={styles.npsScoreTag}>NPS Score: {item.npsScore}/10</div>
                )}
              </div>
            ))}
            {actionItems.length === 0 && (
              <div className={styles.empty}>No action items - great job! 🎉</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

