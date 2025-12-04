'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';

interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  target?: string; // CSS selector
  position?: 'top' | 'bottom' | 'left' | 'right';
  action?: string;
  completed: boolean;
}

interface OnboardingContextType {
  isOnboardingActive: boolean;
  currentStep: number;
  steps: OnboardingStep[];
  progress: number;
  startOnboarding: () => void;
  skipOnboarding: () => void;
  completeStep: (stepId: string) => void;
  nextStep: () => void;
  prevStep: () => void;
  completeOnboarding: () => void;
  showWelcome: boolean;
  setShowWelcome: (show: boolean) => void;
}

const OnboardingContext = createContext<OnboardingContextType | undefined>(undefined);

const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    id: 'welcome',
    title: 'Welcome to AstraVeda! 👋',
    description: 'Let\'s take a quick tour to help you get started. This will only take 2 minutes.',
    completed: false,
  },
  {
    id: 'explore-treatments',
    title: 'Explore Treatments',
    description: 'Browse our 500+ treatment options across all major specialties.',
    target: '[data-onboarding="treatments-link"]',
    position: 'bottom',
    action: 'Click to explore treatments',
    completed: false,
  },
  {
    id: 'cost-calculator',
    title: 'Calculate Your Costs',
    description: 'Get instant cost estimates with our interactive calculator. See how much you can save!',
    target: '[data-onboarding="calculator-link"]',
    position: 'bottom',
    action: 'Try the calculator',
    completed: false,
  },
  {
    id: 'live-chat',
    title: 'Need Help? Chat With Us',
    description: 'Our support team is here 24/7. Click the chat bubble anytime for instant assistance.',
    target: '[data-onboarding="chat-bubble"]',
    position: 'left',
    action: 'Open live chat',
    completed: false,
  },
  {
    id: 'treatment-quiz',
    title: 'Find Your Perfect Treatment',
    description: 'Take our smart quiz to get personalized treatment recommendations matched to your needs.',
    target: '[data-onboarding="quiz-link"]',
    position: 'bottom',
    action: 'Take the quiz',
    completed: false,
  },
  {
    id: 'compare-treatments',
    title: 'Compare Treatments',
    description: 'Compare up to 3 treatments side-by-side to make an informed decision.',
    target: '[data-onboarding="compare-link"]',
    position: 'bottom',
    action: 'Compare now',
    completed: false,
  },
  {
    id: 'success-stories',
    title: 'Watch Success Stories',
    description: 'Get inspired by real patient testimonials. See transformations and hear authentic experiences.',
    completed: false,
  },
  {
    id: 'complete-profile',
    title: 'Complete Your Profile',
    description: 'Add your information to get personalized recommendations and faster quotes.',
    completed: false,
  },
];

export function OnboardingProvider({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const [isOnboardingActive, setIsOnboardingActive] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [steps, setSteps] = useState<OnboardingStep[]>(ONBOARDING_STEPS);
  const [showWelcome, setShowWelcome] = useState(false);

  // Check if user has completed onboarding
  useEffect(() => {
    if (status === 'authenticated' && session?.user) {
      const hasCompletedOnboarding = localStorage.getItem(`onboarding-completed-${session.user.id}`);
      
      if (!hasCompletedOnboarding) {
        // Show welcome modal for new users
        setTimeout(() => {
          setShowWelcome(true);
        }, 1000);
      }
    } else if (status === 'unauthenticated') {
      // For guest users
      const hasSeenOnboarding = localStorage.getItem('onboarding-seen-guest');
      if (!hasSeenOnboarding) {
        setTimeout(() => {
          setShowWelcome(true);
        }, 1500);
      }
    }
  }, [session, status]);

  const progress = Math.round((steps.filter(s => s.completed).length / steps.length) * 100);

  const startOnboarding = () => {
    setIsOnboardingActive(true);
    setShowWelcome(false);
    setCurrentStep(0);
  };

  const skipOnboarding = () => {
    setIsOnboardingActive(false);
    setShowWelcome(false);
    const userId = session?.user?.id || 'guest';
    localStorage.setItem(`onboarding-completed-${userId}`, 'skipped');
    localStorage.setItem('onboarding-seen-guest', 'true');
  };

  const completeStep = (stepId: string) => {
    setSteps(prev => prev.map(step => 
      step.id === stepId ? { ...step, completed: true } : step
    ));
    
    // Save progress
    const userId = session?.user?.id || 'guest';
    localStorage.setItem(`onboarding-progress-${userId}`, JSON.stringify(steps));
  };

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      completeStep(steps[currentStep].id);
      setCurrentStep(prev => prev + 1);
    } else {
      completeOnboarding();
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const completeOnboarding = () => {
    completeStep(steps[currentStep].id);
    setIsOnboardingActive(false);
    
    const userId = session?.user?.id || 'guest';
    localStorage.setItem(`onboarding-completed-${userId}`, 'true');
    localStorage.setItem('onboarding-seen-guest', 'true');
    
    // Save all steps as completed
    const allCompleted = steps.map(s => ({ ...s, completed: true }));
    localStorage.setItem(`onboarding-progress-${userId}`, JSON.stringify(allCompleted));
    
    // Show completion reward
    setTimeout(() => {
      alert('🎉 Congratulations! You\'ve completed the tour. Check your profile for a special welcome discount!');
    }, 500);
  };

  const value = {
    isOnboardingActive,
    currentStep,
    steps,
    progress,
    startOnboarding,
    skipOnboarding,
    completeStep,
    nextStep,
    prevStep,
    completeOnboarding,
    showWelcome,
    setShowWelcome,
  };

  return (
    <OnboardingContext.Provider value={value}>
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboarding() {
  const context = useContext(OnboardingContext);
  if (context === undefined) {
    throw new Error('useOnboarding must be used within OnboardingProvider');
  }
  return context;
}

