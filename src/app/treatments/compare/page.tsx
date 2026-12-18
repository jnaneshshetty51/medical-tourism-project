'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Check, X, Download, Heart, Plus, Minus, ArrowLeft } from 'lucide-react';
import { specialityBlocks } from '@/components/treatments/catalog';
import styles from './compare.module.css';

interface Treatment {
  id: string;
  name: string;
  slug: string;
  tagline?: string;
  overview?: string;
  priceRange?: string;
  duration?: string;
  recoveryTime?: string;
  successRate?: number;
  hospitalCount?: number;
  category?: string;
  procedures?: string;
  benefits?: string[];
  risks?: string[];
  eligibility?: string[];
  featured?: boolean;
}

function TreatmentComparePageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [allTreatments, setAllTreatments] = useState<Treatment[]>([]);
  const [selectedTreatments, setSelectedTreatments] = useState<Treatment[]>([]);
  const [loading, setLoading] = useState(true);
  const [showSelector, setShowSelector] = useState(true);
  const [wishlist, setWishlist] = useState<string[]>([]);

  useEffect(() => {
    fetchTreatments();
    loadWishlist();
    
  }, []);

  useEffect(() => {
    const ids = searchParams?.get('ids')?.split(',') ?? [];
    const selected = allTreatments.filter(t => ids.includes(t.id)).slice(0, 3);
    setSelectedTreatments(selected);
    setShowSelector(selected.length < 2);
  }, [allTreatments, searchParams]);

  const fetchTreatments = async () => {
    const directory = specialityBlocks.map(block => ({
      id: block.slug, slug: block.slug, name: block.title, tagline: block.desc,
      procedures: block.procedures.map(p => p.name).join('\n')
    }));
    try {
      const res = await fetch('/api/treatments');
      const data = await res.json();
      setAllTreatments(data.treatments?.length ? data.treatments : directory);
    } catch (error) {
      setAllTreatments(directory);
      console.error('Error fetching treatments:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadWishlist = () => {
    const saved = localStorage.getItem('treatment-wishlist');
    if (saved) {
      setWishlist(JSON.parse(saved));
    }
  };

  const toggleWishlist = (treatmentId: string) => {
    const updated = wishlist.includes(treatmentId)
      ? wishlist.filter(id => id !== treatmentId)
      : [...wishlist, treatmentId];
    
    setWishlist(updated);
    localStorage.setItem('treatment-wishlist', JSON.stringify(updated));
  };

  const addToComparison = (treatment: Treatment) => {
    if (selectedTreatments.length >= 3) {
      alert('You can compare up to 3 treatments at a time');
      return;
    }
    if (!selectedTreatments.find(t => t.id === treatment.id)) {
      setSelectedTreatments([...selectedTreatments, treatment]);
    }
  };

  const removeFromComparison = (treatmentId: string) => {
    const remaining = selectedTreatments.filter(t => t.id !== treatmentId);
    setSelectedTreatments(remaining);
    if (remaining.length < 2) setShowSelector(true);
  };

  const handleExportPDF = async () => {
    if (selectedTreatments.some(t => t.id === t.slug)) { window.print(); return; }
    try {
      const response = await fetch('/api/treatments/compare/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          treatments: selectedTreatments.map(t => t.id)
        }),
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `treatment-comparison-${Date.now()}.pdf`;
        a.click();
      } else {
        // Fallback: use window.print()
        window.print();
      }
    } catch (error) {
      console.error('Error exporting PDF:', error);
      // Fallback to print
      window.print();
    }
  };

  const parseList = (text?: string): string[] => {
    if (!text) return [];
    try {
      const parsed = JSON.parse(text);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return text.split('\n').filter(item => item.trim());
    }
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>Loading treatments...      </div>
    </div>
  );
}

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <Link href="/treatments" className={styles.backButton}>
            <ArrowLeft size={20} />
            Back to Treatments
          </Link>
          <h1 className={styles.title}>Compare Treatments</h1>
          <p className={styles.subtitle}>
            Select up to 3 treatments to compare side-by-side and make an informed decision
          </p>
        </div>
        {selectedTreatments.length >= 2 && (
          <div className={styles.headerActions}>
            <button
              onClick={handleExportPDF}
              className={styles.exportButton}
            >
              <Download size={18} />
              Export as PDF
            </button>
            <button
              onClick={() => setShowSelector(!showSelector)}
              className={styles.toggleButton}
            >
              {showSelector ? <Minus size={18} /> : <Plus size={18} />}
              {showSelector ? 'Hide' : 'Show'} Treatment Selector
            </button>
          </div>
        )}
      </div>

      {/* Treatment Selector */}
      {showSelector && (
        <div className={styles.selectorSection}>
          <h2 className={styles.selectorTitle}>
            Select Treatments to Compare ({selectedTreatments.length}/3)
          </h2>
          <div className={styles.treatmentGrid}>
            {allTreatments.map((treatment) => {
              const isSelected = selectedTreatments.find(t => t.id === treatment.id);
              const inWishlist = wishlist.includes(treatment.id);
              
              return (
                <div
                  key={treatment.id}
                  className={`${styles.treatmentCard} ${isSelected ? styles.selected : ''}`}
                >
                  <div className={styles.cardHeader}>
                    <h3 className={styles.treatmentName}>{treatment.name}</h3>
                    <button
                      onClick={() => toggleWishlist(treatment.id)}
                      className={styles.wishlistButton}
                      title={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
                    >
                      <Heart size={18} fill={inWishlist ? '#ef4444' : 'none'} color={inWishlist ? '#ef4444' : '#6b7280'} />
                    </button>
                  </div>
                  {treatment.tagline && (
                    <p className={styles.treatmentTagline}>{treatment.tagline}</p>
                  )}
                  <div className={styles.cardMeta}>
                    {treatment.priceRange && (
                      <span className={styles.metaItem}>💰 {treatment.priceRange}</span>
                    )}
                    {treatment.duration && (
                      <span className={styles.metaItem}>⏱️ {treatment.duration}</span>
                    )}
                    {treatment.hospitalCount && treatment.hospitalCount > 0 && (
                      <span className={styles.metaItem}>🏥 {treatment.hospitalCount} hospitals</span>
                    )}
                  </div>
                  <button
                    onClick={() => isSelected ? removeFromComparison(treatment.id) : addToComparison(treatment)}
                    className={`${styles.selectButton} ${isSelected ? styles.remove : ''}`}
                    disabled={!isSelected && selectedTreatments.length >= 3}
                  >
                    {isSelected ? '✓ Selected' : selectedTreatments.length >= 3 ? 'Max Reached' : 'Select to Compare'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Comparison Table */}
      {selectedTreatments.length >= 2 ? (
        <div className={styles.comparisonSection}>
          <div className={styles.comparisonHeader}>
            <h2 className={styles.comparisonTitle}>
              Comparing {selectedTreatments.length} Treatments
            </h2>
          </div>

          <div className={styles.comparisonTable}>
            {/* Treatment Names Row */}
            <div className={styles.comparisonRow}>
              <div className={styles.labelCell}>Treatment</div>
              {selectedTreatments.map((treatment) => (
                <div key={treatment.id} className={styles.valueCell}>
                  <div className={styles.treatmentHeader}>
                    <h3 className={styles.comparisonTreatmentName}>{treatment.name}</h3>
                    <button
                      onClick={() => removeFromComparison(treatment.id)}
                      className={styles.removeButton}
                      title="Remove from comparison"
                    >
                      <X size={16} />
                    </button>
                  </div>
                  {treatment.tagline && (
                    <p className={styles.comparisonTagline}>{treatment.tagline}</p>
                  )}
                </div>
              ))}
            </div>

            {/* Price Range */}
            <div className={styles.comparisonRow}>
              <div className={styles.labelCell}>
                <span className={styles.icon}>💰</span>
                Price Range
              </div>
              {selectedTreatments.map((treatment) => (
                <div key={treatment.id} className={styles.valueCell}>
                  <span className={styles.priceValue}>
                    {treatment.priceRange || 'Contact for pricing'}
                  </span>
                </div>
              ))}
            </div>

            {/* Duration */}
            <div className={styles.comparisonRow}>
              <div className={styles.labelCell}>
                <span className={styles.icon}>⏱️</span>
                Procedure Duration
              </div>
              {selectedTreatments.map((treatment) => (
                <div key={treatment.id} className={styles.valueCell}>
                  {treatment.duration || '—'}
                </div>
              ))}
            </div>

            {/* Recovery Time */}
            <div className={styles.comparisonRow}>
              <div className={styles.labelCell}>
                <span className={styles.icon}>🏥</span>
                Recovery Time
              </div>
              {selectedTreatments.map((treatment) => (
                <div key={treatment.id} className={styles.valueCell}>
                  {treatment.recoveryTime || '—'}
                </div>
              ))}
            </div>

            {/* Success Rate */}
            <div className={styles.comparisonRow}>
              <div className={styles.labelCell}>
                <span className={styles.icon}>📊</span>
                Success Rate
              </div>
              {selectedTreatments.map((treatment) => (
                <div key={treatment.id} className={styles.valueCell}>
                  {treatment.successRate ? (
                    <div className={styles.successRate}>
                      <div className={styles.progressBar}>
                        <div
                          className={styles.progressFill}
                          style={{ width: `${treatment.successRate}%` }}
                        />
                      </div>
                      <span className={styles.rateValue}>{treatment.successRate}%</span>
                    </div>
                  ) : '—'}
                </div>
              ))}
            </div>

            {/* Hospital Options */}
            <div className={styles.comparisonRow}>
              <div className={styles.labelCell}>
                <span className={styles.icon}>🏥</span>
                Available Hospitals
              </div>
              {selectedTreatments.map((treatment) => (
                <div key={treatment.id} className={styles.valueCell}>
                  <span className={styles.hospitalCount}>
                    {treatment.hospitalCount == null ? 'Count unavailable' : `${treatment.hospitalCount} hospitals`}
                  </span>
                  <Link
                    href={`/hospitals?treatment=${treatment.slug}`}
                    className={styles.viewHospitalsLink}
                  >
                    View hospitals →
                  </Link>
                </div>
              ))}
            </div>

            {/* Benefits */}
            <div className={styles.comparisonRow}>
              <div className={styles.labelCell}>
                <span className={styles.icon}>✨</span>
                Procedures
              </div>
              {selectedTreatments.map((treatment) => {
                const benefits = parseList(treatment.procedures);
                return (
                  <div key={treatment.id} className={styles.valueCell}>
                    {benefits.length > 0 ? (
                      <ul className={styles.featureList}>
                        {benefits.slice(0, 5).map((benefit, idx) => (
                          <li key={idx}>
                            <Check size={14} className={styles.checkIcon} />
                            {benefit}
                          </li>
                        ))}
                      </ul>
                    ) : '—'}
                  </div>
                );
              })}
            </div>

            {/* Category */}
            <div className={styles.comparisonRow}>
              <div className={styles.labelCell}>
                <span className={styles.icon}>🏷️</span>
                Category
              </div>
              {selectedTreatments.map((treatment) => (
                <div key={treatment.id} className={styles.valueCell}>
                  <span className={styles.categoryBadge}>
                    {treatment.category || 'General'}
                  </span>
                </div>
              ))}
            </div>

            {/* Actions Row */}
            <div className={styles.comparisonRow}>
              <div className={styles.labelCell}>Actions</div>
              {selectedTreatments.map((treatment) => (
                <div key={treatment.id} className={styles.valueCell}>
                  <div className={styles.actionButtons}>
                    <button
                      onClick={() => toggleWishlist(treatment.id)}
                      className={`${styles.wishlistBtn} ${wishlist.includes(treatment.id) ? styles.inWishlist : ''}`}
                    >
                      <Heart size={16} fill={wishlist.includes(treatment.id) ? '#ef4444' : 'none'} />
                      {wishlist.includes(treatment.id) ? 'In Wishlist' : 'Add to Wishlist'}
                    </button>
                    <Link
                      href={`/treatments/${treatment.slug}`}
                      className={styles.detailsButton}
                    >
                      View Details
                    </Link>
                    <Link
                      href={`/get-treatment-plan?treatment=${treatment.slug}`}
                      className={styles.quoteButton}
                    >
                      Get Quote
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Comparison Summary */}
          <div className={styles.summarySection}>
            <h3 className={styles.summaryTitle}>Quick Comparison Summary</h3>
            <div className={styles.summaryGrid}>
              <div className={styles.summaryCard}>
                <div className={styles.summaryLabel}>Price Range</div>
                <div className={styles.summaryContent}>
                  {selectedTreatments.map((t, idx) => (
                    <div key={t.id} className={styles.summaryItem}>
                      <span className={styles.summaryTreatment}>{t.name}:</span>
                      <span className={styles.summaryValue}>{t.priceRange || '—'}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className={styles.summaryCard}>
                <div className={styles.summaryLabel}>Recovery Time</div>
                <div className={styles.summaryContent}>
                  {selectedTreatments.map((t) => (
                    <div key={t.id} className={styles.summaryItem}>
                      <span className={styles.summaryTreatment}>{t.name}:</span>
                      <span className={styles.summaryValue}>{t.recoveryTime || '—'}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className={styles.summaryCard}>
                <div className={styles.summaryLabel}>Success Rate</div>
                <div className={styles.summaryContent}>
                  {selectedTreatments.map((t) => (
                    <div key={t.id} className={styles.summaryItem}>
                      <span className={styles.summaryTreatment}>{t.name}:</span>
                      <span className={styles.summaryValue}>{t.successRate ? `${t.successRate}%` : '—'}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Next Steps */}
          <div className={styles.nextStepsSection}>
            <h3 className={styles.nextStepsTitle}>Ready to Move Forward?</h3>
            <p className={styles.nextStepsText}>
              Get personalized quotes from top hospitals for your selected treatments
            </p>
            <div className={styles.nextStepsActions}>
              <Link href="/get-treatment-plan" className={styles.getPlanButton}>
                Get Free Treatment Plan
              </Link>
              <Link href="/hospitals" className={styles.viewHospitalsButton}>
                Browse Hospitals
              </Link>
            </div>
          </div>
        </div>
      ) : selectedTreatments.length === 1 ? (
        <div className={styles.needMoreCard}>
          <h3>Select at least one more treatment to compare</h3>
          <p>You can compare up to 3 treatments side-by-side</p>
        </div>
      ) : (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>🔍</div>
          <h3>No Treatments Selected</h3>
          <p>Select 2-3 treatments from above to start comparing</p>
        </div>
      )}
    </div>
  );
}

export default function TreatmentComparePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <TreatmentComparePageContent />
    </Suspense>
  );
}

