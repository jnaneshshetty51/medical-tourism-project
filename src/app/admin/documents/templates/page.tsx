'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import styles from './templates.module.css';

interface DocumentTemplate {
  id: string;
  name: string;
  description?: string;
  category: string;
  language: string;
  isActive: boolean;
  isDefault: boolean;
  usageCount: number;
  hospital?: {
    id: string;
    name: string;
  };
  _count: {
    generatedDocuments: number;
  };
}

export default function AdminDocumentTemplatesPage() {
  const router = useRouter();
  const [templates, setTemplates] = useState<DocumentTemplate[]>([]);
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({
    category: '',
    hospitalId: '',
    language: '',
  });

  useEffect(() => {
    fetchHospitals();
    fetchTemplates();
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

  const fetchTemplates = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filter.category) params.append('category', filter.category);
      if (filter.hospitalId) params.append('hospitalId', filter.hospitalId);
      if (filter.language) params.append('language', filter.language);

      const response = await fetch(`/api/admin/documents/templates?${params}`);
      const data = await response.json();

      if (response.ok) {
        setTemplates(data.templates || []);
      }
    } catch (error) {
      console.error('Error fetching templates:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>Loading templates...</div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Document Templates</h1>
          <p className={styles.subtitle}>Manage document templates across all hospitals</p>
        </div>
      </div>

      {/* Filters */}
      <div className={styles.filters}>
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
          <label>Category</label>
          <select
            value={filter.category}
            onChange={(e) => setFilter({ ...filter, category: e.target.value })}
          >
            <option value="">All Categories</option>
            <option value="PRE_ADMISSION">Pre-Admission</option>
            <option value="CONSENT_FORM">Consent Form</option>
            <option value="TREATMENT_PLAN">Treatment Plan</option>
            <option value="COST_BREAKDOWN">Cost Breakdown</option>
            <option value="DISCHARGE_SUMMARY">Discharge Summary</option>
            <option value="INSURANCE_CLAIM">Insurance Claim</option>
            <option value="MEDICAL_CERTIFICATE">Medical Certificate</option>
          </select>
        </div>

        <div className={styles.filterGroup}>
          <label>Language</label>
          <select
            value={filter.language}
            onChange={(e) => setFilter({ ...filter, language: e.target.value })}
          >
            <option value="">All Languages</option>
            <option value="en">English</option>
            <option value="es">Spanish</option>
            <option value="fr">French</option>
            <option value="ar">Arabic</option>
            <option value="zh">Chinese</option>
          </select>
        </div>
      </div>

      {/* Templates Grid */}
      <div className={styles.grid}>
        {templates.map((template) => (
          <div key={template.id} className={styles.card}>
            <div className={styles.cardHeader}>
              <div>
                <h3 className={styles.cardTitle}>{template.name}</h3>
                <p className={styles.cardSubtitle}>
                  {template.hospital?.name || 'Unknown Hospital'}
                </p>
              </div>
              {template.isDefault && (
                <span className={styles.badge}>Default</span>
              )}
            </div>
            <div className={styles.cardBody}>
              <div className={styles.meta}>
                <span className={styles.metaItem}>
                  📋 {template.category}
                </span>
                <span className={styles.metaItem}>
                  🌐 {template.language.toUpperCase()}
                </span>
                <span className={styles.metaItem}>
                  📊 {template._count.generatedDocuments} generated
                </span>
              </div>
              {template.description && (
                <p className={styles.description}>{template.description}</p>
              )}
            </div>
            <div className={styles.cardFooter}>
              <button
                className={styles.viewButton}
                onClick={() => router.push(`/admin/documents/templates/${template.id}`)}
              >
                View Details
              </button>
            </div>
          </div>
        ))}
      </div>

      {templates.length === 0 && !loading && (
        <div className={styles.empty}>
          <p>No templates found</p>
        </div>
      )}
    </div>
  );
}












