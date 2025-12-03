'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import styles from './templates.module.css';

interface QuotePackage {
  id: string;
  name: string;
  tier: string;
  costMin: number;
  costMax: number;
  isRecommended: boolean;
  badge?: string;
}

interface QuoteTemplate {
    id: string;
    name: string;
  description?: string;
  category: string;
        procedureName: string;
        currency: string;
  isActive: boolean;
  isDefault: boolean;
  approvalStatus: string;
  usageCount: number;
  lastUsedAt?: string;
  packages: QuotePackage[];
    createdAt: string;
    updatedAt: string;
}

export default function QuoteTemplatesPage() {
    const router = useRouter();
    const [templates, setTemplates] = useState<QuoteTemplate[]>([]);
    const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({
    category: '',
    isActive: '',
    approvalStatus: '',
  });

    useEffect(() => {
            fetchTemplates();
  }, [filter]);

    const fetchTemplates = async () => {
    try {
        setLoading(true);
      const params = new URLSearchParams();
      if (filter.category) params.append('category', filter.category);
      if (filter.isActive) params.append('isActive', filter.isActive);
      if (filter.approvalStatus) params.append('approvalStatus', filter.approvalStatus);

      const response = await fetch(`/api/hospital/quotes/templates?${params}`);
      const data = await response.json();

      if (response.ok) {
        setTemplates(data.templates);
      } else {
        console.error('Failed to fetch templates:', data.error);
            }
        } catch (error) {
            console.error('Error fetching templates:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteTemplate = async (templateId: string) => {
        if (!confirm('Are you sure you want to delete this template?')) {
            return;
        }

        try {
      const response = await fetch(`/api/hospital/quotes/templates/${templateId}`, {
                method: 'DELETE',
            });

      if (response.ok) {
        fetchTemplates();
            } else {
                alert('Failed to delete template');
            }
        } catch (error) {
            console.error('Error deleting template:', error);
      alert('Error deleting template');
    }
  };

  const categories = [
    'CARDIOLOGY',
    'ORTHOPEDIC',
    'ONCOLOGY',
    'NEUROLOGY',
    'COSMETIC',
    'DENTAL',
    'FERTILITY',
    'GENERAL',
  ];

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
          <p className={styles.subtitle}>
            Create reusable templates to generate quotes faster
          </p>
                    </div>
                    <button
          className={styles.createButton}
          onClick={() => router.push('/hospital/quotes/templates/new')}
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
              <option key={cat} value={cat}>
                {cat}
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

        <div className={styles.filterGroup}>
          <label>Approval</label>
          <select
            value={filter.approvalStatus}
            onChange={(e) =>
              setFilter({ ...filter, approvalStatus: e.target.value })
            }
          >
            <option value="">All</option>
            <option value="DRAFT">Draft</option>
            <option value="PENDING_APPROVAL">Pending Approval</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>
                                        </div>
                                    </div>

      {/* Templates Grid */}
      {templates.length === 0 ? (
        <div className={styles.empty}>
          <p>No templates found</p>
                                                <button
            className={styles.createButton}
            onClick={() => router.push('/hospital/quotes/templates/new')}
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
                    <span className={`${styles.badge} ${styles[template.category.toLowerCase()]}`}>
                      {template.category}
                    </span>
                    {template.isDefault && (
                      <span className={`${styles.badge} ${styles.default}`}>
                        Default
                      </span>
                    )}
                    <span
                      className={`${styles.badge} ${
                        template.approvalStatus === 'APPROVED'
                          ? styles.approved
                          : template.approvalStatus === 'REJECTED'
                          ? styles.rejected
                          : styles.pending
                      }`}
                    >
                      {template.approvalStatus}
                    </span>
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

                <div className={styles.details}>
                  <div className={styles.detailItem}>
                    <strong>Procedure:</strong> {template.procedureName}
                                </div>
                  <div className={styles.detailItem}>
                    <strong>Currency:</strong> {template.currency}
                                    </div>
                  <div className={styles.detailItem}>
                    <strong>Packages:</strong> {template.packages.length}
                                        </div>
                  <div className={styles.detailItem}>
                    <strong>Used:</strong> {template.usageCount} times
                                        </div>
                                    </div>

                {template.packages.length > 0 && (
                  <div className={styles.packages}>
                    <div className={styles.packagesLabel}>Packages:</div>
                    <div className={styles.packagesList}>
                      {template.packages.map((pkg) => (
                        <div key={pkg.id} className={styles.packageChip}>
                          {pkg.name}
                          {pkg.isRecommended && ' ⭐'}
                                        </div>
                      ))}
                                        </div>
                                    </div>
                )}
                                    </div>

              <div className={styles.cardFooter}>
                <button
                  className={styles.actionButton}
                  onClick={() =>
                    router.push(`/hospital/quotes/templates/${template.id}`)
                  }
                >
                  View / Edit
                </button>
                                        <button
                  className={styles.actionButton}
                  onClick={() =>
                    router.push(`/hospital/quotes/templates/${template.id}/use`)
                  }
                >
                  Use Template
                                        </button>
                                        <button
                  className={styles.deleteButton}
                  onClick={() => handleDeleteTemplate(template.id)}
                >
                  Delete
                                        </button>
                                    </div>
                                </div>
          ))}
                    </div>
                )}
            </div>
    );
}
