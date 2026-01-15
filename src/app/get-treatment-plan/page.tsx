'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight, Check, Sparkles, Heart, Clock, MapPin, DollarSign } from 'lucide-react';
import { saveToSession, restoreFromSession, clearSession } from '@/lib/autosave';
import styles from './quiz.module.css';

interface QuizAnswer {
  questionId: string;
  answer: string | string[] | number;
}

interface QuizQuestion {
  id: string;
  title: string;
  subtitle?: string;
  type: 'single' | 'multiple' | 'range' | 'text';
  options?: { value: string; label: string; icon?: string }[];
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  required: boolean;
}

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'concern',
    title: 'What brings you to AstraVeda today?',
    subtitle: 'Select your primary medical concern',
    type: 'single',
    options: [
      { value: 'cardiac', label: 'Heart & Cardiac Care', icon: '❤️' },
      { value: 'cancer', label: 'Cancer Treatment', icon: '🎗️' },
      { value: 'orthopedic', label: 'Orthopedic Surgery', icon: '🦴' },
      { value: 'cosmetic', label: 'Cosmetic Surgery', icon: '✨' },
      { value: 'dental', label: 'Dental Care', icon: '🦷' },
      { value: 'fertility', label: 'IVF & Fertility', icon: '👶' },
      { value: 'neurology', label: 'Neurology & Brain', icon: '🧠' },
      { value: 'transplant', label: 'Organ Transplant', icon: '🫀' },
      { value: 'wellness', label: 'Wellness & Ayurveda', icon: '🧘' },
      { value: 'other', label: 'Other', icon: '🏥' },
    ],
    required: true,
  },
  {
    id: 'urgency',
    title: 'How urgent is your treatment?',
    subtitle: 'Help us prioritize your care',
    type: 'single',
    options: [
      { value: 'emergency', label: 'Emergency (Within 1 week)', icon: '🚨' },
      { value: 'urgent', label: 'Urgent (Within 1 month)', icon: '⏰' },
      { value: 'soon', label: 'Soon (Within 3 months)', icon: '📅' },
      { value: 'planning', label: 'Planning Ahead (3-6 months)', icon: '🗓️' },
      { value: 'exploring', label: 'Just Exploring Options', icon: '🔍' },
    ],
    required: true,
  },
  {
    id: 'budget',
    title: 'What is your budget range?',
    subtitle: 'All prices in USD (approximate)',
    type: 'single',
    options: [
      { value: '0-5000', label: 'Under $5,000', icon: '💵' },
      { value: '5000-10000', label: '$5,000 - $10,000', icon: '💵' },
      { value: '10000-20000', label: '$10,000 - $20,000', icon: '💰' },
      { value: '20000-50000', label: '$20,000 - $50,000', icon: '💰' },
      { value: '50000+', label: 'Above $50,000', icon: '💎' },
      { value: 'flexible', label: 'Flexible / Need Guidance', icon: '🤝' },
    ],
    required: true,
  },
  {
    id: 'location',
    title: 'Which cities are you considering?',
    subtitle: 'Select all that interest you',
    type: 'multiple',
    options: [
      { value: 'delhi', label: 'Delhi NCR', icon: '🏛️' },
      { value: 'mumbai', label: 'Mumbai', icon: '🌊' },
      { value: 'bangalore', label: 'Bangalore', icon: '🌳' },
      { value: 'chennai', label: 'Chennai', icon: '🏖️' },
      { value: 'hyderabad', label: 'Hyderabad', icon: '🏰' },
      { value: 'pune', label: 'Pune', icon: '🏔️' },
      { value: 'kolkata', label: 'Kolkata', icon: '🎭' },
      { value: 'kerala', label: 'Kerala (Wellness)', icon: '🥥' },
      { value: 'any', label: 'Open to Any City', icon: '🌍' },
    ],
    required: true,
  },
  {
    id: 'medical-history',
    title: 'Do you have any existing conditions?',
    subtitle: 'Select all that apply (optional)',
    type: 'multiple',
    options: [
      { value: 'diabetes', label: 'Diabetes', icon: '🩺' },
      { value: 'hypertension', label: 'High Blood Pressure', icon: '💊' },
      { value: 'heart', label: 'Heart Condition', icon: '❤️' },
      { value: 'respiratory', label: 'Respiratory Issues', icon: '🫁' },
      { value: 'allergies', label: 'Allergies', icon: '🤧' },
      { value: 'none', label: 'None', icon: '✅' },
    ],
    required: false,
  },
  {
    id: 'priorities',
    title: 'What matters most to you?',
    subtitle: 'Select your top 3 priorities',
    type: 'multiple',
    options: [
      { value: 'cost', label: 'Affordable Cost', icon: '💰' },
      { value: 'quality', label: 'Top Quality Care', icon: '⭐' },
      { value: 'experience', label: 'Doctor Experience', icon: '👨‍⚕️' },
      { value: 'technology', label: 'Latest Technology', icon: '🔬' },
      { value: 'recovery', label: 'Fast Recovery', icon: '⚡' },
      { value: 'location', label: 'Convenient Location', icon: '📍' },
      { value: 'support', label: 'Post-Treatment Support', icon: '🤝' },
      { value: 'accreditation', label: 'International Accreditation', icon: '🏆' },
    ],
    required: true,
  },
  {
    id: 'companion',
    title: 'Will you be traveling with someone?',
    subtitle: 'This helps us plan accommodation',
    type: 'single',
    options: [
      { value: 'alone', label: 'Traveling Alone', icon: '👤' },
      { value: 'one', label: 'With 1 Companion', icon: '👥' },
      { value: 'two', label: 'With 2 Companions', icon: '👨‍👩‍👦' },
      { value: 'family', label: 'With Family (3+)', icon: '👨‍👩‍👧‍👦' },
    ],
    required: false,
  },
];

export default function TreatmentPlanQuiz() {
  const { data: session } = useSession();
  const router = useRouter();
  
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswer[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showResults, setShowResults] = useState(false);

  const STORAGE_KEY = 'treatment-plan-quiz-draft';

  // Restore saved progress on mount
  useEffect(() => {
    const saved = restoreFromSession<{ currentStep: number; answers: QuizAnswer[] }>(STORAGE_KEY);
    if (saved) {
      setCurrentStep(saved.currentStep || 0);
      setAnswers(saved.answers || []);
    }
  }, []);

  // Autosave progress whenever answers or step changes
  useEffect(() => {
    if (answers.length > 0 || currentStep > 0) {
      saveToSession(STORAGE_KEY, {
        currentStep,
        answers,
      });
    }
  }, [currentStep, answers]);

  // Warn before leaving with unsaved progress
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (answers.length > 0) {
        e.preventDefault();
        e.returnValue = 'You have unsaved quiz progress. Are you sure you want to leave?';
        return e.returnValue;
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [answers]);

  const currentQuestion = QUIZ_QUESTIONS[currentStep];
  const progress = ((currentStep + 1) / QUIZ_QUESTIONS.length) * 100;

  const getCurrentAnswer = () => {
    const answer = answers.find(a => a.questionId === currentQuestion.id);
    return answer?.answer;
  };

  const handleAnswer = (value: string) => {
    const existingAnswerIndex = answers.findIndex(a => a.questionId === currentQuestion.id);
    
    if (currentQuestion.type === 'multiple') {
      const currentAnswer = getCurrentAnswer() as string[] || [];
      let newAnswer: string[];
      
      if (currentAnswer.includes(value)) {
        newAnswer = currentAnswer.filter(v => v !== value);
      } else {
        newAnswer = [...currentAnswer, value];
      }
      
      const newAnswers = [...answers];
      if (existingAnswerIndex >= 0) {
        newAnswers[existingAnswerIndex] = { questionId: currentQuestion.id, answer: newAnswer };
      } else {
        newAnswers.push({ questionId: currentQuestion.id, answer: newAnswer });
      }
      setAnswers(newAnswers);
    } else {
      const newAnswers = [...answers];
      if (existingAnswerIndex >= 0) {
        newAnswers[existingAnswerIndex] = { questionId: currentQuestion.id, answer: value };
      } else {
        newAnswers.push({ questionId: currentQuestion.id, answer: value });
      }
      setAnswers(newAnswers);
    }
  };

  const canProceed = () => {
    if (!currentQuestion.required) return true;
    
    const answer = getCurrentAnswer();
    if (currentQuestion.type === 'multiple') {
      return Array.isArray(answer) && answer.length > 0;
    }
    return answer !== undefined && answer !== '';
  };

  const handleNext = () => {
    if (currentStep < QUIZ_QUESTIONS.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      handleSubmit();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    
    try {
      const response = await fetch('/api/treatment-recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          answers,
          userId: session?.user?.id,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        // Store results in sessionStorage
        sessionStorage.setItem('quiz-results', JSON.stringify(data));
        // Clear draft after successful submission
        clearSession(STORAGE_KEY);
        setShowResults(true);
        router.push('/get-treatment-plan/results');
      }
    } catch (error) {
      console.error('Error submitting quiz:', error);
      alert('Failed to get recommendations. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isSelected = (value: string) => {
    const answer = getCurrentAnswer();
    if (currentQuestion.type === 'multiple') {
      return Array.isArray(answer) && answer.includes(value);
    }
    return answer === value;
  };

  return (
    <div className={styles.container}>
      {/* Hero Section */}
      <div className={styles.hero}>
        <div className={styles.heroContent}>
          <div className={styles.sparkleIcon}>
            <Sparkles size={40} />
          </div>
          <h1 className={styles.heroTitle}>Find Your Perfect Treatment</h1>
          <p className={styles.heroSubtitle}>
            Answer a few questions and we'll recommend the best treatment options tailored just for you
          </p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className={styles.progressSection}>
        <div className={styles.progressContainer}>
          <div className={styles.progressBar}>
            <div 
              className={styles.progressFill}
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className={styles.progressText}>
            Question {currentStep + 1} of {QUIZ_QUESTIONS.length}
          </div>
        </div>
      </div>

      {/* Quiz Content */}
      <div className={styles.quizCard}>
        <div className={styles.questionSection}>
          <div className={styles.questionNumber}>
            Question {currentStep + 1}
          </div>
          <h2 className={styles.questionTitle}>{currentQuestion.title}</h2>
          {currentQuestion.subtitle && (
            <p className={styles.questionSubtitle}>{currentQuestion.subtitle}</p>
          )}
        </div>

        {/* Options */}
        <div className={styles.optionsGrid}>
          {currentQuestion.options?.map((option) => (
            <button
              key={option.value}
              onClick={() => handleAnswer(option.value)}
              className={`${styles.optionCard} ${isSelected(option.value) ? styles.selected : ''}`}
            >
              {option.icon && (
                <span className={styles.optionIcon}>{option.icon}</span>
              )}
              <span className={styles.optionLabel}>{option.label}</span>
              {isSelected(option.value) && (
                <span className={styles.checkmark}>
                  <Check size={20} />
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Navigation */}
        <div className={styles.navigation}>
          <button
            onClick={handleBack}
            className={styles.backButton}
            disabled={currentStep === 0}
          >
            <ChevronLeft size={20} />
            Back
          </button>
          
          <button
            onClick={handleNext}
            className={styles.nextButton}
            disabled={!canProceed() || isSubmitting}
          >
            {isSubmitting ? (
              'Processing...'
            ) : currentStep === QUIZ_QUESTIONS.length - 1 ? (
              <>
                Get My Recommendations
                <Sparkles size={20} />
              </>
            ) : (
              <>
                Next
                <ChevronRight size={20} />
              </>
            )}
          </button>
        </div>

        {/* Optional indicator */}
        {!currentQuestion.required && (
          <div className={styles.optionalBadge}>
            Optional - Skip if not applicable
          </div>
        )}
      </div>

      {/* Trust Indicators */}
      <div className={styles.trustSection}>
        <div className={styles.trustGrid}>
          <div className={styles.trustCard}>
            <Heart className={styles.trustIcon} />
            <div className={styles.trustText}>
              <strong>100% Free</strong>
              <span>No hidden charges</span>
            </div>
          </div>
          <div className={styles.trustCard}>
            <Clock className={styles.trustIcon} />
            <div className={styles.trustText}>
              <strong>2 Min Quiz</strong>
              <span>Quick & easy</span>
            </div>
          </div>
          <div className={styles.trustCard}>
            <MapPin className={styles.trustIcon} />
            <div className={styles.trustText}>
              <strong>500+ Hospitals</strong>
              <span>Nationwide network</span>
            </div>
          </div>
          <div className={styles.trustCard}>
            <DollarSign className={styles.trustIcon} />
            <div className={styles.trustText}>
              <strong>Save 60-80%</strong>
              <span>Compared to US/UK</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
