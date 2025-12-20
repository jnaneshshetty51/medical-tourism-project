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
    // Load results from sessionStorage
    const savedResults = sessionStorage.getItem('quiz-results');
    if (savedResults) {
      setResults(JSON.parse(savedResults));
    } else {
      // Redirect back to quiz if no results
      router.push('/get-treatment-plan');
    }
    setLoading(false);
  }, [router]);

  const handleSaveResults = async () => {
    try {
      const response = await fetch('/api/patient/quiz-results', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(results),
      });

      if (response.ok) {
        alert('Results saved to your profile!');
      }
    } catch (error) {
      console.error('Error saving results:', error);
    }
  };

  const handleDownloadPDF = () => {
    window.print();
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'My Treatment Recommendations - AstraVeda',
          text: 'Check out my personalized treatment recommendations!',
          url: window.location.href,
        });
      } catch (error) {
        console.log('Share cancelled');
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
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

  return (
    <div className={styles.container}>
      {/* Hero Section */}
      <div className={styles.hero}>
        <div className={styles.heroContent}>
          <div className={styles.sparkleIcon}>
            <Sparkles size={50} />
          </div>
          <h1 className={styles.heroTitle}>Your Personalized Treatment Plan</h1>
          <p className={styles.heroSubtitle}>
            Based on your responses, we've found {results.recommendations.length} treatments that match your needs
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
            <button onClick={handleSaveResults} className={styles.saveButton}>
              <Heart size={18} />
              Save to Profile
            </button>
            <button onClick={handleDownloadPDF} className={styles.downloadButton}>
              <Download size={18} />
              Download PDF
            </button>
            <button onClick={handleShare} className={styles.shareButton}>
              <Share2 size={18} />
              Share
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
            Best Match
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
            <div className={styles.topMatchRight}>
              <div className={styles.matchScoreCircle}>
                <svg className={styles.progressRing} width="120" height="120">
                  <circle
                    className={styles.progressRingBackground}
                    stroke="#e5e7eb"
                    strokeWidth="8"
                    fill="transparent"
                    r="52"
                    cx="60"
                    cy="60"
                  />
                  <circle
                    className={styles.progressRingProgress}
                    stroke="url(#gradient)"
                    strokeWidth="8"
                    fill="transparent"
                    r="52"
                    cx="60"
                    cy="60"
                    strokeDasharray={`${2 * Math.PI * 52}`}
                    strokeDashoffset={`${2 * Math.PI * 52 * (1 - topMatch.matchScore / 100)}`}
                  />
                  <defs>
                    <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#11766e" />
                      <stop offset="100%" stopColor="#14b8a6" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className={styles.scoreValue}>{topMatch.matchScore}%</div>
              </div>
              <div className={styles.matchLabel}>Match Score</div>
            </div>
          </div>
          <div className={styles.topMatchReasons}>
            <strong>Why this is a great match:</strong>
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
                <div className={styles.matchBadge}>
                  {treatment.matchScore}% Match
                </div>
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

