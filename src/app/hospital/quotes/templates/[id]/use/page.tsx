'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import styles from './use.module.css';

interface Package {
  id: string;
  name: string;
  tier: string;
  description?: string;
  costMin: number;
  costMax: number;
  inclusions: string[];
  exclusions: string[];
  additionalBenefits: string[];
  isRecommended: boolean;
  badge?: string;
  color?: string;
  discountPercent?: number;
  savingsText?: string;
}

interface Template {
  id: string;
  name: string;
  description?: string;
  category: string;
  procedureName: string;
  currency: string;
  hospitalStayDays?: number;
  totalStayDays?: number;
  roomType?: string;
  inclusions: string[];
  exclusions: string[];
  notes?: string;
  termsAndConditions?: string;
  packages: Package[];
}

interface Case {
  id: string;
  patient: {
    name: string;
    email: string;
  };
  treatmentType?: string;
  destinationCity?: string;
  status: string;
}

export default function UseTemplatePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const router = useRouter();
  const [template, setTemplate] = useState<Template | null>(null);
  const [cases, setCases] = useState<Case[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [selectedCase, setSelectedCase] = useState('');
  const [selectedPackage, setSelectedPackage] = useState('');
  const [customizations, setCustomizations] = useState({
    procedureName: '',
    costMin: '',
    costMax: '',
    notes: '',
  });

  useEffect(() => {
    fetchTemplate();
    fetchCases();
  }, []);

  const fetchTemplate = async () => {
    try {
      const response = await fetch(
        `/api/hospital/quotes/templates/${resolvedParams.id}`
      );
      const data = await response.json();

      if (response.ok) {
        setTemplate(data.template);
        setCustomizations({
          procedureName: data.template.procedureName,
          costMin: '',
          costMax: '',
          notes: data.template.notes || '',
        });
      }
    } catch (error) {
      console.error('Error fetching template:', error);
    }
  };

  const fetchCases = async () => {
    try {
      const response = await fetch('/api/hospital/cases');
      const data = await response.json();

      if (response.ok) {
        setCases(data.cases || []);
      }
    } catch (error) {
      console.error('Error fetching cases:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateQuote = async () => {
    if (!selectedCase) {
      alert('Please select a case');
      return;
    }

    setGenerating(true);

    try {
      const payload: any = {
        caseId: selectedCase,
        packageId: selectedPackage || undefined,
        customizations: {
          procedureName: customizations.procedureName,
          notes: customizations.notes,
        },
      };

      // If no package selected, use manual pricing
      if (!selectedPackage && customizations.costMin && customizations.costMax) {
        payload.customizations.costMin = parseFloat(customizations.costMin);
        payload.customizations.costMax = parseFloat(customizations.costMax);
      }

      const response = await fetch(
        `/api/hospital/quotes/templates/${resolvedParams.id}/generate`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (response.ok) {
        alert('Quote generated successfully!');
        router.push(`/hospital/cases/${selectedCase}`);
      } else {
        alert(data.error || 'Failed to generate quote');
      }
    } catch (error) {
      console.error('Error generating quote:', error);
      alert('Error generating quote');
    } finally {
      setGenerating(false);
    }
  };

  const handlePackageSelect = (packageId: string) => {
    setSelectedPackage(packageId);
    // Clear manual pricing when package is selected
    if (packageId) {
      setCustomizations({
        ...customizations,
        costMin: '',
        costMax: '',
      });
    }
  };

  if (loading || !template) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>Loading...</div>
      </div>
    );
  }

  const selectedPkg = template.packages.find((pkg) => pkg.id === selectedPackage);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Generate Quote from Template</h1>
          <p className={styles.subtitle}>{template.name}</p>
        </div>
        <button className={styles.backButton} onClick={() => router.back()}>
          ← Back
        </button>
      </div>

      <div className={styles.content}>
        {/* Select Case */}
        <div className={styles.section}>
          <h2>1. Select Case</h2>
          <select
            value={selectedCase}
            onChange={(e) => setSelectedCase(e.target.value)}
            className={styles.select}
          >
            <option value="">-- Select a case --</option>
            {cases.map((c) => (
              <option key={c.id} value={c.id}>
                {c.patient.name} - {c.treatmentType || 'No treatment'} (
                {c.status})
              </option>
            ))}
          </select>
        </div>

        {/* Select Package */}
        {template.packages.length > 0 && (
          <div className={styles.section}>
            <h2>2. Select Package (Optional)</h2>
            <div className={styles.packagesGrid}>
              {template.packages.map((pkg) => (
                <div
                  key={pkg.id}
                  className={`${styles.packageCard} ${
                    selectedPackage === pkg.id ? styles.selected : ''
                  } ${pkg.isRecommended ? styles.recommended : ''}`}
                  onClick={() => handlePackageSelect(pkg.id)}
                >
                  {pkg.badge && <div className={styles.packageBadge}>{pkg.badge}</div>}
                  <h3>{pkg.name}</h3>
                  <p className={styles.tier}>{pkg.tier}</p>
                  <div className={styles.pricing}>
                    <span className={styles.currency}>{template.currency}</span>
                    <span className={styles.price}>
                      {pkg.costMin.toLocaleString()} - {pkg.costMax.toLocaleString()}
                    </span>
                  </div>
                  {pkg.savingsText && (
                    <div className={styles.savings}>{pkg.savingsText}</div>
                  )}
                  {pkg.description && (
                    <p className={styles.packageDescription}>{pkg.description}</p>
                  )}
                  {pkg.inclusions.length > 0 && (
                    <div className={styles.features}>
                      <strong>Includes:</strong>
                      <ul>
                        {pkg.inclusions.slice(0, 3).map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                        {pkg.inclusions.length > 3 && (
                          <li>+ {pkg.inclusions.length - 3} more...</li>
                        )}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Customizations */}
        <div className={styles.section}>
          <h2>3. Customize Quote (Optional)</h2>

          <div className={styles.formGroup}>
            <label>Procedure Name</label>
            <input
              type="text"
              value={customizations.procedureName}
              onChange={(e) =>
                setCustomizations({
                  ...customizations,
                  procedureName: e.target.value,
                })
              }
            />
          </div>

          {!selectedPackage && (
            <>
              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label>Minimum Cost ({template.currency})</label>
                  <input
                    type="number"
                    value={customizations.costMin}
                    onChange={(e) =>
                      setCustomizations({
                        ...customizations,
                        costMin: e.target.value,
                      })
                    }
                    placeholder="Enter minimum cost"
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Maximum Cost ({template.currency})</label>
                  <input
                    type="number"
                    value={customizations.costMax}
                    onChange={(e) =>
                      setCustomizations({
                        ...customizations,
                        costMax: e.target.value,
                      })
                    }
                    placeholder="Enter maximum cost"
                  />
                </div>
              </div>
            </>
          )}

          <div className={styles.formGroup}>
            <label>Additional Notes</label>
            <textarea
              value={customizations.notes}
              onChange={(e) =>
                setCustomizations({
                  ...customizations,
                  notes: e.target.value,
                })
              }
              rows={4}
              placeholder="Add any case-specific notes..."
            />
          </div>
        </div>

        {/* Preview */}
        <div className={styles.section}>
          <h2>4. Quote Preview</h2>
          <div className={styles.preview}>
            <div className={styles.previewRow}>
              <strong>Procedure:</strong>
              <span>{customizations.procedureName}</span>
            </div>
            <div className={styles.previewRow}>
              <strong>Cost Range:</strong>
              <span>
                {template.currency}{' '}
                {selectedPkg
                  ? `${selectedPkg.costMin.toLocaleString()} - ${selectedPkg.costMax.toLocaleString()}`
                  : customizations.costMin && customizations.costMax
                  ? `${parseFloat(customizations.costMin).toLocaleString()} - ${parseFloat(
                      customizations.costMax
                    ).toLocaleString()}`
                  : 'Not specified'}
              </span>
            </div>
            {selectedPkg && (
              <div className={styles.previewRow}>
                <strong>Package:</strong>
                <span>{selectedPkg.name}</span>
              </div>
            )}
            {template.hospitalStayDays && (
              <div className={styles.previewRow}>
                <strong>Hospital Stay:</strong>
                <span>{template.hospitalStayDays} days</span>
              </div>
            )}
            {template.totalStayDays && (
              <div className={styles.previewRow}>
                <strong>Total Stay:</strong>
                <span>{template.totalStayDays} days</span>
              </div>
            )}
            {template.roomType && (
              <div className={styles.previewRow}>
                <strong>Room Type:</strong>
                <span>{template.roomType}</span>
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className={styles.actions}>
          <button
            className={styles.cancelButton}
            onClick={() => router.back()}
            disabled={generating}
          >
            Cancel
          </button>
          <button
            className={styles.generateButton}
            onClick={handleGenerateQuote}
            disabled={!selectedCase || generating}
          >
            {generating ? 'Generating...' : '✨ Generate Quote'}
          </button>
        </div>
      </div>
    </div>
  );
}

