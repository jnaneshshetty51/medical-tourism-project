import CostCalculator from '@/components/calculator/CostCalculator';
import Link from 'next/link';
import { ArrowLeft, Calculator, TrendingDown, Shield, Clock } from 'lucide-react';
import styles from './page.module.css';

export default function CostCalculatorPage() {
  return (
    <div className={styles.container}>
      {/* Hero Section */}
      <div className={styles.hero}>
        <div className={styles.heroContent}>
          <Link href="/" className={styles.backButton}>
            <ArrowLeft size={20} />
            Back to Home
          </Link>
          <div className={styles.heroMain}>
            <div className={styles.heroIcon}>
              <Calculator size={48} />
            </div>
            <h1 className={styles.heroTitle}>Treatment Cost Calculator</h1>
            <p className={styles.heroSubtitle}>
              Get instant, transparent cost estimates for your medical treatment in India. 
              See detailed breakdowns and compare savings against US comparison prices.
            </p>
          </div>
        </div>
      </div>

      {/* Trust Badges */}
      <div className={styles.trustSection}>
        <div className={styles.trustGrid}>
          <div className={styles.trustBadge}>
            <TrendingDown className={styles.trustIcon} />
            <div className={styles.trustText}>
              <strong>Compare costs</strong>
              <span>US comparison prices</span>
            </div>
          </div>
          <div className={styles.trustBadge}>
            <Shield className={styles.trustIcon} />
            <div className={styles.trustText}>
              <strong>No Hidden Fees</strong>
              <span>Transparent Pricing</span>
            </div>
          </div>
          <div className={styles.trustBadge}>
            <Clock className={styles.trustIcon} />
            <div className={styles.trustText}>
              <strong>Instant Estimates</strong>
              <span>Real-time Calculation</span>
            </div>
          </div>
          <div className={styles.trustBadge}>
            <Calculator className={styles.trustIcon} />
            <div className={styles.trustText}>
              <strong>Detailed Breakdown</strong>
              <span>All Costs Included</span>
            </div>
          </div>
        </div>
      </div>

      {/* Calculator */}
      <div className={styles.calculatorSection}>
        <CostCalculator />
      </div>

      {/* Info Section */}
      <div className={styles.infoSection}>
        <div className={styles.infoContent}>
          <h2 className={styles.infoTitle}>What's Included in the Estimate?</h2>
          <div className={styles.infoGrid}>
            <div className={styles.infoCard}>
              <div className={styles.infoIcon}>💊</div>
              <h3>Treatment Cost</h3>
              <p>Complete medical procedure including surgeon fees, anesthesia, and medical supplies</p>
            </div>
            <div className={styles.infoCard}>
              <div className={styles.infoIcon}>🏥</div>
              <h3>Hospital Stay</h3>
              <p>Post-procedure care, nursing, meals, and room charges for recovery period</p>
            </div>
            <div className={styles.infoCard}>
              <div className={styles.infoIcon}>🏨</div>
              <h3>Accommodation</h3>
              <p>Hotel stay for patient and companions during non-hospital days</p>
            </div>
            <div className={styles.infoCard}>
              <div className={styles.infoIcon}>✈️</div>
              <h3>Flights & Visa</h3>
              <p>Round-trip flights and medical visa processing for all travelers</p>
            </div>
            <div className={styles.infoCard}>
              <div className={styles.infoIcon}>🚗</div>
              <h3>Local Transport</h3>
              <p>Airport transfers, hospital visits, and local transportation</p>
            </div>
            <div className={styles.infoCard}>
              <div className={styles.infoIcon}>🤝</div>
              <h3>Support Services</h3>
              <p>Medical coordinator, 24/7 assistance, and concierge services</p>
            </div>
          </div>
        </div>
      </div>

      {/* FAQ */}
      <div className={styles.faqSection}>
        <h2 className={styles.faqTitle}>Frequently Asked Questions</h2>
        <div className={styles.faqGrid}>
          <div className={styles.faqItem}>
            <h3>Is this the final price?</h3>
            <p>This is an estimate. Final costs may vary based on your specific medical condition, diagnostic tests required, and actual length of stay. We'll provide a detailed quote after our doctors review your reports.</p>
          </div>
          <div className={styles.faqItem}>
            <h3>What currency do hospitals accept?</h3>
            <p>Hospitals accept USD, EUR, GBP, and INR. We provide currency exchange rates and can help with payment in your preferred currency.</p>
          </div>
          <div className={styles.faqItem}>
            <h3>Are there any hidden costs?</h3>
            <p>No hidden fees! Our estimates include all major costs. Minor incidentals like personal shopping or extra meals may apply but are clearly communicated upfront.</p>
          </div>
          <div className={styles.faqItem}>
            <h3>Can I get a detailed quote?</h3>
            <p>Yes! Click "Get Detailed Quote" to share your requirements, and we'll provide a personalized quote from multiple hospitals within 24-48 hours.</p>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className={styles.ctaSection}>
        <h2>Ready for a Personalized Quote?</h2>
        <p>Share your medical reports and get detailed quotes from top hospitals</p>
        <div className={styles.ctaButtons}>
          <Link href="/get-treatment-plan" className={styles.ctaPrimary}>
            Get Personalized Quote
          </Link>
          <Link href="/hospitals" className={styles.ctaSecondary}>
            Browse Hospitals
          </Link>
        </div>
      </div>
    </div>
  );
}

