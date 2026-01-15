/**
 * Session security utilities
 * Handles inactivity timeout and session validation
 */

export const SESSION_CONFIG = {
    // Inactivity timeout in milliseconds (30 minutes)
    INACTIVITY_TIMEOUT: 30 * 60 * 1000,
    // Warning time before timeout (5 minutes before)
    WARNING_TIME: 5 * 60 * 1000,
    // Session max age (30 days)
    MAX_AGE: 30 * 24 * 60 * 60 * 1000,
};

/**
 * Client-side inactivity detection
 * React hook to track user activity and trigger timeout
 */
import { useEffect, useRef } from 'react';

export function useInactivityTimeout(
    onTimeout: () => void,
    onWarning?: () => void,
    enabled: boolean = true,
    timeoutMs: number = SESSION_CONFIG.INACTIVITY_TIMEOUT,
    warningMs: number = SESSION_CONFIG.WARNING_TIME
) {
    const inactivityTimerRef = useRef<NodeJS.Timeout | null>(null);
    const warningTimerRef = useRef<NodeJS.Timeout | null>(null);
    const lastActivityRef = useRef<number>(Date.now());

    useEffect(() => {
        if (!enabled || typeof window === 'undefined') return;

        const resetTimers = () => {
            lastActivityRef.current = Date.now();

            // Clear existing timers
            if (inactivityTimerRef.current) {
                clearTimeout(inactivityTimerRef.current);
            }
            if (warningTimerRef.current) {
                clearTimeout(warningTimerRef.current);
            }

            // Set warning timer
            warningTimerRef.current = setTimeout(() => {
                onWarning?.();
            }, timeoutMs - warningMs);

            // Set inactivity timer
            inactivityTimerRef.current = setTimeout(() => {
                onTimeout();
            }, timeoutMs);
        };

        // Track user activity
        const activityEvents = [
            'mousedown',
            'mousemove',
            'keypress',
            'scroll',
            'touchstart',
            'click',
        ];

        activityEvents.forEach((event) => {
            window.addEventListener(event, resetTimers, { passive: true });
        });

        // Initialize timers
        resetTimers();

        // Cleanup function
        return () => {
            if (inactivityTimerRef.current) {
                clearTimeout(inactivityTimerRef.current);
            }
            if (warningTimerRef.current) {
                clearTimeout(warningTimerRef.current);
            }
            activityEvents.forEach((event) => {
                window.removeEventListener(event, resetTimers);
            });
        };
    }, [enabled, onTimeout, onWarning, timeoutMs, warningMs]);
}

/**
 * Check if session is still valid based on password change timestamp
 */
export function isSessionValid(
    tokenPasswordChangedAt: number | null | undefined,
    userPasswordChangedAt: Date | null | undefined
): boolean {
    if (!tokenPasswordChangedAt && !userPasswordChangedAt) {
        return true; // No password change tracking, assume valid
    }

    if (!userPasswordChangedAt) {
        return true; // User hasn't changed password, token is valid
    }

    if (!tokenPasswordChangedAt) {
        return false; // Token doesn't have timestamp but user changed password
    }

    const userTimestamp = userPasswordChangedAt.getTime();
    return tokenPasswordChangedAt >= userTimestamp;
}

/**
 * Get time until session expires
 */
export function getTimeUntilExpiry(issuedAt: number, maxAge: number): number {
    const now = Date.now();
    const expiryTime = issuedAt + maxAge;
    return Math.max(0, expiryTime - now);
}

/**
 * Format time remaining in human-readable format
 */
export function formatTimeRemaining(ms: number): string {
    if (ms <= 0) return 'Expired';

    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days} day${days > 1 ? 's' : ''}`;
    if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''}`;
    if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''}`;
    return `${seconds} second${seconds > 1 ? 's' : ''}`;
}

