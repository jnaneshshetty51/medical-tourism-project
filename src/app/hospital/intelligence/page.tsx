'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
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

interface IntelligenceStats {
  totalCompetitors: number;
  criticalThreats: number;
  winRate: number;
  avgPriceDiff: number;
}

export default function HospitalIntelligencePage() {
  const { data: session } = useSession();
  const [competitors, setCompetitors] = useState<Competitor[]>([]);
  const [winLossRecords, setWinLossRecords] = useState<WinLossRecord[]>([]);
  const [stats, setStats] = useState<IntelligenceStats>({
    totalCompetitors: 0,
    criticalThreats: 0,
    winRate: 0,
    avgPriceDiff: 0,
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'competitors' | 'winloss'>('overview');
  const [showAddCompetitor, setShowAddCompetitor] = useState(false);
  const [filters, setFilters] = useState({
    threatLevel: '',
    competitorType: '',
    treatmentType: '',
  });

  useEffect(() => {
    fetchData();
  }, [filters]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.threatLevel) params.append('threatLevel', filters.threatLevel);
      if (filters.competitorType) params.append('competitorType', filters.competitorType);
      if (filters.treatmentType) params.append('treatmentType', filters.treatmentType);

      const [competitorsRes, winLossRes, statsRes] = await Promise.all([
        fetch(`/api/hospital/intelligence/competitors?${params}`),
        fetch(`/api/hospital/intelligence/winloss?${params}`),
        fetch('/api/hospital/intelligence/stats'),
      ]);

      const [competitorsData, winLossData, statsData] = await Promise.all([
        competitorsRes.json(),
        winLossRes.json(),
        statsRes.json(),
      ]);

      if (competitorsRes.ok) {
        setCompetitors(competitorsData.competitors || []);
      }
      if (winLossRes.ok) {
        setWinLossRecords(winLossData.records || []);
      }
      if (statsRes.ok) {
        setStats(statsData.stats || stats);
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
          <h1 className={styles.title}>🎯 Competitor Intelligence</h1>
          <p className={styles.subtitle}>Track competitors and analyze market position</p>
        </div>
        <button className={styles.addButton} onClick={() => setShowAddCompetitor(true)}>
          + Add Competitor
        </button>
      </div>

      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${activeTab === 'overview' ? styles.active : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          📊 Overview
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'competitors' ? styles.active : ''}`}
          onClick={() => setActiveTab('competitors')}
        >
          🏥 Competitors ({competitors.length})
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'winloss' ? styles.active : ''}`}
          onClick={() => setActiveTab('winloss')}
        >
          📈 Win/Loss Analysis ({winLossRecords.length})
        </button>
      </div>

      {loading ? (
        <div className={styles.loading}>
          <div className={styles.spinner}></div>
          <p>Loading intelligence data...</p>
        </div>
      ) : (
        <>
          {activeTab === 'overview' && (
            <div className={styles.overview}>
              <div className={styles.statsGrid}>
                <div className={styles.statCard}>
                  <div className={styles.statIcon}>🏥</div>
                  <div className={styles.statContent}>
                    <div className={styles.statValue}>{stats.totalCompetitors}</div>
                    <div className={styles.statLabel}>Total Competitors</div>
                  </div>
                </div>
                <div className={styles.statCard}>
                  <div className={styles.statIcon}>⚠️</div>
                  <div className={styles.statContent}>
                    <div className={styles.statValue}>{stats.criticalThreats}</div>
                    <div className={styles.statLabel}>Critical Threats</div>
                  </div>
                </div>
                <div className={styles.statCard}>
                  <div className={styles.statIcon}>🏆</div>
                  <div className={styles.statContent}>
                    <div className={styles.statValue}>{stats.winRate.toFixed(1)}%</div>
                    <div className={styles.statLabel}>Win Rate</div>
                  </div>
                </div>
                <div className={styles.statCard}>
                  <div className={styles.statIcon}>💰</div>
                  <div className={styles.statContent}>
                    <div className={styles.statValue}>
                      {stats.avgPriceDiff > 0 ? '+' : ''}{stats.avgPriceDiff.toFixed(1)}%
                    </div>
                    <div className={styles.statLabel}>Avg Price Difference</div>
                  </div>
                </div>
              </div>

              <div className={styles.insightsSection}>
                <h2>🔍 Key Insights</h2>
                <div className={styles.insights}>
                  {stats.winRate < 50 && (
                    <div className={styles.insight}>
                      <span className={styles.insightIcon}>⚠️</span>
                      <div>
                        <strong>Low Win Rate Alert</strong>
                        <p>Your win rate is below 50%. Consider reviewing pricing strategy and value propositions.</p>
                      </div>
                    </div>
                  )}
                  {stats.criticalThreats > 0 && (
                    <div className={styles.insight}>
                      <span className={styles.insightIcon}>🔴</span>
                      <div>
                        <strong>Critical Threats Detected</strong>
                        <p>You have {stats.criticalThreats} critical competitor(s) that require immediate attention.</p>
                      </div>
                    </div>
                  )}
                  {stats.avgPriceDiff > 20 && (
                    <div className={styles.insight}>
                      <span className={styles.insightIcon}>💵</span>
                      <div>
                        <strong>Price Positioning</strong>
                        <p>Your pricing is {stats.avgPriceDiff.toFixed(1)}% above market average. Ensure value justification.</p>
                      </div>
                    </div>
                  )}
                  {competitors.length === 0 && (
                    <div className={styles.insight}>
                      <span className={styles.insightIcon}>➕</span>
                      <div>
                        <strong>Get Started</strong>
                        <p>Add competitors to start tracking your competitive position and market intelligence.</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'competitors' && (
            <>
              <div className={styles.filters}>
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
                  <label>Competitor Type</label>
                  <select
                    value={filters.competitorType}
                    onChange={(e) => setFilters({ ...filters, competitorType: e.target.value })}
                  >
                    <option value="">All Types</option>
                    <option value="DIRECT">Direct Competitor</option>
                    <option value="INDIRECT">Indirect Competitor</option>
                    <option value="EMERGING">Emerging Threat</option>
                  </select>
                </div>
              </div>

              <div className={styles.competitorsGrid}>
                {competitors.map((competitor) => (
                  <div key={competitor.id} className={styles.competitorCard}>
                    <div className={styles.cardHeader}>
                      <div>
                        <h3 className={styles.competitorName}>{competitor.name}</h3>
                        <p className={styles.location}>📍 {competitor.location}</p>
                      </div>
                      <span className={`${styles.threatBadge} ${getThreatColor(competitor.threatLevel)}`}>
                        {competitor.threatLevel}
                      </span>
                    </div>
                    <div className={styles.cardBody}>
                      <div className={styles.typeTag}>{competitor.competitorType} COMPETITOR</div>
                      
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
                            <span className={styles.metricValue}>{competitor.patientVolume.toLocaleString()}/year</span>
                          </div>
                        )}
                        {competitor.overallRating && (
                          <div className={styles.metric}>
                            <span className={styles.metricLabel}>Rating:</span>
                            <span className={styles.metricValue}>⭐ {competitor.overallRating}/5</span>
                          </div>
                        )}
                      </div>

                      {competitor.specializations && competitor.specializations.length > 0 && (
                        <div className={styles.specializations}>
                          <strong>Specializations:</strong>
                          <div className={styles.tags}>
                            {competitor.specializations.map((spec, idx) => (
                              <span key={idx} className={styles.tag}>{spec}</span>
                            ))}
                          </div>
                        </div>
                      )}

                      {competitor.pricingData && competitor.pricingData.length > 0 && (
                        <div className={styles.pricingSection}>
                          <h4>💰 Pricing Comparison</h4>
                          {competitor.pricingData.slice(0, 3).map((pricing, idx) => (
                            <div key={idx} className={styles.pricingRow}>
                              <span className={styles.treatmentName}>{pricing.treatmentType}</span>
                              <span className={styles.priceRange}>
                                ${pricing.priceMin.toLocaleString()} - ${pricing.priceMax.toLocaleString()}
                              </span>
                              {pricing.priceDiff !== undefined && (
                                <span className={pricing.priceDiff > 0 ? styles.higher : styles.lower}>
                                  {pricing.priceDiff > 0 ? '▲' : '▼'} {Math.abs(pricing.priceDiff).toFixed(1)}%
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      {competitor.strengths && competitor.strengths.length > 0 && (
                        <div className={styles.swotSection}>
                          <strong>✅ Strengths:</strong>
                          <ul>
                            {competitor.strengths.map((strength, idx) => (
                              <li key={idx}>{strength}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {competitor.weaknesses && competitor.weaknesses.length > 0 && (
                        <div className={styles.swotSection}>
                          <strong>⚠️ Weaknesses:</strong>
                          <ul>
                            {competitor.weaknesses.map((weakness, idx) => (
                              <li key={idx}>{weakness}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {competitors.length === 0 && (
                  <div className={styles.empty}>
                    <div className={styles.emptyIcon}>🔍</div>
                    <h3>No Competitors Added Yet</h3>
                    <p>Start tracking your competitors to gain market intelligence</p>
                    <button className={styles.emptyButton} onClick={() => setShowAddCompetitor(true)}>
                      Add Your First Competitor
                    </button>
                  </div>
                )}
              </div>
            </>
          )}

          {activeTab === 'winloss' && (
            <>
              <div className={styles.filters}>
                <div className={styles.filterGroup}>
                  <label>Treatment Type</label>
                  <select
                    value={filters.treatmentType}
                    onChange={(e) => setFilters({ ...filters, treatmentType: e.target.value })}
                  >
                    <option value="">All Treatments</option>
                    <option value="Cardiac Surgery">Cardiac Surgery</option>
                    <option value="Orthopedic Surgery">Orthopedic Surgery</option>
                    <option value="Dental Treatment">Dental Treatment</option>
                    <option value="Cosmetic Surgery">Cosmetic Surgery</option>
                  </select>
                </div>
              </div>

              <div className={styles.winLossTable}>
                <table>
                  <thead>
                    <tr>
                      <th>Outcome</th>
                      <th>Treatment</th>
                      <th>Your Quote</th>
                      <th>Competitor Quote</th>
                      <th>Difference</th>
                      <th>Reason</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {winLossRecords.map((record) => {
                      const diff = record.quoteAmount && record.competitorAmount
                        ? ((record.quoteAmount - record.competitorAmount) / record.competitorAmount * 100)
                        : null;
                      
                      return (
                        <tr key={record.id}>
                          <td>
                            <span className={`${styles.outcomeBadge} ${getOutcomeColor(record.outcome)}`}>
                              {record.outcome === 'WON' ? '🏆' : record.outcome === 'LOST' ? '❌' : '⏳'} {record.outcome}
                            </span>
                          </td>
                          <td>{record.treatmentType}</td>
                          <td>
                            {record.quoteAmount ? `$${record.quoteAmount.toLocaleString()}` : '—'}
                          </td>
                          <td>
                            {record.competitorAmount ? `$${record.competitorAmount.toLocaleString()}` : '—'}
                          </td>
                          <td>
                            {diff !== null ? (
                              <span className={diff > 0 ? styles.higher : styles.lower}>
                                {diff > 0 ? '+' : ''}{diff.toFixed(1)}%
                              </span>
                            ) : '—'}
                          </td>
                          <td>{record.reason || '—'}</td>
                          <td>
                            {record.decisionDate
                              ? new Date(record.decisionDate).toLocaleDateString()
                              : '—'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {winLossRecords.length === 0 && (
                  <div className={styles.empty}>
                    <div className={styles.emptyIcon}>📊</div>
                    <h3>No Win/Loss Records Yet</h3>
                    <p>Win/loss data will appear here as you track case outcomes</p>
                  </div>
                )}
              </div>
            </>
          )}
        </>
      )}

      {showAddCompetitor && (
        <div className={styles.modal} onClick={() => setShowAddCompetitor(false)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <h2>Add Competitor</h2>
            <p>Feature coming soon! This will allow you to add and track competitors.</p>
            <button onClick={() => setShowAddCompetitor(false)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}

