'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from './form.module.css';

interface Package {
  id?: string;
  name: string;
  tier: string;
  description: string;
  costMin: number;
  costMax: number;
  inclusions: string[];
  exclusions: string[];
  additionalBenefits: string[];
  isRecommended: boolean;
  displayOrder: number;
  badge: string;
  color: string;
  discountPercent: number;
  savingsText: string;
}

export default function NewTemplatePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'basic' | 'packages'>('basic');

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'GENERAL',
    procedureName: '',
    currency: 'USD',
    hospitalStayDays: '',
    totalStayDays: '',
    roomType: '',
    inclusions: [] as string[],
    exclusions: [] as string[],
    notes: '',
    termsAndConditions: '',
    isDefault: false,
    isPublic: true,
  });

  const [packages, setPackages] = useState<Package[]>([]);
  const [currentInclusion, setCurrentInclusion] = useState('');
  const [currentExclusion, setCurrentExclusion] = useState('');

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

  const packageTiers = [
    { value: 'BASIC', label: 'Basic', color: '#6c757d' },
    { value: 'STANDARD', label: 'Standard', color: '#0d6efd' },
    { value: 'PREMIUM', label: 'Premium', color: '#ffc107' },
    { value: 'LUXURY', label: 'Luxury', color: '#dc3545' },
  ];

  const handleAddInclusion = () => {
    if (currentInclusion.trim()) {
      setFormData({
        ...formData,
        inclusions: [...formData.inclusions, currentInclusion.trim()],
      });
      setCurrentInclusion('');
    }
  };

  const handleRemoveInclusion = (index: number) => {
    setFormData({
      ...formData,
      inclusions: formData.inclusions.filter((_, i) => i !== index),
    });
  };

  const handleAddExclusion = () => {
    if (currentExclusion.trim()) {
      setFormData({
        ...formData,
        exclusions: [...formData.exclusions, currentExclusion.trim()],
      });
      setCurrentExclusion('');
    }
  };

  const handleRemoveExclusion = (index: number) => {
    setFormData({
      ...formData,
      exclusions: formData.exclusions.filter((_, i) => i !== index),
    });
  };

  const handleAddPackage = () => {
    const newPackage: Package = {
      name: '',
      tier: 'STANDARD',
      description: '',
      costMin: 0,
      costMax: 0,
      inclusions: [],
      exclusions: [],
      additionalBenefits: [],
      isRecommended: false,
      displayOrder: packages.length,
      badge: '',
      color: '#0d6efd',
      discountPercent: 0,
      savingsText: '',
    };
    setPackages([...packages, newPackage]);
  };

  const handleRemovePackage = (index: number) => {
    setPackages(packages.filter((_, i) => i !== index));
  };

  const handlePackageChange = (index: number, field: keyof Package, value: any) => {
    const updated = [...packages];
    updated[index] = { ...updated[index], [field]: value };
    setPackages(updated);
  };

  const handleAddPackageInclusion = (pkgIndex: number, item: string) => {
    if (item.trim()) {
      const updated = [...packages];
      updated[pkgIndex].inclusions.push(item.trim());
      setPackages(updated);
    }
  };

  const handleRemovePackageInclusion = (pkgIndex: number, itemIndex: number) => {
    const updated = [...packages];
    updated[pkgIndex].inclusions = updated[pkgIndex].inclusions.filter(
      (_, i) => i !== itemIndex
    );
    setPackages(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/hospital/quotes/templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          hospitalStayDays: formData.hospitalStayDays
            ? parseInt(formData.hospitalStayDays)
            : null,
          totalStayDays: formData.totalStayDays
            ? parseInt(formData.totalStayDays)
            : null,
          packages,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert('Template created successfully!');
        router.push('/hospital/quotes/templates');
      } else {
        alert(data.error || 'Failed to create template');
      }
    } catch (error) {
      console.error('Error creating template:', error);
      alert('Error creating template');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Create Quote Template</h1>
        <button
          type="button"
          className={styles.backButton}
          onClick={() => router.back()}
        >
          ← Back
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Tabs */}
        <div className={styles.tabs}>
          <button
            type="button"
            className={`${styles.tab} ${activeTab === 'basic' ? styles.activeTab : ''}`}
            onClick={() => setActiveTab('basic')}
          >
            Basic Information
          </button>
          <button
            type="button"
            className={`${styles.tab} ${activeTab === 'packages' ? styles.activeTab : ''}`}
            onClick={() => setActiveTab('packages')}
          >
            Packages ({packages.length})
          </button>
        </div>

        {/* Basic Information Tab */}
        {activeTab === 'basic' && (
          <div className={styles.section}>
            <div className={styles.formGrid}>
              <div className={styles.formGroup}>
                <label>
                  Template Name <span className={styles.required}>*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="e.g., Cardiac Bypass Surgery - Standard Package"
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>
                  Category <span className={styles.required}>*</span>
                </label>
                <select
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({ ...formData, category: e.target.value })
                  }
                  required
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.formGroup}>
                <label>
                  Procedure Name <span className={styles.required}>*</span>
                </label>
                <input
                  type="text"
                  value={formData.procedureName}
                  onChange={(e) =>
                    setFormData({ ...formData, procedureName: e.target.value })
                  }
                  placeholder="e.g., Coronary Artery Bypass Grafting (CABG)"
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>Currency</label>
                <select
                  value={formData.currency}
                  onChange={(e) =>
                    setFormData({ ...formData, currency: e.target.value })
                  }
                >
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="INR">INR</option>
                  <option value="GBP">GBP</option>
                </select>
              </div>

              <div className={styles.formGroup}>
                <label>Hospital Stay (days)</label>
                <input
                  type="number"
                  value={formData.hospitalStayDays}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      hospitalStayDays: e.target.value,
                    })
                  }
                  min="0"
                />
              </div>

              <div className={styles.formGroup}>
                <label>Total Stay (days)</label>
                <input
                  type="number"
                  value={formData.totalStayDays}
                  onChange={(e) =>
                    setFormData({ ...formData, totalStayDays: e.target.value })
                  }
                  min="0"
                />
              </div>

              <div className={styles.formGroup}>
                <label>Room Type</label>
                <input
                  type="text"
                  value={formData.roomType}
                  onChange={(e) =>
                    setFormData({ ...formData, roomType: e.target.value })
                  }
                  placeholder="e.g., Private AC Room"
                />
              </div>

              <div className={styles.formGroup} style={{ gridColumn: '1 / -1' }}>
                <label>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  rows={3}
                  placeholder="Brief description of this template..."
                />
              </div>
            </div>

            {/* Inclusions */}
            <div className={styles.listSection}>
              <label>Inclusions</label>
              <div className={styles.addItem}>
                <input
                  type="text"
                  value={currentInclusion}
                  onChange={(e) => setCurrentInclusion(e.target.value)}
                  placeholder="Add inclusion item..."
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddInclusion();
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={handleAddInclusion}
                  className={styles.addButton}
                >
                  + Add
                </button>
              </div>
              <div className={styles.itemList}>
                {formData.inclusions.map((item, index) => (
                  <div key={index} className={styles.item}>
                    <span>✓ {item}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveInclusion(index)}
                      className={styles.removeButton}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Exclusions */}
            <div className={styles.listSection}>
              <label>Exclusions</label>
              <div className={styles.addItem}>
                <input
                  type="text"
                  value={currentExclusion}
                  onChange={(e) => setCurrentExclusion(e.target.value)}
                  placeholder="Add exclusion item..."
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddExclusion();
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={handleAddExclusion}
                  className={styles.addButton}
                >
                  + Add
                </button>
              </div>
              <div className={styles.itemList}>
                {formData.exclusions.map((item, index) => (
                  <div key={index} className={styles.item}>
                    <span>✗ {item}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveExclusion(index)}
                      className={styles.removeButton}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Notes */}
            <div className={styles.formGroup}>
              <label>Notes</label>
              <textarea
                value={formData.notes}
                onChange={(e) =>
                  setFormData({ ...formData, notes: e.target.value })
                }
                rows={4}
                placeholder="Additional notes for this template..."
              />
            </div>

            {/* Terms */}
            <div className={styles.formGroup}>
              <label>Terms & Conditions</label>
              <textarea
                value={formData.termsAndConditions}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    termsAndConditions: e.target.value,
                  })
                }
                rows={4}
                placeholder="Terms and conditions..."
              />
            </div>

            {/* Settings */}
            <div className={styles.checkboxGroup}>
              <label>
                <input
                  type="checkbox"
                  checked={formData.isDefault}
                  onChange={(e) =>
                    setFormData({ ...formData, isDefault: e.target.checked })
                  }
                />
                <span>Set as default template for this category</span>
              </label>

              <label>
                <input
                  type="checkbox"
                  checked={formData.isPublic}
                  onChange={(e) =>
                    setFormData({ ...formData, isPublic: e.target.checked })
                  }
                />
                <span>Share with all team members</span>
              </label>
            </div>
          </div>
        )}

        {/* Packages Tab */}
        {activeTab === 'packages' && (
          <div className={styles.section}>
            <div className={styles.packagesHeader}>
              <h2>Package Pricing Tiers</h2>
              <button
                type="button"
                onClick={handleAddPackage}
                className={styles.addPackageButton}
              >
                + Add Package
              </button>
            </div>

            {packages.length === 0 ? (
              <div className={styles.emptyPackages}>
                <p>No packages added yet</p>
                <p className={styles.hint}>
                  Add package tiers like Bronze, Silver, Gold, or Platinum to give
                  patients multiple options
                </p>
              </div>
            ) : (
              <div className={styles.packagesList}>
                {packages.map((pkg, pkgIndex) => (
                  <div key={pkgIndex} className={styles.packageCard}>
                    <div className={styles.packageHeader}>
                      <h3>Package {pkgIndex + 1}</h3>
                      <button
                        type="button"
                        onClick={() => handleRemovePackage(pkgIndex)}
                        className={styles.removePackageButton}
                      >
                        Remove
                      </button>
                    </div>

                    <div className={styles.packageForm}>
                      <div className={styles.formRow}>
                        <div className={styles.formGroup}>
                          <label>Package Name *</label>
                          <input
                            type="text"
                            value={pkg.name}
                            onChange={(e) =>
                              handlePackageChange(pkgIndex, 'name', e.target.value)
                            }
                            placeholder="e.g., Bronze / Silver / Gold / Platinum"
                            required
                          />
                        </div>

                        <div className={styles.formGroup}>
                          <label>Tier</label>
                          <select
                            value={pkg.tier}
                            onChange={(e) =>
                              handlePackageChange(pkgIndex, 'tier', e.target.value)
                            }
                          >
                            {packageTiers.map((tier) => (
                              <option key={tier.value} value={tier.value}>
                                {tier.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className={styles.formRow}>
                        <div className={styles.formGroup}>
                          <label>Minimum Cost *</label>
                          <input
                            type="number"
                            value={pkg.costMin}
                            onChange={(e) =>
                              handlePackageChange(
                                pkgIndex,
                                'costMin',
                                parseFloat(e.target.value) || 0
                              )
                            }
                            min="0"
                            required
                          />
                        </div>

                        <div className={styles.formGroup}>
                          <label>Maximum Cost *</label>
                          <input
                            type="number"
                            value={pkg.costMax}
                            onChange={(e) =>
                              handlePackageChange(
                                pkgIndex,
                                'costMax',
                                parseFloat(e.target.value) || 0
                              )
                            }
                            min="0"
                            required
                          />
                        </div>
                      </div>

                      <div className={styles.formGroup}>
                        <label>Description</label>
                        <textarea
                          value={pkg.description}
                          onChange={(e) =>
                            handlePackageChange(
                              pkgIndex,
                              'description',
                              e.target.value
                            )
                          }
                          rows={2}
                          placeholder="Package description..."
                        />
                      </div>

                      <div className={styles.formRow}>
                        <div className={styles.formGroup}>
                          <label>Badge (e.g., "Most Popular")</label>
                          <input
                            type="text"
                            value={pkg.badge}
                            onChange={(e) =>
                              handlePackageChange(pkgIndex, 'badge', e.target.value)
                            }
                          />
                        </div>

                        <div className={styles.formGroup}>
                          <label>Display Order</label>
                          <input
                            type="number"
                            value={pkg.displayOrder}
                            onChange={(e) =>
                              handlePackageChange(
                                pkgIndex,
                                'displayOrder',
                                parseInt(e.target.value) || 0
                              )
                            }
                            min="0"
                          />
                        </div>
                      </div>

                      <div className={styles.formRow}>
                        <div className={styles.formGroup}>
                          <label>Discount (%)</label>
                          <input
                            type="number"
                            value={pkg.discountPercent}
                            onChange={(e) =>
                              handlePackageChange(
                                pkgIndex,
                                'discountPercent',
                                parseFloat(e.target.value) || 0
                              )
                            }
                            min="0"
                            max="100"
                            step="0.1"
                          />
                        </div>

                        <div className={styles.formGroup}>
                          <label>Savings Text</label>
                          <input
                            type="text"
                            value={pkg.savingsText}
                            onChange={(e) =>
                              handlePackageChange(
                                pkgIndex,
                                'savingsText',
                                e.target.value
                              )
                            }
                            placeholder="e.g., Save $500"
                          />
                        </div>
                      </div>

                      <div className={styles.checkboxGroup}>
                        <label>
                          <input
                            type="checkbox"
                            checked={pkg.isRecommended}
                            onChange={(e) =>
                              handlePackageChange(
                                pkgIndex,
                                'isRecommended',
                                e.target.checked
                              )
                            }
                          />
                          <span>Recommended package</span>
                        </label>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Form Actions */}
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.cancelButton}
            onClick={() => router.back()}
          >
            Cancel
          </button>
          <button type="submit" className={styles.submitButton} disabled={loading}>
            {loading ? 'Creating...' : 'Create Template'}
          </button>
        </div>
      </form>
    </div>
  );
}

