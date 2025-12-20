'use client';

import { useState } from 'react';
import styles from './QuoteComparison.module.css';

interface Doctor {
    id: string;
    name: string;
    specialization: string;
    photoUrl?: string | null;
    yearsExperience?: number | null;
    medicalDegree?: string | null;
    role?: string;
}

interface Quote {
    id: string;
    procedureName: string;
    costMin: number;
    costMax: number;
    currency: string;
    hospitalStayDays?: number | null;
    totalStayDays?: number | null;
    roomType?: string | null;
    inclusions?: string | null;
    exclusions?: string | null;
    notes?: string | null;
    costBreakdown?: string | null;
    validUntil?: string | null;
    hospital?: {
        id: string;
        slug: string;
        name: string;
        city?: string | null;
    } | null;
    isRecommended?: boolean;
    isPreferred?: boolean;
    isAlternative?: boolean;
    status?: string;
    createdAt: string;

    // New clinical fields
    medicalOpinion?: string | null;
    treatmentPlan?: string | null;
    doctors?: Doctor[];
}

interface QuoteComparisonProps {
    quotes: Quote[];
    onSelectQuote?: (quoteId: string) => void;
}

export default function QuoteComparison({ quotes, onSelectQuote }: QuoteComparisonProps) {
    const [selectedQuotes, setSelectedQuotes] = useState<Set<string>>(new Set());

    if (quotes.length === 0) {
        return <div className={styles.empty}>No quotes to compare</div>;
    }

    if (quotes.length === 1) {
        return <div className={styles.empty}>Add more quotes to enable comparison</div>;
    }

    const toggleQuote = (quoteId: string) => {
        const newSelected = new Set(selectedQuotes);
        if (newSelected.has(quoteId)) {
            newSelected.delete(quoteId);
        } else {
            newSelected.add(quoteId);
        }
        setSelectedQuotes(newSelected);
    };

    const quotesToCompare = selectedQuotes.size > 0
        ? quotes.filter(q => selectedQuotes.has(q.id))
        : quotes.slice(0, Math.min(3, quotes.length));

    const parseJsonOrString = (value: string | null | undefined): string[] => {
        if (!value) return [];
        try {
            const parsed = JSON.parse(value);
            return Array.isArray(parsed) ? parsed : [value];
        } catch {
            return [value];
        }
    };

    const bestPriceQuote = quotes.reduce<Quote | null>((best, current) => {
        if (!best) return current;
        return current.costMin < best.costMin ? current : best;
    }, null);

    const shortestStayQuote = quotes
        .filter(q => typeof q.totalStayDays === 'number')
        .sort((a, b) => (a.totalStayDays || 0) - (b.totalStayDays || 0))[0] || null;

    const recommendedQuote = quotes.find(q => q.isRecommended) || null;

    const summaryCards = [
        {
            title: 'Best Price',
            quote: bestPriceQuote,
            highlight: 'Save on treatment',
        },
        {
            title: 'Fastest Recovery Plan',
            quote: shortestStayQuote,
            highlight: shortestStayQuote?.totalStayDays ? `${shortestStayQuote.totalStayDays} days total stay` : '',
        },
        {
            title: 'Our Recommendation',
            quote: recommendedQuote,
            highlight: recommendedQuote ? 'Clinically preferred' : '',
        },
    ];

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h3>Compare Quotes</h3>
                {quotes.length > 3 && (
                    <div className={styles.selector}>
                        <label>Select quotes to compare:</label>
                        <div className={styles.checkboxes}>
                            {quotes.map(quote => (
                                <label key={quote.id} className={styles.checkbox}>
                                    <input
                                        type="checkbox"
                                        checked={selectedQuotes.has(quote.id) || (selectedQuotes.size === 0 && quotesToCompare.includes(quote))}
                                        onChange={() => toggleQuote(quote.id)}
                                    />
                                    <span>
                                        {quote.hospital?.name || 'Hospital'} - {quote.currency} {quote.costMin.toLocaleString()}
                                        {quote.isRecommended && ' ⭐'}
                                    </span>
                                </label>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {quotes.length > 1 && (
                <div className={styles.summaryGrid}>
                    {summaryCards.map((card) => (
                        <div key={card.title} className={styles.summaryCard}>
                            <p className={styles.summaryLabel}>{card.title}</p>
                            {card.quote ? (
                                <>
                                    <p className={styles.summaryValue}>
                                        {card.quote.currency}{' '}
                                        {card.quote.costMin === card.quote.costMax
                                            ? card.quote.costMin.toLocaleString()
                                            : `${card.quote.costMin.toLocaleString()} - ${card.quote.costMax.toLocaleString()}`}
                                    </p>
                                    <p className={styles.summaryMeta}>
                                        {card.quote.hospital?.name || card.quote.procedureName}
                                    </p>
                                    {card.highlight && (
                                        <p className={styles.summaryHighlight}>{card.highlight}</p>
                                    )}
                                    {onSelectQuote && (
                                        <button
                                            onClick={() => onSelectQuote(card.quote!.id)}
                                            className={styles.summaryButton}
                                            disabled={card.quote.status === 'ACCEPTED'}
                                        >
                                            {card.quote.status === 'ACCEPTED' ? 'Accepted' : 'Select Quote'}
                                        </button>
                                    )}
                                </>
                            ) : (
                                <p className={styles.summaryEmpty}>Not enough data yet</p>
                            )}
                        </div>
                    ))}
                </div>
            )}

            <div className={styles.tableWrapper}>
                <table className={styles.comparisonTable}>
                    <thead>
                        <tr>
                            <th>Feature</th>
                            {quotesToCompare.map(quote => (
                                <th key={quote.id} className={quote.isRecommended ? styles.recommended : ''}>
                                    <div className={styles.quoteHeader}>
                                        {quote.hospital?.name || 'Hospital'}
                                        {quote.isRecommended && <span className={styles.badge}>Recommended</span>}
                                        {quote.isPreferred && <span className={styles.preferredBadge}>⭐ Preferred</span>}
                                        {quote.isAlternative && !quote.isPreferred && <span className={styles.alternativeBadge}>Alternative</span>}
                                        {quote.status === 'ACCEPTED' && <span className={styles.acceptedBadge}>Accepted</span>}
                                        {quote.validUntil && new Date(quote.validUntil) < new Date() && (
                                            <span className={styles.expiredBadge}>Expired</span>
                                        )}
                                    </div>
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td className={styles.featureLabel}>Procedure</td>
                            {quotesToCompare.map(quote => (
                                <td key={quote.id}>{quote.procedureName}</td>
                            ))}
                        </tr>

                        {/* Clinical Section Header */}
                        <tr style={{ backgroundColor: '#f1f5f9' }}>
                            <td colSpan={quotesToCompare.length + 1} style={{ padding: '0.5rem 1rem', fontWeight: '800', fontSize: '0.75rem', color: '#475569', textTransform: 'uppercase', borderBottom: '2px solid #e2e8f0' }}>
                                Clinical Perspective
                            </td>
                        </tr>

                        {quotesToCompare.some(q => q.medicalOpinion) && (
                            <tr>
                                <td className={styles.featureLabel}>Medical Opinion</td>
                                {quotesToCompare.map(quote => (
                                    <td key={quote.id} className={styles.notes}>
                                        {quote.medicalOpinion || 'N/A'}
                                    </td>
                                ))}
                            </tr>
                        )}
                        {quotesToCompare.some(q => q.treatmentPlan) && (
                            <tr>
                                <td className={styles.featureLabel}>Treatment Plan</td>
                                {quotesToCompare.map(quote => (
                                    <td key={quote.id} className={styles.notes}>
                                        {quote.treatmentPlan || 'N/A'}
                                    </td>
                                ))}
                            </tr>
                        )}
                        {quotesToCompare.some(q => q.doctors && q.doctors.length > 0) && (
                            <tr>
                                <td className={styles.featureLabel}>Clinical Team</td>
                                {quotesToCompare.map(quote => (
                                    <td key={quote.id}>
                                        {quote.doctors && quote.doctors.length > 0 ? (
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                                {quote.doctors.map((doc, idx) => (
                                                    <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                        {doc.photoUrl && (
                                                            <img src={doc.photoUrl} alt={doc.name} style={{ width: '24px', height: '24px', borderRadius: '50%', objectFit: 'cover' }} />
                                                        )}
                                                        <div>
                                                            <div style={{ fontWeight: '600', fontSize: '0.8rem' }}>{doc.name}</div>
                                                            <div style={{ fontSize: '0.7rem', color: '#64748b' }}>{doc.specialization}</div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : 'N/A'}
                                    </td>
                                ))}
                            </tr>
                        )}

                        {/* Logistics Section Header */}
                        <tr style={{ backgroundColor: '#f1f5f9' }}>
                            <td colSpan={quotesToCompare.length + 1} style={{ padding: '0.5rem 1rem', fontWeight: '800', fontSize: '0.75rem', color: '#475569', textTransform: 'uppercase', borderBottom: '2px solid #e2e8f0' }}>
                                Financials & Logistics
                            </td>
                        </tr>

                        <tr>
                            <td className={styles.featureLabel}>Cost</td>
                            {quotesToCompare.map(quote => (
                                <td key={quote.id}>
                                    <strong className={styles.cost}>
                                        {quote.currency} {quote.costMin === quote.costMax
                                            ? quote.costMin.toLocaleString()
                                            : `${quote.costMin.toLocaleString()} - ${quote.costMax.toLocaleString()}`}
                                    </strong>
                                </td>
                            ))}
                        </tr>
                        {quotesToCompare.some(q => q.hospital) && (
                            <tr>
                                <td className={styles.featureLabel}>Hospital</td>
                                {quotesToCompare.map(quote => (
                                    <td key={quote.id}>
                                        {quote.hospital?.name || 'N/A'}
                                        {quote.hospital?.city && (
                                            <div className={styles.subtext}>{quote.hospital.city}</div>
                                        )}
                                    </td>
                                ))}
                            </tr>
                        )}
                        {quotesToCompare.some(q => q.hospitalStayDays) && (
                            <tr>
                                <td className={styles.featureLabel}>Hospital Stay</td>
                                {quotesToCompare.map(quote => (
                                    <td key={quote.id}>
                                        {quote.hospitalStayDays ? `${quote.hospitalStayDays} days` : 'N/A'}
                                    </td>
                                ))}
                            </tr>
                        )}
                        {quotesToCompare.some(q => q.totalStayDays) && (
                            <tr>
                                <td className={styles.featureLabel}>Total Stay</td>
                                {quotesToCompare.map(quote => (
                                    <td key={quote.id}>
                                        {quote.totalStayDays ? `${quote.totalStayDays} days` : 'N/A'}
                                    </td>
                                ))}
                            </tr>
                        )}
                        {quotesToCompare.some(q => q.roomType) && (
                            <tr>
                                <td className={styles.featureLabel}>Room Type</td>
                                {quotesToCompare.map(quote => (
                                    <td key={quote.id}>{quote.roomType || 'N/A'}</td>
                                ))}
                            </tr>
                        )}
                        {quotesToCompare.some(q => q.inclusions) && (
                            <tr>
                                <td className={styles.featureLabel}>Inclusions</td>
                                {quotesToCompare.map(quote => {
                                    const inclusions = parseJsonOrString(quote.inclusions);
                                    return (
                                        <td key={quote.id}>
                                            {inclusions.length > 0 ? (
                                                <ul className={styles.list}>
                                                    {inclusions.map((inc, idx) => (
                                                        <li key={idx}>{inc}</li>
                                                    ))}
                                                </ul>
                                            ) : 'N/A'}
                                        </td>
                                    );
                                })}
                            </tr>
                        )}
                        {quotesToCompare.some(q => q.exclusions) && (
                            <tr>
                                <td className={styles.featureLabel}>Exclusions</td>
                                {quotesToCompare.map(quote => {
                                    const exclusions = parseJsonOrString(quote.exclusions);
                                    return (
                                        <td key={quote.id}>
                                            {exclusions.length > 0 ? (
                                                <ul className={styles.list}>
                                                    {exclusions.map((exc, idx) => (
                                                        <li key={idx}>{exc}</li>
                                                    ))}
                                                </ul>
                                            ) : 'N/A'}
                                        </td>
                                    );
                                })}
                            </tr>
                        )}
                        {quotesToCompare.some(q => q.notes) && (
                            <tr>
                                <td className={styles.featureLabel}>Notes</td>
                                {quotesToCompare.map(quote => (
                                    <td key={quote.id} className={styles.notes}>
                                        {quote.notes || 'N/A'}
                                    </td>
                                ))}
                            </tr>
                        )}
                        <tr>
                            <td className={styles.featureLabel}>Date</td>
                            {quotesToCompare.map(quote => (
                                <td key={quote.id}>
                                    {new Date(quote.createdAt).toLocaleDateString()}
                                </td>
                            ))}
                        </tr>
                        {onSelectQuote && (
                            <tr>
                                <td className={styles.featureLabel}>Actions</td>
                                {quotesToCompare.map(quote => (
                                    <td key={quote.id}>
                                        <button
                                            onClick={() => onSelectQuote(quote.id)}
                                            className={styles.selectButton}
                                            disabled={quote.status === 'ACCEPTED'}
                                        >
                                            {quote.status === 'ACCEPTED' ? 'Accepted' : 'Select This Quote'}
                                        </button>
                                    </td>
                                ))}
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

