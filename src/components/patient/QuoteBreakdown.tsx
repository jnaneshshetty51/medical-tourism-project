'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import styles from './QuoteBreakdown.module.css';

interface CostBreakdown {
    procedure?: number;
    stay?: number;
    medications?: number;
    diagnostics?: number;
    consultation?: number;
    surgery?: number;
    anesthesia?: number;
    postOpCare?: number;
    other?: number;
    [key: string]: number | undefined;
}

interface QuoteBreakdownProps {
    costMin: number;
    costMax: number;
    currency: string;
    costBreakdown?: string | null;
}

export default function QuoteBreakdown({
    costMin,
    costMax,
    currency,
    costBreakdown,
}: QuoteBreakdownProps) {
    const [isExpanded, setIsExpanded] = useState(false);

    let breakdown: CostBreakdown | null = null;
    if (costBreakdown) {
        try {
            breakdown = typeof costBreakdown === 'string' 
                ? JSON.parse(costBreakdown) 
                : costBreakdown;
        } catch (e) {
            console.error('Error parsing cost breakdown:', e);
        }
    }

    if (!breakdown || Object.keys(breakdown).length === 0) {
        return null;
    }

    const totalFromBreakdown = Object.values(breakdown).reduce((sum: number, val) => sum + (val || 0), 0);
    const averageCost = (costMin + costMax) / 2;

    const formatAmount = (amount: number) => {
        return `${currency} ${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    };

    const getCategoryLabel = (key: string): string => {
        const labels: Record<string, string> = {
            procedure: 'Procedure/Surgery',
            stay: 'Hospital Stay',
            medications: 'Medications',
            diagnostics: 'Diagnostics & Tests',
            consultation: 'Consultation Fees',
            surgery: 'Surgery',
            anesthesia: 'Anesthesia',
            postOpCare: 'Post-Operative Care',
            other: 'Other Expenses',
        };
        return labels[key] || key.charAt(0).toUpperCase() + key.slice(1);
    };

    return (
        <div className={styles.container}>
            <button
                onClick={() => setIsExpanded(!isExpanded)}
                className={styles.toggleButton}
            >
                <span>Detailed Cost Breakdown</span>
                {isExpanded ? (
                    <ChevronUp className={styles.icon} />
                ) : (
                    <ChevronDown className={styles.icon} />
                )}
            </button>

            {isExpanded && (
                <div className={styles.breakdown}>
                    <div className={styles.breakdownTable}>
                        {Object.entries(breakdown)
                            .filter(([_, value]) => value && value > 0)
                            .map(([key, value]) => (
                                <div key={key} className={styles.breakdownRow}>
                                    <span className={styles.category}>{getCategoryLabel(key)}</span>
                                    <span className={styles.amount}>{formatAmount(value || 0)}</span>
                                </div>
                            ))}
                        <div className={styles.totalRow}>
                            <span className={styles.totalLabel}>Subtotal (from breakdown)</span>
                            <span className={styles.totalAmount}>{formatAmount(totalFromBreakdown)}</span>
                        </div>
                        <div className={styles.note}>
                            <small>
                                Note: The quoted range ({formatAmount(costMin)} - {formatAmount(costMax)}) 
                                may include additional costs not itemized above.
                            </small>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

