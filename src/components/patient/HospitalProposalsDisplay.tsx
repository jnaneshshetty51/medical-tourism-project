'use client';

import { useState } from 'react';
import { DollarSign, Building2, Calendar, ExternalLink, FileText, CheckCircle2, AlertCircle, TrendingUp } from 'lucide-react';
import QuoteBreakdown from './QuoteBreakdown';
import QuoteActions from './QuoteActions';
import styles from './HospitalProposalsDisplay.module.css';

interface Hospital {
    id: string;
    slug: string;
    name: string;
    city?: string | null;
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
    termsAndConditions?: string | null;
    isPreferred?: boolean;
    isAlternative?: boolean;
    hospital?: Hospital | null;
    isRecommended?: boolean;
    status?: string;
    createdAt: string;
}

interface HospitalProposalsDisplayProps {
    quotes: Quote[];
    onAccept: (quoteId: string) => void;
    onReject: (quoteId: string, reason?: string) => void;
    onRequestRevision: (quoteId: string, reason?: string) => void;
    onNegotiate: (quoteId: string, reason?: string, amount?: string) => void;
    onSelectAsPreferred: (quoteId: string) => void;
    onSelectAsAlternative: (quoteId: string) => void;
    onDownloadPDF: (quoteId: string) => void;
    onAskQuestion: (quoteId: string) => void;
    onCompare?: () => void;
    showComparison?: boolean;
}

export default function HospitalProposalsDisplay({
    quotes,
    onAccept,
    onReject,
    onRequestRevision,
    onNegotiate,
    onSelectAsPreferred,
    onSelectAsAlternative,
    onDownloadPDF,
    onAskQuestion,
    onCompare,
    showComparison = false,
}: HospitalProposalsDisplayProps) {
    if (!quotes || quotes.length === 0) {
        return (
            <div className={styles.container}>
                <div className={styles.header}>
                    <div className={styles.headerIcon}>
                        <DollarSign size={24} />
                    </div>
                    <div className={styles.headerContent}>
                        <h2 className={styles.title}>Commercial Quotes & Pricing</h2>
                        <p className={styles.subtitle}>
                            <strong>Pricing Information:</strong> These are commercial quotations from hospitals with cost estimates.
                            Medical opinions and clinical assessments are shown above.
                        </p>
                    </div>
                </div>
                <div className={styles.emptyState}>
                    <p>No quotes yet. Our team is reviewing your case and will share pricing proposals soon.</p>
                </div>
            </div>
        );
    }

    const formatCost = (quote: Quote) => {
        if (quote.costMin === quote.costMax) {
            return `${quote.currency} ${quote.costMin.toLocaleString()}`;
        }
        return `${quote.currency} ${quote.costMin.toLocaleString()} - ${quote.costMax.toLocaleString()}`;
    };

    const isExpired = (quote: Quote) => {
        return quote.validUntil && new Date(quote.validUntil) < new Date();
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div className={styles.headerIcon}>
                    <DollarSign size={24} />
                </div>
                <div className={styles.headerContent}>
                    <h2 className={styles.title}>
                        Commercial Quotes & Pricing ({quotes.length})
                    </h2>
                    <p className={styles.subtitle}>
                        <strong>Pricing Information:</strong> These are commercial quotations from hospitals with cost estimates.
                        Medical opinions and clinical assessments are shown above.
                    </p>
                </div>
            </div>

            {quotes.length > 1 && onCompare && (
                <div className={styles.compareButtonContainer}>
                    <button
                        onClick={onCompare}
                        className={styles.compareButton}
                    >
                        <TrendingUp size={18} />
                        {showComparison ? 'Hide Comparison' : 'Compare All Quotes'}
                    </button>
                </div>
            )}

            <div className={styles.quotesList}>
                {quotes.map((quote) => {
                    const expired = isExpired(quote);
                    const costText = formatCost(quote);

                    return (
                        <div key={quote.id} className={styles.quoteCard}>
                            {/* Quote Header */}
                            <div className={styles.quoteHeader}>
                                <div className={styles.quoteHeaderLeft}>
                                    <div className={styles.costSection}>
                                        <div className={styles.costIcon}>
                                            <DollarSign size={24} />
                                        </div>
                                        <div className={styles.costInfo}>
                                            <div className={styles.costAmount}>{costText}</div>
                                            <div className={styles.costLabel}>Commercial Quote</div>
                                        </div>
                                    </div>

                                    {quote.hospital && (
                                        <div className={styles.hospitalSection}>
                                            <div className={styles.hospitalIcon}>
                                                <Building2 size={18} />
                                            </div>
                                            <div className={styles.hospitalInfo}>
                                                <div className={styles.hospitalName}>
                                                    {quote.hospital.name}
                                                    {quote.hospital.city && (
                                                        <span className={styles.hospitalCity}>
                                                            {quote.hospital.city}
                                                        </span>
                                                    )}
                                                </div>
                                                {quote.hospital.slug && (
                                                    <a
                                                        href={`/hospitals/${quote.hospital.slug}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className={styles.hospitalLink}
                                                    >
                                                        <ExternalLink size={14} />
                                                        View Hospital Profile
                                                    </a>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className={styles.quoteHeaderRight}>
                                    <div className={styles.badges}>
                                        {quote.isRecommended && (
                                            <span className={styles.recommendedBadge}>
                                                <CheckCircle2 size={14} />
                                                Recommended
                                            </span>
                                        )}
                                        {expired && (
                                            <span className={styles.expiredBadge}>
                                                <AlertCircle size={14} />
                                                Expired
                                            </span>
                                        )}
                                        {quote.validUntil && !expired && (
                                            <span className={styles.validBadge}>
                                                <Calendar size={14} />
                                                Valid until {new Date(quote.validUntil).toLocaleDateString()}
                                            </span>
                                        )}
                                    </div>
                                    <div className={styles.quoteDate}>
                                        <Calendar size={14} />
                                        {new Date(quote.createdAt).toLocaleDateString()}
                                    </div>
                                </div>
                            </div>

                            {/* Quote Details */}
                            <div className={styles.quoteDetails}>
                                <div className={styles.detailsGrid}>
                                    <div className={styles.detailItem}>
                                        <strong>Procedure:</strong>
                                        <span>{quote.procedureName}</span>
                                    </div>
                                    {quote.hospitalStayDays && (
                                        <div className={styles.detailItem}>
                                            <strong>Hospital Stay:</strong>
                                            <span>{quote.hospitalStayDays} days</span>
                                        </div>
                                    )}
                                    {quote.totalStayDays && (
                                        <div className={styles.detailItem}>
                                            <strong>Total Stay:</strong>
                                            <span>{quote.totalStayDays} days</span>
                                        </div>
                                    )}
                                    {quote.roomType && (
                                        <div className={styles.detailItem}>
                                            <strong>Room Type:</strong>
                                            <span>{quote.roomType}</span>
                                        </div>
                                    )}
                                </div>

                                {quote.notes && (
                                    <div className={styles.notesSection}>
                                        <strong>Notes:</strong>
                                        <p>{quote.notes}</p>
                                    </div>
                                )}

                                {quote.inclusions && (
                                    <div className={styles.inclusionsSection}>
                                        <strong>Inclusions:</strong>
                                        <ul>
                                            {quote.inclusions.split('\n').filter(item => item.trim()).map((item, idx) => (
                                                <li key={idx}>{item.trim()}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                {quote.exclusions && (
                                    <div className={styles.exclusionsSection}>
                                        <strong>Exclusions:</strong>
                                        <ul>
                                            {quote.exclusions.split('\n').filter(item => item.trim()).map((item, idx) => (
                                                <li key={idx}>{item.trim()}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>

                            {/* Cost Breakdown */}
                            <QuoteBreakdown
                                costMin={quote.costMin}
                                costMax={quote.costMax}
                                currency={quote.currency}
                                costBreakdown={quote.costBreakdown}
                            />

                            {/* Terms & Conditions */}
                            {quote.termsAndConditions && (
                                <div className={styles.termsSection}>
                                    <div className={styles.termsHeader}>
                                        <FileText size={16} />
                                        <strong>Terms & Conditions</strong>
                                    </div>
                                    <div className={styles.termsContent}>
                                        {quote.termsAndConditions.split('\n').map((paragraph, idx) => (
                                            paragraph.trim() && (
                                                <p key={idx}>{paragraph.trim()}</p>
                                            )
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Quote Actions */}
                            <QuoteActions
                                quoteId={quote.id}
                                status={quote.status || 'PENDING'}
                                isPreferred={quote.isPreferred || false}
                                isAlternative={quote.isAlternative || false}
                                onAccept={() => onAccept(quote.id)}
                                onReject={(reason) => onReject(quote.id, reason)}
                                onRequestRevision={(reason) => onRequestRevision(quote.id, reason)}
                                onNegotiate={(reason, amount) => onNegotiate(quote.id, reason, amount)}
                                onSelectAsPreferred={() => onSelectAsPreferred(quote.id)}
                                onSelectAsAlternative={() => onSelectAsAlternative(quote.id)}
                                onDownloadPDF={() => onDownloadPDF(quote.id)}
                                onAskQuestion={() => onAskQuestion(quote.id)}
                            />
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

