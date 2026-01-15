'use client';

import Image from 'next/image';
import { Sparkles, X, Rocket, Gift, TrendingUp } from 'lucide-react';
import { useOnboarding } from '@/contexts/OnboardingContext';
import styles from './WelcomeModal.module.css';

export default function WelcomeModal() {
  const { showWelcome, setShowWelcome, startOnboarding, skipOnboarding } = useOnboarding();

  if (!showWelcome) return null;

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <button
          onClick={() => setShowWelcome(false)}
          className={styles.closeButton}
          aria-label="Close"
        >
          <X size={24} />
        </button>

        <div className={styles.content}>
          <div className={styles.icon}>
            <Image
              src="/images/logo.png"
              alt="AstraVeda Logo"
              width={180}
              height={64}
              className="w-auto h-16 object-contain"
            />
          </div>

          <h2 className={styles.title}>Welcome to AstraVeda! 🎉</h2>

          <p className={styles.description}>
            Your journey to world-class medical care in India starts here.
            Let us show you around in just 2 minutes!
          </p>

          <div className={styles.features}>
            <div className={styles.feature}>
              <div className={styles.featureIcon}>
                <Rocket size={24} />
              </div>
              <div className={styles.featureText}>
                <strong>Quick Tour</strong>
                <span>Learn key features in 2 minutes</span>
              </div>
            </div>

            <div className={styles.feature}>
              <div className={styles.featureIcon}>
                <Gift size={24} />
              </div>
              <div className={styles.featureText}>
                <strong>Welcome Reward</strong>
                <span>Complete tour for exclusive discount</span>
              </div>
            </div>

            <div className={styles.feature}>
              <div className={styles.featureIcon}>
                <TrendingUp size={24} />
              </div>
              <div className={styles.featureText}>
                <strong>Personalized Experience</strong>
                <span>Customize your dashboard</span>
              </div>
            </div>
          </div>

          <div className={styles.actions}>
            <button onClick={startOnboarding} className={styles.startButton}>
              Start Tour
            </button>
            <button onClick={skipOnboarding} className={styles.skipButton}>
              Skip for Now
            </button>
          </div>

          <p className={styles.note}>
            You can restart the tour anytime from your profile settings
          </p>
        </div>
      </div>
    </div>
  );
}

