'use client';

import { useState, useEffect } from 'react';
import styles from './intelligence.module.css';

interface Competitor {
  id: string;
  name: string;
  location: string;
  competitorType: string;
  threatLevel: string;
  marketShare?: number;
  patientVolume?: number;
  overallRating?: number;
  specializations?: string[];
  strengths?: string[];
  weaknesses?: string[];
  pricingData: Array<{
    treatmentType: string;
    priceMin: number;
    priceMax: number;
    currency: string;
    priceDiff?: number;
  }>;
}

interface WinLossRecord {
  id: string;
  outcome: string;
  treatmentType: string;
  quoteAmount?: number;
  competitorAmount?: number;
  reason?: string;
  decisionDate?: string;
}

export default function AdminCompetitorIntelligencePage() {
  const [competitors, setCompetitors] = useState<Competitor[]>([]);
  const [winLossRecords, setWinLossRecords] = useState<WinLossRecord[]>([]);
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'competitors' | 'winloss'>('competitors');
  const [filters, setFilters] = useState({
    hospitalId: '',
    threatLevel: '',
    competitorType: '',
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
      if (filters.threatLevel) params.append('threatLevel', filters.threatLevel);
      if (filters.competitorType) params.append('competitorType', filters.competitorType);

      const [competitorsRes, winLossRes] = await Promise.all([
        fetch(`/api/admin/intelligence/competitors?${params}`),
        fetch(`/api/admin/intelligence/winloss?${params}`),
      ]);

      const [competitorsData, winLossData] = await Promise.all([
        competitorsRes.json(),
        winLossRes.json(),
      ]);

      if (competitorsRes.ok) {
        setCompetitors(competitorsData.competitors || []);
      }
      if (winLossRes.ok) {
        setWinLossRecords(winLossData.records || []);
      }
    } catch (error) {
      console.error('Error fetching intelligence data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getThreatColor = (level: string) => {
    switch (level) {
      case 'CRITICAL':
        return styles.critical;
      case 'HIGH':
        return styles.high;
      case 'MEDIUM':
        return styles.medium;
      default:
        return styles.low;
    }
  };

  const getOutcomeColor = (outcome: string) => {
    switch (outcome) {
      case 'WON':
        return styles.won;
      case 'LOST':
        return styles.lost;
      default:
        return styles.pending;
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Competitor Intelligence</h1>
          <p className={styles.subtitle}>Market intelligence and competitive analysis</p>
        </div>
      </div>

      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${activeTab === 'competitors' ? styles.active : ''}`}
          onClick={() => setActiveTab('competitors')}
        >
          Competitors ({competitors.length})
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'winloss' ? styles.active : ''}`}
          onClick={() => setActiveTab('winloss')}
        >
          Win/Loss Analysis ({winLossRecords.length})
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

        {activeTab === 'competitors' && (
          <>
            <div className={styles.filterGroup}>
              <label>Threat Level</label>
              <select
                value={filters.threatLevel}
                onChange={(e) => setFilters({ ...filters, threatLevel: e.target.value })}
              >
                <option value="">All Levels</option>
                <option value="CRITICAL">Critical</option>
                <option value="HIGH">High</option>
                <option value="MEDIUM">Medium</option>
                <option value="LOW">Low</option>
              </select>
            </div>
            <div className={styles.filterGroup}>
              <label>Type</label>
              <select
                value={filters.competitorType}
                onChange={(e) => setFilters({ ...filters, competitorType: e.target.value })}
              >
                <option value="">All Types</option>
                <option value="DIRECT">Direct</option>
                <option value="INDIRECT">Indirect</option>
                <option value="EMERGING">Emerging</option>
              </select>
            </div>
          </>
        )}
      </div>

      {loading ? (
        <div className={styles.loading}>Loading intelligence data...</div>
      ) : (
        <>
          {activeTab === 'competitors' && (
            <div className={styles.competitorsGrid}>
              {competitors.map((competitor) => (
                <div key={competitor.id} className={styles.competitorCard}>
                  <div className={styles.cardHeader}>
                    <div>
                      <h3 className={styles.competitorName}>{competitor.name}</h3>
                      <p className={styles.location}>{competitor.location}</p>
                    </div>
                    <span className={`${styles.threatBadge} ${getThreatColor(competitor.threatLevel)}`}>
                      {competitor.threatLevel}
                    </span>
                  </div>
                  <div className={styles.cardBody}>
                    <div className={styles.metrics}>
                      {competitor.marketShare && (
                        <div className={styles.metric}>
                          <span className={styles.metricLabel}>Market Share:</span>
                          <span className={styles.metricValue}>{competitor.marketShare}%</span>
                        </div>
                      )}
                      {competitor.patientVolume && (
                        <div className={styles.metric}>
                          <span className={styles.metricLabel}>Patient Volume:</span>
                          <span className={styles.metricValue}>{competitor.patientVolume.toLocaleString()}</span>
                        </div>
                      )}
                      {competitor.overallRating && (
                        <div className={styles.metric}>
                          <span className={styles.metricLabel}>Rating:</span>
                          <span className={styles.metricValue}>{competitor.overallRating}/5</span>
                        </div>
                      )}
                    </div>
                    {competitor.pricingData && competitor.pricingData.length > 0 && (
                      <div className={styles.pricingSection}>
                        <h4>Pricing Comparison</h4>
                        {competitor.pricingData.slice(0, 3).map((pricing, idx) => (
                          <div key={idx} className={styles.pricingRow}>
                            <span>{pricing.treatmentType}</span>
                            <span>${pricing.priceMin.toLocaleString()} - ${pricing.priceMax.toLocaleString()}</span>
                            {pricing.priceDiff && (
                              <span className={pricing.priceDiff > 0 ? styles.higher : styles.lower}>
                                {pricing.priceDiff > 0 ? '+' : ''}{pricing.priceDiff.toFixed(1)}%
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {competitors.length === 0 && (
                <div className={styles.empty}>No competitors found</div>
              )}
            </div>
          )}

          {activeTab === 'winloss' && (
            <div className={styles.winLossTable}>
              <table>
                <thead>
                  <tr>
                    <th>Outcome</th>
                    <th>Treatment</th>
                    <th>Our Quote</th>
                    <th>Competitor Quote</th>
                    <th>Reason</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {winLossRecords.map((record) => (
                    <tr key={record.id}>
                      <td>
                        <span className={`${styles.outcomeBadge} ${getOutcomeColor(record.outcome)}`}>
                          {record.outcome}
                        </span>
                      </td>
                      <td>{record.treatmentType}</td>
                      <td>
                        {record.quoteAmount ? `$${record.quoteAmount.toLocaleString()}` : '—'}
                      </td>
                      <td>
                        {record.competitorAmount ? `$${record.competitorAmount.toLocaleString()}` : '—'}
                      </td>
                      <td>{record.reason || '—'}</td>
                      <td>
                        {record.decisionDate
                          ? new Date(record.decisionDate).toLocaleDateString()
                          : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {winLossRecords.length === 0 && (
                <div className={styles.empty}>No win/loss records found</div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

