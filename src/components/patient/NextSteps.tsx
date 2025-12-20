'use client';

import { getCaseUnifiedStatus } from '@/lib/case-status';
import { getNextSteps } from '@/lib/next-steps-config';
import { CheckCircle2, Clock, Lightbulb, ArrowRight } from 'lucide-react';
import styles from './NextSteps.module.css';

interface NextStepsProps {
    caseData: any;
}

export function NextSteps({ caseData }: NextStepsProps) {
    const status = getCaseUnifiedStatus(caseData);
    const config = getNextSteps(status);

    const handleButtonClick = (href?: string, scrollTo?: string) => {
        if (scrollTo) {
            const element = document.getElementById(scrollTo);
            if (element) {
                element.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        } else if (href) {
            window.location.href = href;
        }
    };

    return (
        <div className={styles.card}>
            <div className={styles.header}>
                <h2 className={styles.title}>📋 Next Steps</h2>
            </div>

            {/* Actions Section */}
            <div className={styles.section}>
                <div className={styles.sectionHeader}>
                    <CheckCircle2 className={styles.icon} />
                    <h3 className={styles.sectionTitle}>What You Need to Do:</h3>
                </div>
                <ul className={styles.actionList}>
                    {config.actions.map((action, index) => (
                        <li key={index} className={styles.actionItem}>
                            {action}
                        </li>
                    ))}
                </ul>
            </div>

            {/* Waiting Section */}
            <div className={styles.section}>
                <div className={styles.sectionHeader}>
                    <Clock className={styles.icon} />
                    <h3 className={styles.sectionTitle}>Currently Waiting For:</h3>
                </div>
                <p className={styles.waitingText}>{config.waiting}</p>
            </div>

            {/* Action Buttons */}
            {config.buttons.length > 0 && (
                <div className={styles.actions}>
                    {config.buttons.map((button, index) => (
                        <button
                            key={index}
                            onClick={() => handleButtonClick(button.href, button.scrollTo)}
                            className={
                                button.variant === 'primary'
                                    ? styles.primaryButton
                                    : styles.secondaryButton
                            }
                        >
                            {button.label}
                            <ArrowRight className={styles.buttonIcon} />
                        </button>
                    ))}
                </div>
            )}

            {/* Helpful Tip */}
            {config.tip && (
                <div className={styles.tip}>
                    <Lightbulb className={styles.tipIcon} />
                    <span className={styles.tipText}>{config.tip}</span>
                </div>
            )}
        </div>
    );
}
