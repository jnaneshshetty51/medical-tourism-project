'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, X, CheckCircle, AlertCircle, Clock } from 'lucide-react';
import styles from './NextActionIndicator.module.css';
import { NextAction } from '@/lib/next-action-detector';

interface NextActionIndicatorProps {
    actions: NextAction[];
    role: 'PATIENT' | 'HOSPITAL' | 'ADMIN' | 'STAFF';
}

export default function NextActionIndicator({ actions, role }: NextActionIndicatorProps) {
    const router = useRouter();
    const [dismissedActions, setDismissedActions] = useState<string[]>([]);
    const [currentActionIndex, setCurrentActionIndex] = useState(0);

    useEffect(() => {
        // Load dismissed actions from localStorage
        const stored = localStorage.getItem(`dismissedActions-${role}`);
        if (stored) {
            setDismissedActions(JSON.parse(stored));
        }
    }, [role]);

    const handleDismiss = (actionId: string) => {
        const newDismissed = [...dismissedActions, actionId];
        setDismissedActions(newDismissed);
        localStorage.setItem(`dismissedActions-${role}`, JSON.stringify(newDismissed));
        
        // Move to next action if available
        if (currentActionIndex < visibleActions.length - 1) {
            setCurrentActionIndex(currentActionIndex + 1);
        }
    };

    const handleAction = (actionUrl: string) => {
        router.push(actionUrl);
    };

    const visibleActions = actions.filter(a => !dismissedActions.includes(a.id));

    if (visibleActions.length === 0) {
        return null;
    }

    const currentAction = visibleActions[currentActionIndex];
    if (!currentAction) return null;

    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case 'high':
                return '#ef4444'; // Red
            case 'medium':
                return '#f59e0b'; // Yellow
            case 'low':
                return '#3b82f6'; // Blue
            default:
                return '#6b7280';
        }
    };

    const getPriorityIcon = (priority: string) => {
        switch (priority) {
            case 'high':
                return <AlertCircle size={20} />;
            case 'medium':
                return <Clock size={20} />;
            case 'low':
                return <CheckCircle size={20} />;
            default:
                return null;
        }
    };

    return (
        <div 
            className={styles.container}
            style={{ 
                borderLeftColor: getPriorityColor(currentAction.priority),
                borderLeftWidth: '4px',
            }}
        >
            <div className={styles.content}>
                <div className={styles.iconSection}>
                    <span className={styles.actionIcon}>{currentAction.icon}</span>
                </div>
                <div className={styles.textSection}>
                    <div className={styles.header}>
                        <div className={styles.priorityBadge} style={{ color: getPriorityColor(currentAction.priority) }}>
                            {getPriorityIcon(currentAction.priority)}
                            <span>{currentAction.priority.toUpperCase()} PRIORITY</span>
                        </div>
                        {visibleActions.length > 1 && (
                            <div className={styles.actionCounter}>
                                {currentActionIndex + 1} of {visibleActions.length}
                            </div>
                        )}
                    </div>
                    <h3 className={styles.title}>{currentAction.title}</h3>
                    <p className={styles.description}>{currentAction.description}</p>
                    {currentAction.urgency && (
                        <div className={styles.urgency}>
                            ⚠️ {currentAction.urgency}
                        </div>
                    )}
                </div>
                <div className={styles.actionSection}>
                    <button
                        onClick={() => handleAction(currentAction.actionUrl)}
                        className={styles.actionButton}
                        style={{ 
                            background: `linear-gradient(135deg, ${getPriorityColor(currentAction.priority)}, ${getPriorityColor(currentAction.priority)}dd)`,
                        }}
                    >
                        {currentAction.actionLabel}
                        <ArrowRight size={16} />
                    </button>
                    <button
                        onClick={() => handleDismiss(currentAction.id)}
                        className={styles.dismissButton}
                        title="Dismiss"
                    >
                        <X size={16} />
                    </button>
                </div>
            </div>

            {visibleActions.length > 1 && (
                <div className={styles.navigation}>
                    <button
                        onClick={() => setCurrentActionIndex(Math.max(0, currentActionIndex - 1))}
                        disabled={currentActionIndex === 0}
                        className={styles.navButton}
                    >
                        ← Previous
                    </button>
                    <div className={styles.dots}>
                        {visibleActions.map((_, idx) => (
                            <button
                                key={idx}
                                onClick={() => setCurrentActionIndex(idx)}
                                className={`${styles.dot} ${idx === currentActionIndex ? styles.activeDot : ''}`}
                            />
                        ))}
                    </div>
                    <button
                        onClick={() => setCurrentActionIndex(Math.min(visibleActions.length - 1, currentActionIndex + 1))}
                        disabled={currentActionIndex === visibleActions.length - 1}
                        className={styles.navButton}
                    >
                        Next →
                    </button>
                </div>
            )}
        </div>
    );
}

