'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import styles from './compare-builder.module.css';

interface QuoteOption {
  tier: string;
  packageName: string;
  badge?: string;
  badgeColor?: string;
  procedureName: string;
  currency: string;
  costMin: number;
  costMax: number;
  originalPrice?: number;
  discountPercent?: number;
  savingsText?: string;
  hospitalStayDays?: number;
  totalStayDays?: number;
  roomType?: string;
  inclusions: string[];
  exclusions: string[];
  highlights: string[];
  addons: string[];
  notes?: string;
  termsAndConditions?: string;
  isRecommended: boolean;
  isPreferred: boolean;
  displayOrder: number;
}

function CompareBuilderPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const caseId = searchParams.get('caseId');

  const [loading, setLoading] = useState(false);
  const [quotes, setQuotes] = useState<QuoteOption[]>([
    createEmptyQuote('BASIC', 'Bronze', 0),
    createEmptyQuote('STANDARD', 'Silver', 1),
    createEmptyQuote('PREMIUM', 'Gold', 2),
  ]);

  const [currentInclusion, setCurrentInclusion] = useState<{ [key: number]: string }>({});
  const [currentExclusion, setCurrentExclusion] = useState<{ [key: number]: string }>({});
  const [currentHighlight, setCurrentHighlight] = useState<{ [key: number]: string }>({});
  const [currentAddon, setCurrentAddon] = useState<{ [key: number]: string }>({});

  function createEmptyQuote(tier: string, name: string, order: number): QuoteOption {
    return {
      tier,
      packageName: name,
      badge: '',
      badgeColor: '',
      procedureName: '',
      currency: 'USD',
      costMin: 0,
      costMax: 0,
      originalPrice: 0,
      discountPercent: 0,
      savingsText: '',
      hospitalStayDays: 0,
      totalStayDays: 0,
      roomType: '',
      inclusions: [],
      exclusions: [],
      highlights: [],
      addons: [],
      notes: '',
      termsAndConditions: '',
      isRecommended: order === 1,
      isPreferred: order === 1,
      displayOrder: order,
    };
  }

  const handleQuoteChange = (index: number, field: keyof QuoteOption, value: any) => {
    const updated = [...quotes];
    updated[index] = { ...updated[index], [field]: value };
    setQuotes(updated);
  };

  const handleAddItem = (
    index: number,
    field: 'inclusions' | 'exclusions' | 'highlights' | 'addons',
    value: string
  ) => {
    if (value.trim()) {
      const updated = [...quotes];
      updated[index][field].push(value.trim());
      setQuotes(updated);

      // Clear input
      if (field === 'inclusions') setCurrentInclusion({ ...currentInclusion, [index]: '' });
      if (field === 'exclusions') setCurrentExclusion({ ...currentExclusion, [index]: '' });
      if (field === 'highlights') setCurrentHighlight({ ...currentHighlight, [index]: '' });
      if (field === 'addons') setCurrentAddon({ ...currentAddon, [index]: '' });
    }
  };

  const handleRemoveItem = (
    index: number,
    field: 'inclusions' | 'exclusions' | 'highlights' | 'addons',
    itemIndex: number
  ) => {
    const updated = [...quotes];
    updated[index][field] = updated[index][field].filter((_, i) => i !== itemIndex);
    setQuotes(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!caseId) {
      alert('Case ID is required');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/hospital/quotes/compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          caseId,
          quotes,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert('Comparative quotes created successfully!');
        router.push(`/hospital/cases/${caseId}`);
      } else {
        alert(data.error || 'Failed to create quotes');
      }
    } catch (error) {
      console.error('Error creating quotes:', error);
      alert('Error creating quotes');
    } finally {
      setLoading(false);
    }
  };

  const tiers = [
    { value: 'BASIC', label: 'Basic', color: '#6c757d' },
    { value: 'STANDARD', label: 'Standard', color: '#0d6efd' },
    { value: 'PREMIUM', label: 'Premium', color: '#ffc107' },
    { value: 'LUXURY', label: 'Luxury', color: '#dc3545' },
  ];

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Comparative Quote Builder</h1>
          <p className={styles.subtitle}>Create 3 tiers for patient to compare</p>
        </div>
        <button className={styles.backButton} onClick={() => router.back()}>
          ← Back
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <div className={styles.quotesGrid}>
          {quotes.map((quote, index) => (
            <div key={index} className={styles.quoteCard}>
              <div className={styles.cardHeader}>
                <h2>Package {index + 1}</h2>
                <select
                  value={quote.tier}
                  onChange={(e) => handleQuoteChange(index, 'tier', e.target.value)}
                  className={styles.tierSelect}
                >
                  {tiers.map((tier) => (
                    <option key={tier.value} value={tier.value}>
                      {tier.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.cardBody}>
                {/* Package Name & Badge */}
                <div className={styles.formGroup}>
                  <label>Package Name *</label>
                  <input
                    type="text"
                    value={quote.packageName}
                    onChange={(e) =>
                      handleQuoteChange(index, 'packageName', e.target.value)
                    }
                    placeholder="e.g., Bronze, Silver, Gold"
                    required
                  />
                </div>

                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label>Badge (optional)</label>
                    <input
                      type="text"
                      value={quote.badge || ''}
                      onChange={(e) => handleQuoteChange(index, 'badge', e.target.value)}
                      placeholder="e.g., Most Popular"
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label>Badge Color</label>
                    <input
                      type="color"
                      value={quote.badgeColor || '#667eea'}
                      onChange={(e) =>
                        handleQuoteChange(index, 'badgeColor', e.target.value)
                      }
                    />
                  </div>
                </div>

                {/* Procedure */}
                <div className={styles.formGroup}>
                  <label>Procedure Name *</label>
                  <input
                    type="text"
                    value={quote.procedureName}
                    onChange={(e) =>
                      handleQuoteChange(index, 'procedureName', e.target.value)
                    }
                    required
                  />
                </div>

                {/* Pricing */}
                <div className={styles.pricingSection}>
                  <div className={styles.formRow}>
                    <div className={styles.formGroup}>
                      <label>Min Cost *</label>
                      <input
                        type="number"
                        value={quote.costMin}
                        onChange={(e) =>
                          handleQuoteChange(
                            index,
                            'costMin',
                            parseFloat(e.target.value) || 0
                          )
                        }
                        required
                      />
                    </div>

                    <div className={styles.formGroup}>
                      <label>Max Cost *</label>
                      <input
                        type="number"
                        value={quote.costMax}
                        onChange={(e) =>
                          handleQuoteChange(
                            index,
                            'costMax',
                            parseFloat(e.target.value) || 0
                          )
                        }
                        required
                      />
                    </div>
                  </div>

                  <div className={styles.formRow}>
                    <div className={styles.formGroup}>
                      <label>Original Price (for discount)</label>
                      <input
                        type="number"
                        value={quote.originalPrice || ''}
                        onChange={(e) =>
                          handleQuoteChange(
                            index,
                            'originalPrice',
                            e.target.value ? parseFloat(e.target.value) : undefined
                          )
                        }
                      />
                    </div>

                    <div className={styles.formGroup}>
                      <label>Discount %</label>
                      <input
                        type="number"
                        value={quote.discountPercent || ''}
                        onChange={(e) =>
                          handleQuoteChange(
                            index,
                            'discountPercent',
                            e.target.value ? parseFloat(e.target.value) : undefined
                          )
                        }
                        step="0.1"
                        min="0"
                        max="100"
                      />
                    </div>
                  </div>

                  <div className={styles.formGroup}>
                    <label>Savings Text</label>
                    <input
                      type="text"
                      value={quote.savingsText || ''}
                      onChange={(e) =>
                        handleQuoteChange(index, 'savingsText', e.target.value)
                      }
                      placeholder="e.g., Save $500"
                    />
                  </div>
                </div>

                {/* Stay Details */}
                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label>Hospital Stay (days)</label>
                    <input
                      type="number"
                      value={quote.hospitalStayDays || ''}
                      onChange={(e) =>
                        handleQuoteChange(
                          index,
                          'hospitalStayDays',
                          e.target.value ? parseInt(e.target.value) : undefined
                        )
                      }
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label>Total Stay (days)</label>
                    <input
                      type="number"
                      value={quote.totalStayDays || ''}
                      onChange={(e) =>
                        handleQuoteChange(
                          index,
                          'totalStayDays',
                          e.target.value ? parseInt(e.target.value) : undefined
                        )
                      }
                    />
                  </div>
                </div>

                <div className={styles.formGroup}>
                  <label>Room Type</label>
                  <input
                    type="text"
                    value={quote.roomType || ''}
                    onChange={(e) =>
                      handleQuoteChange(index, 'roomType', e.target.value)
                    }
                    placeholder="e.g., Private AC Room"
                  />
                </div>

                {/* Key Highlights */}
                <div className={styles.listSection}>
                  <label>Key Highlights (displayed prominently)</label>
                  <div className={styles.addItem}>
                    <input
                      type="text"
                      value={currentHighlight[index] || ''}
                      onChange={(e) =>
                        setCurrentHighlight({
                          ...currentHighlight,
                          [index]: e.target.value,
                        })
                      }
                      placeholder="Add key feature..."
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddItem(
                            index,
                            'highlights',
                            currentHighlight[index] || ''
                          );
                        }
                      }}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        handleAddItem(index, 'highlights', currentHighlight[index] || '')
                      }
                      className={styles.addButton}
                    >
                      + Add
                    </button>
                  </div>
                  <div className={styles.itemList}>
                    {quote.highlights.map((item, i) => (
                      <div key={i} className={styles.item}>
                        <span>⭐ {item}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(index, 'highlights', i)}
                          className={styles.removeButton}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Inclusions */}
                <div className={styles.listSection}>
                  <label>Inclusions</label>
                  <div className={styles.addItem}>
                    <input
                      type="text"
                      value={currentInclusion[index] || ''}
                      onChange={(e) =>
                        setCurrentInclusion({
                          ...currentInclusion,
                          [index]: e.target.value,
                        })
                      }
                      placeholder="Add inclusion..."
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddItem(
                            index,
                            'inclusions',
                            currentInclusion[index] || ''
                          );
                        }
                      }}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        handleAddItem(index, 'inclusions', currentInclusion[index] || '')
                      }
                      className={styles.addButton}
                    >
                      + Add
                    </button>
                  </div>
                  <div className={styles.itemList}>
                    {quote.inclusions.map((item, i) => (
                      <div key={i} className={styles.item}>
                        <span>✓ {item}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(index, 'inclusions', i)}
                          className={styles.removeButton}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Add-ons */}
                <div className={styles.listSection}>
                  <label>Optional Add-ons (patient can select)</label>
                  <div className={styles.addItem}>
                    <input
                      type="text"
                      value={currentAddon[index] || ''}
                      onChange={(e) =>
                        setCurrentAddon({
                          ...currentAddon,
                          [index]: e.target.value,
                        })
                      }
                      placeholder="Add optional service..."
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddItem(index, 'addons', currentAddon[index] || '');
                        }
                      }}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        handleAddItem(index, 'addons', currentAddon[index] || '')
                      }
                      className={styles.addButton}
                    >
                      + Add
                    </button>
                  </div>
                  <div className={styles.itemList}>
                    {quote.addons.map((item, i) => (
                      <div key={i} className={styles.item}>
                        <span>+ {item}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(index, 'addons', i)}
                          className={styles.removeButton}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Flags */}
                <div className={styles.checkboxGroup}>
                  <label>
                    <input
                      type="checkbox"
                      checked={quote.isRecommended}
                      onChange={(e) =>
                        handleQuoteChange(index, 'isRecommended', e.target.checked)
                      }
                    />
                    <span>Recommended package</span>
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={quote.isPreferred}
                      onChange={(e) =>
                        handleQuoteChange(index, 'isPreferred', e.target.checked)
                      }
                    />
                    <span>Preferred option</span>
                  </label>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.cancelButton}
            onClick={() => router.back()}
          >
            Cancel
          </button>
          <button type="submit" className={styles.submitButton} disabled={loading}>
            {loading ? 'Creating...' : 'Create Comparative Quotes'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function CompareBuilderPage() {
  return (
    <Suspense fallback={<div className={styles.container}>Loading...</div>}>
      <CompareBuilderPageContent />
    </Suspense>
  );
}

