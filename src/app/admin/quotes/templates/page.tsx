'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import styles from './templates.module.css';

interface QuoteTemplate {
  id: string;
  name: string;
  description?: string;
  category: string;
  procedureName: string;
  currency: string;
  isActive: boolean;
  isDefault: boolean;
  usageCount: number;
  hospital?: {
    id: string;
    name: string;
  };
  packages: Array<{
    id: string;
    name: string;
    tier: string;
    costMin: number;
    costMax: number;
  }>;
  _count: {
    quotes: number;
  };
}

export default function AdminQuoteTemplatesPage() {
  const router = useRouter();
  const [templates, setTemplates] = useState<QuoteTemplate[]>([]);
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({
    category: '',
    hospitalId: '',
    isActive: '',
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
      if (filter.isActive) params.append('isActive', filter.isActive);

      const response = await fetch(`/api/admin/quotes/templates?${params}`);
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
          <h1 className={styles.title}>Quote Templates</h1>
          <p className={styles.subtitle}>Manage quote templates across all hospitals</p>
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
            <option value="CARDIOLOGY">Cardiology</option>
            <option value="ORTHOPEDIC">Orthopedic</option>
            <option value="ONCOLOGY">Oncology</option>
            <option value="COSMETIC">Cosmetic</option>
            <option value="DENTAL">Dental</option>
            <option value="GENERAL">General</option>
          </select>
        </div>

        <div className={styles.filterGroup}>
          <label>Status</label>
          <select
            value={filter.isActive}
            onChange={(e) => setFilter({ ...filter, isActive: e.target.value })}
          >
            <option value="">All</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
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
                  💰 {template.currency}
                </span>
                <span className={styles.metaItem}>
                  📊 {template._count.quotes} quotes
                </span>
              </div>
              {template.packages && template.packages.length > 0 && (
                <div className={styles.packages}>
                  <div className={styles.packagesLabel}>Packages:</div>
                  {template.packages.map((pkg) => (
                    <div key={pkg.id} className={styles.package}>
                      {pkg.name} ({pkg.tier}) - ${pkg.costMin.toLocaleString()} - ${pkg.costMax.toLocaleString()}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className={styles.cardFooter}>
              <button
                className={styles.viewButton}
                onClick={() => router.push(`/admin/quotes/templates/${template.id}`)}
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












