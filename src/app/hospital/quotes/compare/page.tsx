'use client';

import { useState, useEffect } from 'react';
import styles from './compare.module.css';

interface Quote {
  id: string;
  treatmentName: string;
  totalPrice: number;
  currency: string;
  hospital: {
    name: string;
    location: string;
  };
  items: any[];
  inclusions: string[];
  exclusions: string[];
  validUntil: string;
}

export default function ComparativeQuotesPage() {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [selectedQuotes, setSelectedQuotes] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchQuotes();
  }, []);

  const fetchQuotes = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/hospital/quotes?status=SENT');
      const data = await response.json();
      if (response.ok) {
        setQuotes(data.quotes || []);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleQuoteSelection = (quoteId: string) => {
    if (selectedQuotes.includes(quoteId)) {
      setSelectedQuotes(selectedQuotes.filter((id) => id !== quoteId));
    } else if (selectedQuotes.length < 4) {
      setSelectedQuotes([...selectedQuotes, quoteId]);
    }
  };

  const getSelectedQuoteDetails = () => {
    return quotes.filter((q) => selectedQuotes.includes(q.id));
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>⚖️ Comparative Quote Builder</h1>
          <p className={styles.subtitle}>
            Compare quotes side-by-side to help patients make informed decisions
          </p>
        </div>
      </div>

      <div className={styles.instructions}>
        <div className={styles.instructionItem}>
          <span className={styles.step}>1</span>
          <span>Select up to 4 quotes to compare</span>
        </div>
        <div className={styles.instructionItem}>
          <span className={styles.step}>2</span>
          <span>Review differences in pricing, inclusions, and features</span>
        </div>
        <div className={styles.instructionItem}>
          <span className={styles.step}>3</span>
          <span>Generate comparison report for patient</span>
        </div>
      </div>

      {selectedQuotes.length > 0 && (
        <div className={styles.selectedInfo}>
          <span>
            {selectedQuotes.length} quote{selectedQuotes.length > 1 ? 's' : ''} selected
          </span>
          {selectedQuotes.length >= 2 && (
            <button className={styles.compareButton}>
              Compare Selected Quotes
            </button>
          )}
        </div>
      )}

      {/* Quote Selection Grid */}
      <div className={styles.quotesGrid}>
        {loading ? (
          <div className={styles.loading}>Loading quotes...</div>
        ) : quotes.length === 0 ? (
          <div className={styles.empty}>No quotes available for comparison</div>
        ) : (
          quotes.map((quote) => (
            <div
              key={quote.id}
              className={`${styles.quoteCard} ${
                selectedQuotes.includes(quote.id) ? styles.selected : ''
              }`}
              onClick={() => toggleQuoteSelection(quote.id)}
            >
              <div className={styles.quoteHeader}>
                <h3>{quote.treatmentName}</h3>
                {selectedQuotes.includes(quote.id) && (
                  <span className={styles.checkmark}>✓</span>
                )}
              </div>
              <div className={styles.quotePrice}>
                {quote.currency} {quote.totalPrice.toLocaleString()}
              </div>
              <div className={styles.quoteInfo}>
                <div>
                  <strong>Hospital:</strong> {quote.hospital?.name || 'N/A'}
                </div>
                <div>
                  <strong>Valid Until:</strong>{' '}
                  {quote.validUntil
                    ? new Date(quote.validUntil).toLocaleDateString()
                    : 'N/A'}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Comparison Table */}
      {selectedQuotes.length >= 2 && (
        <div className={styles.comparisonSection}>
          <h2>Side-by-Side Comparison</h2>
          <div className={styles.comparisonTable}>
            <table>
              <thead>
                <tr>
                  <th>Feature</th>
                  {getSelectedQuoteDetails().map((quote) => (
                    <th key={quote.id}>{quote.treatmentName}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Total Price</strong></td>
                  {getSelectedQuoteDetails().map((quote) => (
                    <td key={quote.id}>
                      {quote.currency} {quote.totalPrice.toLocaleString()}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td><strong>Hospital</strong></td>
                  {getSelectedQuoteDetails().map((quote) => (
                    <td key={quote.id}>{quote.hospital?.name || 'N/A'}</td>
                  ))}
                </tr>
                <tr>
                  <td><strong>Valid Until</strong></td>
                  {getSelectedQuoteDetails().map((quote) => (
                    <td key={quote.id}>
                      {quote.validUntil
                        ? new Date(quote.validUntil).toLocaleDateString()
                        : 'N/A'}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

