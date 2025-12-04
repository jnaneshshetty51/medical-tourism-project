'use client';

import { useState, useEffect } from 'react';
import { MessageCircle, Users } from 'lucide-react';
import styles from './LiveChatIndicator.module.css';

interface LiveChatIndicatorProps {
    availableAgents?: number;
    averageResponseTime?: string;
    onClick?: () => void;
    position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
    className?: string;
}

export default function LiveChatIndicator({
    availableAgents = 3,
    averageResponseTime = '< 2 min',
    onClick,
    position = 'bottom-right',
    className = ''
}: LiveChatIndicatorProps) {
    const [isOnline, setIsOnline] = useState(true);
    const [isExpanded, setIsExpanded] = useState(false);

    useEffect(() => {
        // Check business hours (example: 9 AM - 6 PM IST)
        const checkBusinessHours = () => {
            const now = new Date();
            const hour = now.getHours();
            // Simplified: consider online between 9 AM and 6 PM
            setIsOnline(hour >= 9 && hour < 18);
        };

        checkBusinessHours();
        const interval = setInterval(checkBusinessHours, 60000); // Check every minute

        return () => clearInterval(interval);
    }, []);

    const handleClick = () => {
        if (onClick) {
            onClick();
        } else {
            // Default behavior: open live chat widget
            setIsExpanded(!isExpanded);
        }
    };

    return (
        <div className={`${styles.indicator} ${styles[position]} ${className}`}>
            {isExpanded && (
                <div className={styles.tooltip}>
                    <div className={styles.tooltipHeader}>
                        <MessageCircle className={styles.tooltipIcon} />
                        <h4 className={styles.tooltipTitle}>Live Chat Support</h4>
                    </div>
                    <div className={styles.tooltipContent}>
                        {isOnline ? (
                            <>
                                <div className={styles.statusOnline}>
                                    <div className={styles.onlineDot}></div>
                                    <span className={styles.statusText}>
                                        {availableAgents} agent{availableAgents !== 1 ? 's' : ''} available
                                    </span>
                                </div>
                                <div className={styles.responseTime}>
                                    <span className={styles.responseLabel}>Avg. response:</span>
                                    <span className={styles.responseValue}>{averageResponseTime}</span>
                                </div>
                            </>
                        ) : (
                            <div className={styles.statusOffline}>
                                <span className={styles.offlineText}>Currently offline</span>
                                <span className={styles.offlineHours}>We'll be back 9 AM - 6 PM IST</span>
                            </div>
                        )}
                    </div>
                    <button
                        className={styles.chatButton}
                        onClick={handleClick}
                    >
                        {isOnline ? 'Start Chat' : 'Leave Message'}
                    </button>
                </div>
            )}

            <button
                className={`${styles.bubble} ${isOnline ? styles.online : styles.offline}`}
                onClick={() => setIsExpanded(!isExpanded)}
                onMouseEnter={() => setIsExpanded(true)}
                onMouseLeave={() => setTimeout(() => setIsExpanded(false), 300)}
                aria-label="Live chat"
            >
                <MessageCircle className={styles.bubbleIcon} />
                <span className={styles.statusDot}></span>
                {isOnline && (
                    <span className={styles.badge}>{availableAgents}</span>
                )}
            </button>
        </div>
    );
}

