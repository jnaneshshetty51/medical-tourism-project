'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import styles from './quality.module.css';

interface Certification {
  id: string;
  name: string;
  certifyingBody: string;
  certificateNumber?: string;
  issuedDate: string;
  expiryDate: string;
  status: string;
  documentUrl?: string;
  hospital: {
    id: string;
    name: string;
  };
}

interface QualityMetric {
  id: string;
  metricType: string;
  treatmentType: string;
  successRate: number;
  totalCases: number;
  avgSatisfactionScore: number;
  avgRecoveryTime?: number;
  complicationRate: number;
  hospital: {
    id: string;
    name: string;
  };
  period: string;
}

interface HospitalQuality {
  hospitalId: string;
  hospitalName: string;
  certifications: number;
  avgSuccessRate: number;
  avgSatisfactionScore: number;
  totalCases: number;
  complicationRate: number;
  qualityScore: number;
}

export default function AdminQualityMetricsPage() {
  const router = useRouter();
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [qualityMetrics, setQualityMetrics] = useState<QualityMetric[]>([]);
  const [hospitalQuality, setHospitalQuality] = useState<HospitalQuality[]>([]);
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'certifications' | 'metrics' | 'comparison'>('certifications');
  const [filters, setFilters] = useState({
    hospitalId: '',
    status: '',
    metricType: '',
    treatmentType: '',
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
      if (filters.metricType) params.append('metricType', filters.metricType);
      if (filters.treatmentType) params.append('treatmentType', filters.treatmentType);

      const response = await fetch(`/api/admin/quality?${params}`);
      const data = await response.json();

      if (response.ok) {
        setCertifications(data.certifications || []);
        setQualityMetrics(data.qualityMetrics || []);
        setHospitalQuality(data.hospitalComparison || []);
      }
    } catch (error) {
      console.error('Error fetching quality data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCertificationStatus = (cert: Certification) => {
    const expiryDate = new Date(cert.expiryDate);
    const now = new Date();
    const daysUntilExpiry = Math.floor((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    if (daysUntilExpiry < 0) {
      return { label: 'Expired', color: styles.expired };
    } else if (daysUntilExpiry < 90) {
      return { label: 'Expiring Soon', color: styles.expiringSoon };
    } else {
      return { label: 'Valid', color: styles.valid };
    }
  };

  const getQualityGrade = (score: number) => {
    if (score >= 90) return { grade: 'A+', color: styles.gradeAPlus };
    if (score >= 80) return { grade: 'A', color: styles.gradeA };
    if (score >= 70) return { grade: 'B', color: styles.gradeB };
    if (score >= 60) return { grade: 'C', color: styles.gradeC };
    return { grade: 'D', color: styles.gradeD };
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Quality Metrics & Certifications</h1>
          <p className={styles.subtitle}>Track hospital quality, certifications, and performance metrics</p>
        </div>
      </div>

      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${activeTab === 'certifications' ? styles.active : ''}`}
          onClick={() => setActiveTab('certifications')}
        >
          🏆 Certifications ({certifications.length})
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'metrics' ? styles.active : ''}`}
          onClick={() => setActiveTab('metrics')}
        >
          📊 Quality Metrics ({qualityMetrics.length})
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'comparison' ? styles.active : ''}`}
          onClick={() => setActiveTab('comparison')}
        >
          🏥 Hospital Comparison ({hospitalQuality.length})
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

        {activeTab === 'certifications' && (
          <div className={styles.filterGroup}>
            <label>Status</label>
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            >
              <option value="">All Status</option>
              <option value="VALID">Valid</option>
              <option value="EXPIRING_SOON">Expiring Soon</option>
              <option value="EXPIRED">Expired</option>
            </select>
          </div>
        )}

        {activeTab === 'metrics' && (
          <>
            <div className={styles.filterGroup}>
              <label>Metric Type</label>
              <select
                value={filters.metricType}
                onChange={(e) => setFilters({ ...filters, metricType: e.target.value })}
              >
                <option value="">All Types</option>
                <option value="SUCCESS_RATE">Success Rate</option>
                <option value="SATISFACTION">Satisfaction</option>
                <option value="RECOVERY_TIME">Recovery Time</option>
                <option value="COMPLICATION">Complication Rate</option>
              </select>
            </div>
            <div className={styles.filterGroup}>
              <label>Treatment Type</label>
              <select
                value={filters.treatmentType}
                onChange={(e) => setFilters({ ...filters, treatmentType: e.target.value })}
              >
                <option value="">All Treatments</option>
                <option value="CARDIOLOGY">Cardiology</option>
                <option value="ORTHOPEDIC">Orthopedic</option>
                <option value="ONCOLOGY">Oncology</option>
                <option value="COSMETIC">Cosmetic</option>
                <option value="DENTAL">Dental</option>
              </select>
            </div>
          </>
        )}
      </div>

      {loading ? (
        <div className={styles.loading}>Loading quality data...</div>
      ) : (
        <>
          {activeTab === 'certifications' && (
            <div className={styles.section}>
              <div className={styles.certificationsGrid}>
                {certifications.map((cert) => {
                  const status = getCertificationStatus(cert);
                  return (
                    <div key={cert.id} className={styles.certCard}>
                      <div className={styles.certHeader}>
                        <div className={styles.certIcon}>🏆</div>
                        <span className={`${styles.certStatus} ${status.color}`}>
                          {status.label}
                        </span>
                      </div>
                      <div className={styles.certBody}>
                        <h3 className={styles.certName}>{cert.name}</h3>
                        <div className={styles.certDetails}>
                          <div className={styles.certDetail}>
                            <span className={styles.label}>Hospital:</span>
                            <span className={styles.value}>{cert.hospital.name}</span>
                          </div>
                          <div className={styles.certDetail}>
                            <span className={styles.label}>Certifying Body:</span>
                            <span className={styles.value}>{cert.certifyingBody}</span>
                          </div>
                          {cert.certificateNumber && (
                            <div className={styles.certDetail}>
                              <span className={styles.label}>Certificate #:</span>
                              <span className={styles.value}>{cert.certificateNumber}</span>
                            </div>
                          )}
                          <div className={styles.certDetail}>
                            <span className={styles.label}>Issued:</span>
                            <span className={styles.value}>{new Date(cert.issuedDate).toLocaleDateString()}</span>
                          </div>
                          <div className={styles.certDetail}>
                            <span className={styles.label}>Expires:</span>
                            <span className={styles.value}>{new Date(cert.expiryDate).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                      <div className={styles.certActions}>
                        {cert.documentUrl && (
                          <a href={cert.documentUrl} target="_blank" rel="noopener noreferrer" className={styles.viewDocButton}>
                            📄 View Certificate
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
              {certifications.length === 0 && (
                <div className={styles.empty}>No certifications found</div>
              )}
            </div>
          )}

          {activeTab === 'metrics' && (
            <div className={styles.section}>
              <div className={styles.metricsTable}>
                <table>
                  <thead>
                    <tr>
                      <th>Hospital</th>
                      <th>Treatment Type</th>
                      <th>Total Cases</th>
                      <th>Success Rate</th>
                      <th>Satisfaction</th>
                      <th>Avg Recovery Time</th>
                      <th>Complication Rate</th>
                      <th>Period</th>
                    </tr>
                  </thead>
                  <tbody>
                    {qualityMetrics.map((metric) => (
                      <tr key={metric.id}>
                        <td className={styles.hospitalName}>{metric.hospital.name}</td>
                        <td>{metric.treatmentType}</td>
                        <td>{metric.totalCases}</td>
                        <td>
                          <div className={styles.progressBar}>
                            <div className={styles.progressFill} style={{ width: `${metric.successRate}%` }}>
                              {metric.successRate}%
                            </div>
                          </div>
                        </td>
                        <td>
                          <div className={styles.rating}>
                            {'⭐'.repeat(Math.round(metric.avgSatisfactionScore))}
                            <span>{metric.avgSatisfactionScore.toFixed(1)}/5</span>
                          </div>
                        </td>
                        <td>
                          {metric.avgRecoveryTime ? `${metric.avgRecoveryTime} days` : '—'}
                        </td>
                        <td>
                          <span className={metric.complicationRate <= 2 ? styles.lowRate : metric.complicationRate <= 5 ? styles.mediumRate : styles.highRate}>
                            {metric.complicationRate}%
                          </span>
                        </td>
                        <td>{metric.period}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {qualityMetrics.length === 0 && (
                  <div className={styles.empty}>No quality metrics found</div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'comparison' && (
            <div className={styles.section}>
              <h2>Hospital Quality Benchmarking</h2>
              <div className={styles.comparisonGrid}>
                {hospitalQuality
                  .sort((a, b) => b.qualityScore - a.qualityScore)
                  .map((hospital, index) => {
                    const grade = getQualityGrade(hospital.qualityScore);
                    return (
                      <div key={hospital.hospitalId} className={styles.qualityCard}>
                        <div className={styles.qualityHeader}>
                          <div className={styles.rank}>
                            {index === 0 && '🥇'}
                            {index === 1 && '🥈'}
                            {index === 2 && '🥉'}
                            {index > 2 && `#${index + 1}`}
                          </div>
                          <div className={`${styles.grade} ${grade.color}`}>
                            {grade.grade}
                          </div>
                        </div>
                        <h3 className={styles.hospitalName}>{hospital.hospitalName}</h3>
                        <div className={styles.qualityStats}>
                          <div className={styles.stat}>
                            <div className={styles.statLabel}>Quality Score</div>
                            <div className={styles.statValue}>{hospital.qualityScore}</div>
                          </div>
                          <div className={styles.stat}>
                            <div className={styles.statLabel}>Certifications</div>
                            <div className={styles.statValue}>{hospital.certifications}</div>
                          </div>
                          <div className={styles.stat}>
                            <div className={styles.statLabel}>Success Rate</div>
                            <div className={styles.statValue}>{hospital.avgSuccessRate}%</div>
                          </div>
                          <div className={styles.stat}>
                            <div className={styles.statLabel}>Satisfaction</div>
                            <div className={styles.statValue}>{hospital.avgSatisfactionScore.toFixed(1)}/5</div>
                          </div>
                          <div className={styles.stat}>
                            <div className={styles.statLabel}>Total Cases</div>
                            <div className={styles.statValue}>{hospital.totalCases}</div>
                          </div>
                          <div className={styles.stat}>
                            <div className={styles.statLabel}>Complication Rate</div>
                            <div className={`${styles.statValue} ${hospital.complicationRate <= 2 ? styles.lowRate : hospital.complicationRate <= 5 ? styles.mediumRate : styles.highRate}`}>
                              {hospital.complicationRate}%
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
              {hospitalQuality.length === 0 && (
                <div className={styles.empty}>No comparison data available</div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

