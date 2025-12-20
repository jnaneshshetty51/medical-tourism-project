'use client';

import { useEffect } from 'react';
import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useInactivityTimeout, SESSION_CONFIG } from '@/lib/session-security';

/**
 * Component to handle session timeout and inactivity
 * Should be added to the root layout or dashboard layouts
 */
export default function SessionTimeoutHandler() {
    const { data: session, status } = useSession();
    const router = useRouter();

    useEffect(() => {
        // Only set up inactivity timeout if user is authenticated
        if (status !== 'authenticated' || !session) {
            return;
        }

        let cleanup: (() => void) | undefined;

        const handleTimeout = async () => {
            // Show warning before logging out
            const confirmed = window.confirm(
                'Your session has expired due to inactivity. You will be logged out.'
            );

            if (confirmed || !confirmed) {
                // Log out user
                await signOut({
                    redirect: false,
                    callbackUrl: '/login?timeout=inactivity',
                });
                router.push('/login?timeout=inactivity');
            }
        };

        const handleWarning = () => {
            // Show warning 5 minutes before timeout
            const confirmed = window.confirm(
                'You have been inactive for 25 minutes. Your session will expire in 5 minutes. Click OK to stay logged in.'
            );

            if (confirmed) {
                // Reset session by updating it
                // This will trigger a session update and reset the timer
                window.location.reload();
            }
        };

        // Set up inactivity timeout
        cleanup = useInactivityTimeout(
            handleTimeout,
            handleWarning,
            SESSION_CONFIG.INACTIVITY_TIMEOUT,
            SESSION_CONFIG.WARNING_TIME
        );

        return cleanup;
    }, [session, status, router]);

    return null; // This component doesn't render anything
}

