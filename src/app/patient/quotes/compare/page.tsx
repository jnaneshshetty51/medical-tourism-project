'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { patientNavLinks } from '@/lib/patientNav';
import styles from './compare.module.css';

interface Quote {
  id: string;
  packageName: string;
  tier: string;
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
  isRecommended: boolean;
  status: string;
  hospital: {
    name: string;
    city: string;
    logo?: string;
  };
}

function QuoteComparePageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const caseId = searchParams.get('caseId');

  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);
  const [selecting, setSelecting] = useState(false);
  const [selectedAddons, setSelectedAddons] = useState<{ [key: string]: string[] }>({});

  useEffect(() => {
    if (caseId) {
      fetchQuotes();
    }
  }, [caseId]);

  const fetchQuotes = async () => {
    try {
      const response = await fetch(`/api/patient/quotes/compare?caseId=${caseId}`);
      const data = await response.json();

      if (response.ok) {
        setQuotes(data.quotes || []);
      }
    } catch (error) {
      console.error('Error fetching quotes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectPackage = async (quoteId: string) => {
    if (!confirm('Are you sure you want to select this package?')) {
      return;
    }

    setSelecting(true);

    try {
      const response = await fetch('/api/patient/quotes/compare/select', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quoteId,
          selectedAddons: selectedAddons[quoteId] || [],
        }),
      });

      if (response.ok) {
        alert('Package selected successfully!');
        router.push(`/patient/dashboard`);
      } else {
        alert('Failed to select package');
      }
    } catch (error) {
      console.error('Error selecting package:', error);
      alert('Error selecting package');
    } finally {
      setSelecting(false);
    }
  };

  const toggleAddon = (quoteId: string, addon: string) => {
    setSelectedAddons((prev) => {
      const current = prev[quoteId] || [];
      const updated = current.includes(addon)
        ? current.filter((a) => a !== addon)
        : [...current, addon];
      return { ...prev, [quoteId]: updated };
    });
  };

  if (loading) {
    return (
      <DashboardLayout navLinks={patientNavLinks} title="Patient Portal">
        <div className={styles.loading}>Loading comparison...</div>
      </DashboardLayout>
    );
  }

  if (quotes.length === 0) {
    return (
      <DashboardLayout navLinks={patientNavLinks} title="Patient Portal">
        <div className={styles.empty}>
          <p>No comparison quotes available</p>
        </div>
      </DashboardLayout>
    );
  }

  // Get all unique inclusions/features for comparison matrix
  const allInclusions = Array.from(
    new Set(quotes.flatMap((q) => q.inclusions))
  );

  return (
    <DashboardLayout navLinks={patientNavLinks} title="Patient Portal">
      <div className={styles.container}>
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>Compare Treatment Packages</h1>
            <p className={styles.subtitle}>
              Choose the package that best fits your needs
            </p>
          </div>
          <div className={styles.hospitalInfo}>
            <p>From: <strong>{quotes[0]?.hospital.name}</strong></p>
            <p className={styles.location}>{quotes[0]?.hospital.city}</p>
          </div>
        </div>

        <div className={styles.comparisonGrid}>
          {quotes.map((quote) => (
            <div
              key={quote.id}
              className={`${styles.packageCard} ${
                quote.isRecommended ? styles.recommended : ''
              } ${quote.status === 'ACCEPTED' ? styles.selected : ''}`}
            >
              {/* Badge */}
              {quote.badge && (
                <div
                  className={styles.badge}
                  style={{ backgroundColor: quote.badgeColor || '#667eea' }}
                >
                  {quote.badge}
                </div>
              )}

              {quote.isRecommended && !quote.badge && (
                <div className={styles.badge} style={{ backgroundColor: '#ffc107' }}>
                  ⭐ Recommended
                </div>
              )}

              {/* Header */}
              <div className={styles.cardHeader}>
                <h2 className={styles.packageName}>{quote.packageName}</h2>
                <p className={styles.tier}>{quote.tier}</p>
              </div>

              {/* Pricing */}
              <div className={styles.pricing}>
                {quote.originalPrice && quote.discountPercent && (
                  <div className={styles.originalPrice}>
                    {quote.currency} {quote.originalPrice.toLocaleString()}
                  </div>
                )}

                <div className={styles.price}>
                  <span className={styles.currency}>{quote.currency}</span>
                  <span className={styles.amount}>
                    {quote.costMin.toLocaleString()} -{' '}
                    {quote.costMax.toLocaleString()}
                  </span>
                </div>

                {quote.savingsText && (
                  <div className={styles.savings}>{quote.savingsText}</div>
                )}

                {quote.discountPercent && !quote.savingsText && (
                  <div className={styles.savings}>
                    Save {quote.discountPercent}%
                  </div>
                )}
              </div>

              {/* Key Highlights */}
              {quote.highlights.length > 0 && (
                <div className={styles.highlights}>
                  {quote.highlights.map((highlight, index) => (
                    <div key={index} className={styles.highlight}>
                      <span className={styles.highlightIcon}>⭐</span>
                      {highlight}
                    </div>
                  ))}
                </div>
              )}

              {/* Stay Details */}
              <div className={styles.details}>
                {quote.hospitalStayDays && (
                  <div className={styles.detailItem}>
                    <strong>Hospital Stay:</strong> {quote.hospitalStayDays} days
                  </div>
                )}
                {quote.totalStayDays && (
                  <div className={styles.detailItem}>
                    <strong>Total Stay:</strong> {quote.totalStayDays} days
                  </div>
                )}
                {quote.roomType && (
                  <div className={styles.detailItem}>
                    <strong>Room Type:</strong> {quote.roomType}
                  </div>
                )}
              </div>

              {/* Inclusions */}
              <div className={styles.inclusions}>
                <h3>What's Included</h3>
                <ul>
                  {quote.inclusions.map((item, index) => (
                    <li key={index}>
                      <span className={styles.checkIcon}>✓</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Add-ons */}
              {quote.addons.length > 0 && (
                <div className={styles.addons}>
                  <h3>Optional Add-ons</h3>
                  {quote.addons.map((addon, index) => (
                    <label key={index} className={styles.addonItem}>
                      <input
                        type="checkbox"
                        checked={(selectedAddons[quote.id] || []).includes(addon)}
                        onChange={() => toggleAddon(quote.id, addon)}
                      />
                      <span>{addon}</span>
                    </label>
                  ))}
                </div>
              )}

              {/* Action */}
              <div className={styles.actions}>
                {quote.status === 'ACCEPTED' ? (
                  <button className={styles.selectedButton} disabled>
                    ✓ Selected
                  </button>
                ) : (
                  <button
                    className={`${styles.selectButton} ${
                      quote.isRecommended ? styles.recommendedButton : ''
                    }`}
                    onClick={() => handleSelectPackage(quote.id)}
                    disabled={selecting}
                  >
                    {selecting ? 'Selecting...' : 'Select This Package'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Feature Comparison Matrix */}
        <div className={styles.comparisonMatrix}>
          <h2>Feature Comparison</h2>
          <div className={styles.matrixTable}>
            <div className={styles.matrixHeader}>
              <div className={styles.featureColumn}>Features</div>
              {quotes.map((quote) => (
                <div key={quote.id} className={styles.packageColumn}>
                  {quote.packageName}
                </div>
              ))}
            </div>

            {allInclusions.map((feature, index) => (
              <div key={index} className={styles.matrixRow}>
                <div className={styles.featureCell}>{feature}</div>
                {quotes.map((quote) => (
                  <div key={quote.id} className={styles.valueCell}>
                    {quote.inclusions.includes(feature) ? (
                      <span className={styles.included}>✓</span>
                    ) : (
                      <span className={styles.notIncluded}>—</span>
                    )}
                  </div>
                ))}
              </div>
            ))}

            {/* Stay comparison */}
            <div className={styles.matrixRow}>
              <div className={styles.featureCell}>Hospital Stay</div>
              {quotes.map((quote) => (
                <div key={quote.id} className={styles.valueCell}>
                  {quote.hospitalStayDays
                    ? `${quote.hospitalStayDays} days`
                    : '—'}
                </div>
              ))}
            </div>

            <div className={styles.matrixRow}>
              <div className={styles.featureCell}>Total Stay</div>
              {quotes.map((quote) => (
                <div key={quote.id} className={styles.valueCell}>
                  {quote.totalStayDays ? `${quote.totalStayDays} days` : '—'}
                </div>
              ))}
            </div>

            <div className={styles.matrixRow}>
              <div className={styles.featureCell}>Room Type</div>
              {quotes.map((quote) => (
                <div key={quote.id} className={styles.valueCell}>
                  {quote.roomType || '—'}
                </div>
              ))}
            </div>

            <div className={styles.matrixRow}>
              <div className={styles.featureCell}>Price Range</div>
              {quotes.map((quote) => (
                <div key={quote.id} className={styles.valueCell}>
                  {quote.currency} {quote.costMin.toLocaleString()} -{' '}
                  {quote.costMax.toLocaleString()}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Help Section */}
        <div className={styles.helpSection}>
          <h3>Need Help Choosing?</h3>
          <p>
            Not sure which package is right for you? Contact our team for personalized
            recommendations.
          </p>
          <button
            className={styles.contactButton}
            onClick={() => router.push(`/patient/messages?caseId=${caseId}`)}
          >
            💬 Chat with Coordinator
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default function QuoteComparePage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <QuoteComparePageContent />
    </Suspense>
  );
}

