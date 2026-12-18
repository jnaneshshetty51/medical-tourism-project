'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Sparkles, TrendingUp, MapPin, DollarSign, Clock, Heart, Star, Download, Share2, ChevronRight, FileText } from 'lucide-react';
import styles from './results.module.css';

interface TreatmentRecommendation {
  id: string;
  name: string;
  slug: string;
  matchScore: number;
  reasons: string[];
  priceRange: string;
  duration: string;
  recoveryTime: string;
  successRate?: number;
  hospitalCount: number;
  category: string;
  topHospital?: {
    name: string;
    city: string;
    rating: number;
  };
}

interface QuizResults {
  recommendations: TreatmentRecommendation[];
  userProfile: {
    concern: string;
    urgency: string;
    budget: string;
    locations: string[];
    priorities: string[];
  };
  timestamp: string;
}

export default function TreatmentResultsPage() {
  const router = useRouter();
  const [results, setResults] = useState<QuizResults | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const stored = JSON.parse(sessionStorage.getItem('quiz-results') ?? 'null');
      if (Array.isArray(stored?.recommendations) && stored.recommendations.every(
        (item: TreatmentRecommendation) => item && typeof item.name === 'string' && typeof item.slug === 'string' && Array.isArray(item.reasons)
      )) {
        setResults({ ...stored, recommendations: stored.recommendations.filter((item: TreatmentRecommendation) => item.hospitalCount > 0 && !item.slug.startsWith('sample-')) });
        setLoading(false);
        return;
      }
    } catch {
      // Missing or unreadable results can be recreated by taking the quiz.
    }
    router.replace('/get-treatment-plan');
  }, [router]);

  const handleDownloadPDF = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>Loading your results...</div>
      </div>
    );
  }

  if (!results) {
    return null;
  }

  const topMatch = results.recommendations[0];

  if (!topMatch) return (
    <main className={styles.container}>
      <h1>No matching treatments found</h1>
      <p>You can browse the treatment directory or ask the team to review your enquiry.</p>
      <Link className={styles.viewDetailsButton} href="/treatments">Browse treatments</Link>
      <Link className={styles.submitButton} href="/get-treatment-plan/enquiry">Submit an enquiry</Link>
    </main>
  );

  return (
    <div className={styles.container}>
      {/* Hero Section */}
      <div className={styles.hero}>
        <div className={styles.heroContent}>
          <div className={styles.sparkleIcon}>
            <Sparkles size={50} />
          </div>
          <h1 className={styles.heroTitle}>Your treatment directory matches</h1>
          <p className={styles.heroSubtitle}>
            Options based on your preferences. A coordinator and clinical specialists review suitability.
          </p>
        </div>
      </div>

      {/* Actions Bar */}
      <div className={styles.actionsBar}>
        <div className={styles.actionsContent}>
          <div className={styles.resultsDate}>
            Results generated: {new Date(results.timestamp).toLocaleDateString()}
          </div>
          <div className={styles.actionButtons}>
            <button onClick={handleDownloadPDF} className={styles.downloadButton}>
              <Download size={18} />
              Print or save PDF
            </button>
            <Link href="/get-treatment-plan/enquiry" className={styles.submitButton}>
              <FileText size={18} />
              Submit Medical Request
            </Link>
          </div>
        </div>
      </div>

      {/* Top Match Highlight */}
      <div className={styles.topMatchSection}>
        <div className={styles.topMatchCard}>
          <div className={styles.topMatchBadge}>
            <Star size={16} />
            Directory match
          </div>
          <div className={styles.topMatchContent}>
            <div className={styles.topMatchLeft}>
              <h2 className={styles.topMatchTitle}>{topMatch.name}</h2>
              <p className={styles.topMatchCategory}>{topMatch.category}</p>
              <div className={styles.topMatchMeta}>
                <span className={styles.metaItem}>
                  <DollarSign size={16} />
                  {topMatch.priceRange}
                </span>
                <span className={styles.metaItem}>
                  <Clock size={16} />
                  {topMatch.duration}
                </span>
                <span className={styles.metaItem}>
                  <MapPin size={16} />
                  {topMatch.hospitalCount} hospitals
                </span>
              </div>
            </div>
          </div>
          <div className={styles.topMatchReasons}>
            <strong>How this matches your preferences</strong>
            <ul className={styles.reasonsList}>
              {topMatch.reasons.map((reason, idx) => (
                <li key={idx}>{reason}</li>
              ))}
            </ul>
          </div>
          <Link href={`/treatments/${topMatch.slug}`} className={styles.viewDetailsButton}>
            View Full Details
            <ChevronRight size={20} />
          </Link>
        </div>
      </div>

      {/* All Recommendations */}
      <div className={styles.recommendationsSection}>
        <h2 className={styles.sectionTitle}>All Recommendations</h2>
        <div className={styles.recommendationsGrid}>
          {results.recommendations.map((treatment) => (
            <div key={treatment.id} className={styles.recommendationCard}>
              <div className={styles.cardHeader}>
                <h3 className={styles.cardTitle}>{treatment.name}</h3>

              </div>
              <p className={styles.cardCategory}>{treatment.category}</p>
              
              <div className={styles.cardMeta}>
                <div className={styles.metaRow}>
                  <DollarSign size={16} className={styles.metaIcon} />
                  <span>{treatment.priceRange}</span>
                </div>
                <div className={styles.metaRow}>
                  <Clock size={16} className={styles.metaIcon} />
                  <span>{treatment.duration}</span>
                </div>
                <div className={styles.metaRow}>
                  <TrendingUp size={16} className={styles.metaIcon} />
                  <span>Recovery: {treatment.recoveryTime}</span>
                </div>
              </div>

              {treatment.successRate && (
                <div className={styles.successRate}>
                  <div className={styles.successBar}>
                    <div 
                      className={styles.successFill}
                      style={{ width: `${treatment.successRate}%` }}
                    />
                  </div>
                  <span className={styles.successText}>{treatment.successRate}% Success Rate</span>
                </div>
              )}

              <div className={styles.reasons}>
                <strong>Match Reasons:</strong>
                <ul>
                  {treatment.reasons.slice(0, 2).map((reason, idx) => (
                    <li key={idx}>{reason}</li>
                  ))}
                </ul>
              </div>

              <div className={styles.cardActions}>
                <Link href={`/treatments/${treatment.slug}`} className={styles.viewButton}>
                  View Details
                </Link>
                <Link href={`/hospitals?treatment=${treatment.slug}`} className={styles.hospitalsButton}>
                  {treatment.hospitalCount} Hospitals
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Next Steps CTA */}
      <div className={styles.ctaSection}>
        <div className={styles.ctaCard}>
          <h2 className={styles.ctaTitle}>Ready to Take the Next Step?</h2>
          <p className={styles.ctaText}>
            Our medical coordinators are ready to help you with detailed quotes, hospital selection, and travel arrangements.
          </p>
          <div className={styles.ctaButtons}>
            <Link href="/contact" className={styles.ctaPrimary}>
              Talk to a Coordinator
            </Link>
            <Link href="/hospitals" className={styles.ctaSecondary}>
              Browse Hospitals
            </Link>
          </div>
        </div>
      </div>

      {/* Retake Quiz */}
      <div className={styles.retakeSection}>
        <Link href="/get-treatment-plan" className={styles.retakeButton}>
          ← Retake Quiz
        </Link>
      </div>
    </div>
  );
}

