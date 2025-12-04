'use client';

import { useState } from 'react';
import { Trophy, X } from 'lucide-react';
import { useOnboarding } from '@/contexts/OnboardingContext';
import styles from './OnboardingProgress.module.css';

export default function OnboardingProgress() {
  const { progress, steps } = useOnboarding();
  const [isExpanded, setIsExpanded] = useState(false);
  const [showProgress, setShowProgress] = useState(true);

  const completedCount = steps.filter(s => s.completed).length;
  const totalCount = steps.length;

  // Don't show if user completed onboarding
  if (progress === 100) return null;

  // Don't show if user dismissed
  if (!showProgress) return null;

  return (
    <div className={`${styles.container} ${isExpanded ? styles.expanded : ''}`}>
      <div className={styles.header} onClick={() => setIsExpanded(!isExpanded)}>
        <div className={styles.icon}>
          <Trophy size={20} />
        </div>
        <div className={styles.info}>
          <div className={styles.title}>Getting Started</div>
          <div className={styles.subtitle}>{completedCount}/{totalCount} completed</div>
        </div>
        <div className={styles.progressCircle}>
          <svg width="40" height="40">
            <circle
              cx="20"
              cy="20"
              r="16"
              fill="none"
              stroke="#e5e7eb"
              strokeWidth="3"
            />
            <circle
              cx="20"
              cy="20"
              r="16"
              fill="none"
              stroke="url(#gradient)"
              strokeWidth="3"
              strokeDasharray={`${2 * Math.PI * 16}`}
              strokeDashoffset={`${2 * Math.PI * 16 * (1 - progress / 100)}`}
              transform="rotate(-90 20 20)"
            />
            <defs>
              <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#11766e" />
                <stop offset="100%" stopColor="#14b8a6" />
              </linearGradient>
            </defs>
            <text
              x="20"
              y="24"
              textAnchor="middle"
              fontSize="10"
              fontWeight="bold"
              fill="#11766e"
            >
              {progress}%
            </text>
          </svg>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            setShowProgress(false);
          }}
          className={styles.closeButton}
        >
          <X size={16} />
        </button>
      </div>

      {isExpanded && (
        <div className={styles.body}>
          {steps.map((step, index) => (
            <div key={step.id} className={`${styles.step} ${step.completed ? styles.completed : ''}`}>
              <div className={styles.stepIcon}>
                {step.completed ? '✓' : index + 1}
              </div>
              <div className={styles.stepContent}>
                <div className={styles.stepTitle}>{step.title}</div>
                <div className={styles.stepDescription}>{step.description}</div>
              </div>
            </div>
          ))}
          
          {progress === 100 && (
            <div className={styles.reward}>
              <Trophy className={styles.rewardIcon} />
              <strong>Congratulations!</strong>
              <span>You've unlocked a 10% welcome discount! Check your profile.</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

