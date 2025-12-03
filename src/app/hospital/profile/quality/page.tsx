'use client';

import { useState, useEffect } from 'react';
import styles from './quality.module.css';

export default function QualityMetricsPage() {
  const [activeTab, setActiveTab] = useState<'certifications' | 'metrics' | 'testimonials' | 'gallery' | 'staff'>('certifications');
  const [certifications, setCertifications] = useState<any[]>([]);
  const [metrics, setMetrics] = useState<any[]>([]);
  const [metricsSummary, setMetricsSummary] = useState<any>(null);
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [testimonialsSummary, setTestimonialsSummary] = useState<any>(null);
  const [gallery, setGallery] = useState<any[]>([]);
  const [staff, setStaff] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (activeTab === 'certifications') fetchCertifications();
    else if (activeTab === 'metrics') fetchMetrics();
    else if (activeTab === 'testimonials') fetchTestimonials();
    else if (activeTab === 'gallery') fetchGallery();
    else if (activeTab === 'staff') fetchStaff();
  }, [activeTab]);

  const fetchCertifications = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/hospital/quality/certifications');
      const data = await response.json();
      if (response.ok) setCertifications(data.certifications || []);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMetrics = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/hospital/quality/metrics');
      const data = await response.json();
      if (response.ok) {
        setMetrics(data.metrics || []);
        setMetricsSummary(data.summary);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTestimonials = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/hospital/quality/testimonials');
      const data = await response.json();
      if (response.ok) {
        setTestimonials(data.testimonials || []);
        setTestimonialsSummary(data.summary);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchGallery = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/hospital/quality/gallery');
      const data = await response.json();
      if (response.ok) setGallery(data.gallery || []);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStaff = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/hospital/quality/staff');
      const data = await response.json();
      if (response.ok) setStaff(data.staff || []);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApproveTestimonial = async (id: string) => {
    try {
      await fetch(`/api/hospital/quality/testimonials/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'PUBLISHED', isVerified: true }),
      });
      fetchTestimonials();
    } catch (error) {
      console.error('Error:', error);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Quality Metrics & Certifications</h1>
          <p className={styles.subtitle}>Build trust with credentials and proven results</p>
        </div>
      </div>

      {/* Summary Stats */}
      {metricsSummary && activeTab === 'metrics' && (
        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{metricsSummary.totalCases}</div>
            <div className={styles.statLabel}>Total Cases</div>
          </div>
          <div className={styles.statCard}>
            <div className={`${styles.statValue} ${styles.success}`}>
              {metricsSummary.overallSuccessRate.toFixed(1)}%
            </div>
            <div className={styles.statLabel}>Success Rate</div>
          </div>
          <div className={styles.statCard}>
            <div className={`${styles.statValue} ${styles.warning}`}>
              {metricsSummary.avgSatisfaction.toFixed(1)}/5
            </div>
            <div className={styles.statLabel}>Avg Satisfaction</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{metricsSummary.avgRecovery.toFixed(0)} days</div>
            <div className={styles.statLabel}>Avg Recovery</div>
          </div>
        </div>
      )}

      {testimonialsSummary && activeTab === 'testimonials' && (
        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <div className={styles.statValue}>{testimonialsSummary.total}</div>
            <div className={styles.statLabel}>Total Testimonials</div>
          </div>
          <div className={styles.statCard}>
            <div className={`${styles.statValue} ${styles.success}`}>
              {testimonialsSummary.published}
            </div>
            <div className={styles.statLabel}>Published</div>
          </div>
          <div className={styles.statCard}>
            <div className={`${styles.statValue} ${styles.warning}`}>
              {testimonialsSummary.pending}
            </div>
            <div className={styles.statLabel}>Pending Review</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statValue}>⭐ {testimonialsSummary.avgRating.toFixed(1)}</div>
            <div className={styles.statLabel}>Avg Rating</div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${activeTab === 'certifications' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('certifications')}
        >
          🏆 Certifications
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'metrics' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('metrics')}
        >
          📊 Quality Metrics
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'testimonials' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('testimonials')}
        >
          💬 Testimonials
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'gallery' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('gallery')}
        >
          📸 Before/After
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'staff' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('staff')}
        >
          👨‍⚕️ Medical Team
        </button>
      </div>

      {/* Content */}
      <div className={styles.content}>
        {/* Certifications Tab */}
        {activeTab === 'certifications' && (
          <div className={styles.certificationsGrid}>
            {certifications.map((cert) => (
              <div key={cert.id} className={styles.certCard}>
                <div className={styles.certHeader}>
                  <h3>{cert.name}</h3>
                  <span className={`${styles.certStatus} ${styles[cert.status.toLowerCase()]}`}>
                    {cert.status}
                  </span>
                </div>
                <div className={styles.certIssuer}>{cert.issuingBody}</div>
                {cert.certificateNumber && (
                  <div className={styles.certNumber}>#{cert.certificateNumber}</div>
                )}
                <div className={styles.certDates}>
                  <div>Issued: {new Date(cert.dateIssued).toLocaleDateString()}</div>
                  {cert.expiryDate && (
                    <div>
                      Expires: {new Date(cert.expiryDate).toLocaleDateString()}
                      {cert.isExpiring && <span className={styles.expiringBadge}>⚠️ Expiring Soon</span>}
                      {cert.isExpired && <span className={styles.expiredBadge}>❌ Expired</span>}
                    </div>
                  )}
                </div>
                {cert.description && <p className={styles.certDesc}>{cert.description}</p>}
                {cert.certificateUrl && (
                  <button className={styles.viewButton} onClick={() => window.open(cert.certificateUrl)}>
                    📄 View Certificate
                  </button>
                )}
              </div>
            ))}
            {certifications.length === 0 && <div className={styles.empty}>No certifications yet</div>}
          </div>
        )}

        {/* Quality Metrics Tab */}
        {activeTab === 'metrics' && (
          <div className={styles.metricsList}>
            {metrics.map((metric) => (
              <div key={metric.id} className={styles.metricCard}>
                <h3>{metric.treatmentType}</h3>
                <div className={styles.metricGrid}>
                  <div className={styles.metricItem}>
                    <div className={styles.metricLabel}>Success Rate</div>
                    <div className={`${styles.metricValue} ${styles.success}`}>
                      {metric.successRate.toFixed(1)}%
                    </div>
                    <div className={styles.metricSub}>
                      {metric.successfulCases}/{metric.totalCases} cases
                    </div>
                  </div>
                  <div className={styles.metricItem}>
                    <div className={styles.metricLabel}>Satisfaction</div>
                    <div className={styles.metricValue}>⭐ {metric.satisfactionScore.toFixed(1)}</div>
                    <div className={styles.metricSub}>{metric.reviewCount} reviews</div>
                  </div>
                  <div className={styles.metricItem}>
                    <div className={styles.metricLabel}>Avg Recovery</div>
                    <div className={styles.metricValue}>{metric.averageRecoveryDays.toFixed(0)} days</div>
                  </div>
                  <div className={styles.metricItem}>
                    <div className={styles.metricLabel}>Complication Rate</div>
                    <div className={`${styles.metricValue} ${metric.complicationRate > 5 ? styles.warning : ''}`}>
                      {metric.complicationRate.toFixed(1)}%
                    </div>
                    <div className={styles.metricSub}>
                      {metric.minorComplications} minor, {metric.majorComplications} major
                    </div>
                  </div>
                </div>
                <div className={styles.metricPeriod}>
                  Period: {new Date(metric.periodStart).toLocaleDateString()} - {new Date(metric.periodEnd).toLocaleDateString()}
                </div>
              </div>
            ))}
            {metrics.length === 0 && <div className={styles.empty}>No quality metrics yet</div>}
          </div>
        )}

        {/* Testimonials Tab */}
        {activeTab === 'testimonials' && (
          <div className={styles.testimonialsList}>
            {testimonials.map((test) => (
              <div key={test.id} className={styles.testimonialCard}>
                <div className={styles.testimonialHeader}>
                  <div>
                    <h3>{test.patientName}</h3>
                    <div className={styles.testimonialCountry}>{test.patientCountry}</div>
                  </div>
                  <div className={styles.badges}>
                    <div className={styles.rating}>⭐ {test.rating.toFixed(1)}</div>
                    <span className={`${styles.statusBadge} ${styles[test.status.toLowerCase()]}`}>
                      {test.status}
                    </span>
                    {test.isVerified && <span className={styles.verifiedBadge}>✓ Verified</span>}
                    {test.isFeatured && <span className={styles.featuredBadge}>⭐ Featured</span>}
                  </div>
                </div>
                {test.title && <h4 className={styles.testimonialTitle}>{test.title}</h4>}
                <p className={styles.testimonialContent}>{test.content}</p>
                <div className={styles.testimonialTreatment}>
                  Treatment: {test.treatmentType} 
                  {test.treatmentDate && ` • ${new Date(test.treatmentDate).toLocaleDateString()}`}
                </div>
                {test.status === 'PENDING' && (
                  <div className={styles.testimonialActions}>
                    <button
                      className={styles.approveButton}
                      onClick={() => handleApproveTestimonial(test.id)}
                    >
                      ✓ Approve & Publish
                    </button>
                  </div>
                )}
              </div>
            ))}
            {testimonials.length === 0 && <div className={styles.empty}>No testimonials yet</div>}
          </div>
        )}

        {/* Gallery Tab */}
        {activeTab === 'gallery' && (
          <div className={styles.galleryGrid}>
            {gallery.map((item) => (
              <div key={item.id} className={styles.galleryCard}>
                <div className={styles.galleryImages}>
                  <div className={styles.imageWrapper}>
                    <img src={item.beforePhoto} alt="Before" className={styles.galleryImage} />
                    <div className={styles.imageLabel}>Before</div>
                  </div>
                  <div className={styles.imageWrapper}>
                    <img src={item.afterPhoto} alt="After" className={styles.galleryImage} />
                    <div className={styles.imageLabel}>After</div>
                  </div>
                </div>
                <div className={styles.galleryInfo}>
                  <h4>{item.treatmentType}</h4>
                  {item.daysAfter && <div>{item.daysAfter} days after treatment</div>}
                  {item.description && <p>{item.description}</p>}
                  <div className={styles.galleryStatus}>
                    Status: {item.status}
                    {item.hasConsent && <span className={styles.consentBadge}>✓ Consent</span>}
                  </div>
                </div>
              </div>
            ))}
            {gallery.length === 0 && <div className={styles.empty}>No gallery items yet</div>}
          </div>
        )}

        {/* Staff Tab */}
        {activeTab === 'staff' && (
          <div className={styles.staffGrid}>
            {staff.map((member) => (
              <div key={member.id} className={styles.staffCard}>
                {member.photoUrl && (
                  <img src={member.photoUrl} alt={member.staffName} className={styles.staffPhoto} />
                )}
                <h3>{member.staffName}</h3>
                <div className={styles.staffRole}>{member.staffRole}</div>
                <div className={styles.staffSpecialization}>{member.specialization}</div>
                <div className={styles.staffDegree}>
                  {member.medicalDegree}
                  {member.university && ` • ${member.university}`}
                </div>
                {member.yearsExperience && (
                  <div className={styles.staffExperience}>
                    {member.yearsExperience} years experience
                  </div>
                )}
                {member.certifications && member.certifications.length > 0 && (
                  <div className={styles.staffCertifications}>
                    <strong>Certifications:</strong>
                    {member.certifications.map((cert: any, i: number) => (
                      <div key={i}>• {cert.name}</div>
                    ))}
                  </div>
                )}
                {member.bio && <p className={styles.staffBio}>{member.bio}</p>}
              </div>
            ))}
            {staff.length === 0 && <div className={styles.empty}>No staff credentials yet</div>}
          </div>
        )}
      </div>
    </div>
  );
}

