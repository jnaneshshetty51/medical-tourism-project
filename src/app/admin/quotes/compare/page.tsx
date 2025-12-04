'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import styles from './compare.module.css';

interface QuoteOption {
  id?: string;
  tier: string;
  packageName: string;
  costMin: number;
  costMax: number;
  currency: string;
  hospitalStayDays?: number;
  inclusions?: string[];
  exclusions?: string[];
  highlights?: string[];
  isRecommended?: boolean;
  badge?: string;
  badgeColor?: string;
  discountPercent?: number;
  originalPrice?: number;
}

interface Case {
  id: string;
  patient: {
    name: string;
    email: string;
  };
  treatmentType?: string;
}

export default function AdminComparativeQuotesPage() {
  const router = useRouter();
  const [cases, setCases] = useState<Case[]>([]);
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [selectedCase, setSelectedCase] = useState('');
  const [selectedHospital, setSelectedHospital] = useState('');
  const [quoteOptions, setQuoteOptions] = useState<QuoteOption[]>([
    { tier: 'BASIC', packageName: 'Basic', costMin: 0, costMax: 0, currency: 'USD' },
    { tier: 'STANDARD', packageName: 'Standard', costMin: 0, costMax: 0, currency: 'USD' },
    { tier: 'PREMIUM', packageName: 'Premium', costMin: 0, costMax: 0, currency: 'USD' },
  ]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchCases();
    fetchHospitals();
  }, []);

  const fetchCases = async () => {
    try {
      const response = await fetch('/api/admin/cases');
      const data = await response.json();
      if (response.ok) {
        setCases(data.cases || []);
      }
    } catch (error) {
      console.error('Error fetching cases:', error);
    }
  };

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

  const handleQuoteOptionChange = (index: number, field: string, value: any) => {
    const updated = [...quoteOptions];
    updated[index] = { ...updated[index], [field]: value };
    setQuoteOptions(updated);
  };

  const addQuoteOption = () => {
    setQuoteOptions([
      ...quoteOptions,
      { tier: 'LUXURY', packageName: 'Luxury', costMin: 0, costMax: 0, currency: 'USD' },
    ]);
  };

  const removeQuoteOption = (index: number) => {
    if (quoteOptions.length > 1) {
      setQuoteOptions(quoteOptions.filter((_, i) => i !== index));
    }
  };

  const generateComparativeQuotes = async () => {
    if (!selectedCase || !selectedHospital) {
      alert('Please select a case and hospital');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`/api/admin/quotes/compare`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          caseId: selectedCase,
          hospitalId: selectedHospital,
          quotes: quoteOptions.map((q, index) => ({
            ...q,
            displayOrder: index,
            comparisonKey: `comparison_${selectedCase}_${Date.now()}`,
          })),
        }),
      });

      const data = await response.json();
      if (response.ok) {
        alert('Comparative quotes created successfully!');
        router.push(`/admin/cases/${selectedCase}`);
      } else {
        alert(data.error || 'Failed to create quotes');
      }
    } catch (error) {
      console.error('Error creating quotes:', error);
      alert('Failed to create quotes');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Comparative Quote Builder</h1>
          <p className={styles.subtitle}>Create multi-tier quotes for better conversion</p>
        </div>
      </div>

      <div className={styles.form}>
        <div className={styles.formGroup}>
          <label>Select Case</label>
          <select
            value={selectedCase}
            onChange={(e) => setSelectedCase(e.target.value)}
          >
            <option value="">Choose a case...</option>
            {cases.map((c) => (
              <option key={c.id} value={c.id}>
                {c.patient.name} - {c.treatmentType || 'No treatment'}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.formGroup}>
          <label>Select Hospital</label>
          <select
            value={selectedHospital}
            onChange={(e) => setSelectedHospital(e.target.value)}
          >
            <option value="">Choose a hospital...</option>
            {hospitals.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.quotesSection}>
          <div className={styles.sectionHeader}>
            <h2>Quote Options</h2>
            <button onClick={addQuoteOption} className={styles.addButton}>
              + Add Option
            </button>
          </div>

          <div className={styles.quotesGrid}>
            {quoteOptions.map((option, index) => (
              <div key={index} className={styles.quoteCard}>
                <div className={styles.cardHeader}>
                  <h3>Option {index + 1}</h3>
                  {quoteOptions.length > 1 && (
                    <button
                      onClick={() => removeQuoteOption(index)}
                      className={styles.removeButton}
                    >
                      ×
                    </button>
                  )}
                </div>

                <div className={styles.formFields}>
                  <div className={styles.fieldRow}>
                    <div className={styles.field}>
                      <label>Tier</label>
                      <select
                        value={option.tier}
                        onChange={(e) =>
                          handleQuoteOptionChange(index, 'tier', e.target.value)
                        }
                      >
                        <option value="BASIC">Basic</option>
                        <option value="STANDARD">Standard</option>
                        <option value="PREMIUM">Premium</option>
                        <option value="LUXURY">Luxury</option>
                      </select>
                    </div>

                    <div className={styles.field}>
                      <label>Package Name</label>
                      <input
                        type="text"
                        value={option.packageName}
                        onChange={(e) =>
                          handleQuoteOptionChange(index, 'packageName', e.target.value)
                        }
                        placeholder="e.g., Bronze, Silver, Gold"
                      />
                    </div>
                  </div>

                  <div className={styles.fieldRow}>
                    <div className={styles.field}>
                      <label>Min Cost</label>
                      <input
                        type="number"
                        value={option.costMin}
                        onChange={(e) =>
                          handleQuoteOptionChange(index, 'costMin', parseFloat(e.target.value) || 0)
                        }
                      />
                    </div>

                    <div className={styles.field}>
                      <label>Max Cost</label>
                      <input
                        type="number"
                        value={option.costMax}
                        onChange={(e) =>
                          handleQuoteOptionChange(index, 'costMax', parseFloat(e.target.value) || 0)
                        }
                      />
                    </div>

                    <div className={styles.field}>
                      <label>Currency</label>
                      <select
                        value={option.currency}
                        onChange={(e) =>
                          handleQuoteOptionChange(index, 'currency', e.target.value)
                        }
                      >
                        <option value="USD">USD</option>
                        <option value="EUR">EUR</option>
                        <option value="GBP">GBP</option>
                        <option value="INR">INR</option>
                      </select>
                    </div>
                  </div>

                  <div className={styles.field}>
                    <label>
                      <input
                        type="checkbox"
                        checked={option.isRecommended || false}
                        onChange={(e) =>
                          handleQuoteOptionChange(index, 'isRecommended', e.target.checked)
                        }
                      />
                      Mark as Recommended
                    </label>
                  </div>

                  {option.isRecommended && (
                    <div className={styles.fieldRow}>
                      <div className={styles.field}>
                        <label>Badge Text</label>
                        <input
                          type="text"
                          value={option.badge || ''}
                          onChange={(e) =>
                            handleQuoteOptionChange(index, 'badge', e.target.value)
                          }
                          placeholder="e.g., Most Popular"
                        />
                      </div>
                      <div className={styles.field}>
                        <label>Badge Color</label>
                        <input
                          type="color"
                          value={option.badgeColor || '#3b82f6'}
                          onChange={(e) =>
                            handleQuoteOptionChange(index, 'badgeColor', e.target.value)
                          }
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.actions}>
          <button
            onClick={generateComparativeQuotes}
            disabled={loading || !selectedCase || !selectedHospital}
            className={styles.submitButton}
          >
            {loading ? 'Creating...' : 'Generate Comparative Quotes'}
          </button>
        </div>
      </div>
    </div>
  );
}

