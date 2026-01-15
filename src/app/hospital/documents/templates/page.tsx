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
  version: string;
  usageCount: number;
  lastUsedAt?: string;
  requiresSignature: boolean;
  createdAt: string;
  _count: {
    generatedDocuments: number;
  };
}

export default function DocumentTemplatesPage() {
  const router = useRouter();
  const [templates, setTemplates] = useState<DocumentTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({
    category: '',
    language: '',
    isActive: '',
  });

  const categories = [
    { value: 'PRE_ADMISSION', label: 'Pre-Admission Form' },
    { value: 'CONSENT_FORM', label: 'Consent Form' },
    { value: 'TREATMENT_PLAN', label: 'Treatment Plan' },
    { value: 'COST_BREAKDOWN', label: 'Cost Breakdown' },
    { value: 'DISCHARGE_SUMMARY', label: 'Discharge Summary' },
    { value: 'INSURANCE_CLAIM', label: 'Insurance Claim' },
    { value: 'MEDICAL_CERTIFICATE', label: 'Medical Certificate' },
    { value: 'CUSTOM', label: 'Custom' },
  ];

  const languages = [
    { value: 'en', label: 'English' },
    { value: 'es', label: 'Spanish' },
    { value: 'fr', label: 'French' },
    { value: 'de', label: 'German' },
    { value: 'ar', label: 'Arabic' },
    { value: 'zh', label: 'Chinese' },
    { value: 'hi', label: 'Hindi' },
  ];

  useEffect(() => {
    fetchTemplates();
  }, [filter]);

  const fetchTemplates = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filter.category) params.append('category', filter.category);
      if (filter.language) params.append('language', filter.language);
      if (filter.isActive) params.append('isActive', filter.isActive);

      const response = await fetch(
        `/api/hospital/documents/templates?${params}`
      );
      const data = await response.json();

      if (response.ok) {
        setTemplates(data.templates);
      }
    } catch (error) {
      console.error('Error fetching templates:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (templateId: string) => {
    if (!confirm('Are you sure you want to deactivate this template?')) {
      return;
    }

    try {
      const response = await fetch(
        `/api/hospital/documents/templates/${templateId}`,
        { method: 'DELETE' }
      );

      if (response.ok) {
        fetchTemplates();
      } else {
        alert('Failed to deactivate template');
      }
    } catch (error) {
      console.error('Error deleting template:', error);
    }
  };

  const getCategoryLabel = (value: string) => {
    return categories.find((c) => c.value === value)?.label || value;
  };

  const getLanguageLabel = (value: string) => {
    return languages.find((l) => l.value === value)?.label || value;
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
          <p className={styles.subtitle}>
            Create and manage reusable document templates
          </p>
        </div>
        <button
          className={styles.createButton}
          onClick={() => router.push('/hospital/documents/templates/new')}
        >
          + Create Template
        </button>
      </div>

      {/* Filters */}
      <div className={styles.filters}>
        <div className={styles.filterGroup}>
          <label>Category</label>
          <select
            value={filter.category}
            onChange={(e) => setFilter({ ...filter, category: e.target.value })}
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.filterGroup}>
          <label>Language</label>
          <select
            value={filter.language}
            onChange={(e) => setFilter({ ...filter, language: e.target.value })}
          >
            <option value="">All Languages</option>
            {languages.map((lang) => (
              <option key={lang.value} value={lang.value}>
                {lang.label}
              </option>
            ))}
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
      {templates.length === 0 ? (
        <div className={styles.empty}>
          <p>No templates found</p>
          <button
            className={styles.createButton}
            onClick={() => router.push('/hospital/documents/templates/new')}
          >
            Create Your First Template
          </button>
        </div>
      ) : (
        <div className={styles.grid}>
          {templates.map((template) => (
            <div key={template.id} className={styles.card}>
              <div className={styles.cardHeader}>
                <div>
                  <h3 className={styles.templateName}>{template.name}</h3>
                  <div className={styles.badges}>
                    <span className={`${styles.badge} ${styles.category}`}>
                      {getCategoryLabel(template.category)}
                    </span>
                    <span className={`${styles.badge} ${styles.language}`}>
                      {getLanguageLabel(template.language)}
                    </span>
                    {template.isDefault && (
                      <span className={`${styles.badge} ${styles.default}`}>
                        Default
                      </span>
                    )}
                    {template.requiresSignature && (
                      <span className={`${styles.badge} ${styles.signature}`}>
                        📝 Signature
                      </span>
                    )}
                    {!template.isActive && (
                      <span className={`${styles.badge} ${styles.inactive}`}>
                        Inactive
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className={styles.cardBody}>
                {template.description && (
                  <p className={styles.description}>{template.description}</p>
                )}

                <div className={styles.stats}>
                  <div className={styles.stat}>
                    <div className={styles.statValue}>{template.usageCount}</div>
                    <div className={styles.statLabel}>Times Used</div>
                  </div>
                  <div className={styles.stat}>
                    <div className={styles.statValue}>
                      {template._count.generatedDocuments}
                    </div>
                    <div className={styles.statLabel}>Documents</div>
                  </div>
                  <div className={styles.stat}>
                    <div className={styles.statValue}>{template.version}</div>
                    <div className={styles.statLabel}>Version</div>
                  </div>
                </div>

                {template.lastUsedAt && (
                  <div className={styles.lastUsed}>
                    Last used: {new Date(template.lastUsedAt).toLocaleDateString()}
                  </div>
                )}
              </div>

              <div className={styles.cardFooter}>
                <button
                  className={styles.actionButton}
                  onClick={() =>
                    router.push(`/hospital/documents/templates/${template.id}`)
                  }
                >
                  Edit
                </button>
                <button
                  className={styles.actionButton}
                  onClick={() =>
                    router.push(
                      `/hospital/documents/generate?templateId=${template.id}`
                    )
                  }
                >
                  Generate
                </button>
                <button
                  className={styles.deleteButton}
                  onClick={() => handleDelete(template.id)}
                >
                  Deactivate
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Quick Actions */}
      <div className={styles.quickActions}>
        <h2>Quick Actions</h2>
        <div className={styles.actionsGrid}>
          <button
            className={styles.quickActionCard}
            onClick={() =>
              router.push('/hospital/documents/templates/new?category=PRE_ADMISSION')
            }
          >
            <div className={styles.actionIcon}>📋</div>
            <div className={styles.actionTitle}>Pre-Admission Form</div>
          </button>
          <button
            className={styles.quickActionCard}
            onClick={() =>
              router.push('/hospital/documents/templates/new?category=CONSENT_FORM')
            }
          >
            <div className={styles.actionIcon}>✍️</div>
            <div className={styles.actionTitle}>Consent Form</div>
          </button>
          <button
            className={styles.quickActionCard}
            onClick={() =>
              router.push('/hospital/documents/templates/new?category=COST_BREAKDOWN')
            }
          >
            <div className={styles.actionIcon}>💰</div>
            <div className={styles.actionTitle}>Cost Breakdown</div>
          </button>
          <button
            className={styles.quickActionCard}
            onClick={() =>
              router.push(
                '/hospital/documents/templates/new?category=DISCHARGE_SUMMARY'
              )
            }
          >
            <div className={styles.actionIcon}>📄</div>
            <div className={styles.actionTitle}>Discharge Summary</div>
          </button>
        </div>
      </div>
    </div>
  );
}

