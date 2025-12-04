'use client';

import { useEffect, useState } from 'react';
import { X, ArrowRight, ArrowLeft } from 'lucide-react';
import { useOnboarding } from '@/contexts/OnboardingContext';
import styles from './OnboardingTooltip.module.css';

export default function OnboardingTooltip() {
  const { isOnboardingActive, currentStep, steps, nextStep, prevStep, skipOnboarding, progress } = useOnboarding();
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const [tooltipPosition, setTooltipPosition] = useState<'top' | 'bottom' | 'left' | 'right'>('bottom');

  const currentStepData = steps[currentStep];

  useEffect(() => {
    if (isOnboardingActive && currentStepData?.target) {
      // Find target element
      const targetElement = document.querySelector(currentStepData.target);
      
      if (targetElement) {
        const rect = targetElement.getBoundingClientRect();
        const scrollTop = window.scrollY;
        const scrollLeft = window.scrollX;
        
        // Calculate position based on preferred position
        let top = 0;
        let left = 0;
        
        switch (currentStepData.position || 'bottom') {
          case 'top':
            top = rect.top + scrollTop - 200;
            left = rect.left + scrollLeft + rect.width / 2;
            setTooltipPosition('top');
            break;
          case 'bottom':
            top = rect.bottom + scrollTop + 20;
            left = rect.left + scrollLeft + rect.width / 2;
            setTooltipPosition('bottom');
            break;
          case 'left':
            top = rect.top + scrollTop + rect.height / 2;
            left = rect.left + scrollLeft - 320;
            setTooltipPosition('left');
            break;
          case 'right':
            top = rect.top + scrollTop + rect.height / 2;
            left = rect.right + scrollLeft + 20;
            setTooltipPosition('right');
            break;
        }
        
        setPosition({ top, left });
        
        // Highlight target element
        targetElement.classList.add('onboarding-highlight');
        
        // Scroll to element
        targetElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        
        return () => {
          targetElement.classList.remove('onboarding-highlight');
        };
      }
    }
  }, [isOnboardingActive, currentStep, currentStepData]);

  if (!isOnboardingActive || !currentStepData) return null;

  return (
    <>
      {/* Spotlight Overlay */}
      <div className={styles.spotlight} />

      {/* Tooltip */}
      <div
        className={`${styles.tooltip} ${styles[tooltipPosition]}`}
        style={currentStepData.target ? {
          position: 'absolute',
          top: `${position.top}px`,
          left: `${position.left}px`,
          transform: tooltipPosition === 'bottom' || tooltipPosition === 'top' 
            ? 'translateX(-50%)' 
            : tooltipPosition === 'right' 
            ? 'translateY(-50%)'
            : 'translateX(-100%) translateY(-50%)',
        } : undefined}
      >
        <div className={styles.tooltipHeader}>
          <div className={styles.stepInfo}>
            <span className={styles.stepNumber}>Step {currentStep + 1}/{steps.length}</span>
            <div className={styles.progressBar}>
              <div className={styles.progressFill} style={{ width: `${progress}%` }} />
            </div>
          </div>
          <button onClick={skipOnboarding} className={styles.tooltipClose}>
            <X size={18} />
          </button>
        </div>

        <div className={styles.tooltipBody}>
          <h3 className={styles.tooltipTitle}>{currentStepData.title}</h3>
          <p className={styles.tooltipDescription}>{currentStepData.description}</p>
          
          {currentStepData.action && (
            <div className={styles.actionHint}>
              👉 {currentStepData.action}
            </div>
          )}
        </div>

        <div className={styles.tooltipFooter}>
          <button
            onClick={prevStep}
            disabled={currentStep === 0}
            className={styles.navButton}
          >
            <ArrowLeft size={18} />
            Back
          </button>
          
          <button onClick={skipOnboarding} className={styles.skipLink}>
            Skip Tour
          </button>
          
          <button onClick={nextStep} className={styles.nextButton}>
            {currentStep === steps.length - 1 ? 'Finish' : 'Next'}
            <ArrowRight size={18} />
          </button>
        </div>

        {/* Arrow pointer */}
        <div className={styles.arrow} />
      </div>
    </>
  );
}

