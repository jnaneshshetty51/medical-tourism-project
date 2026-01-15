'use client';

import { useEffect, useRef, useState } from 'react';
import { buildApiUrl } from '@/lib/api-client';
import { getAuthToken } from '@/lib/api-client';

interface UseRealtimeAnalyticsOptions {
    enabled?: boolean;
    timeRange?: string;
    startDate?: string;
    endDate?: string;
    onUpdate?: (data: any) => void;
}

/**
 * Hook for real-time analytics updates using Server-Sent Events (SSE)
 */
export function useRealtimeAnalytics(options: UseRealtimeAnalyticsOptions = {}) {
    const { enabled = true, timeRange, startDate, endDate, onUpdate } = options;
    const [isConnected, setIsConnected] = useState(false);
    const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
    const eventSourceRef = useRef<EventSource | null>(null);

    useEffect(() => {
        if (!enabled) {
            return;
        }

        // Build SSE URL with query parameters
        const params = new URLSearchParams();
        if (timeRange) params.append('range', timeRange);
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);

        // For SSE, we need to pass token as query param since EventSource doesn't support headers
        const token = getAuthToken();
        if (token) {
            params.append('token', token);
        }
        const url = buildApiUrl(`/api/hospital/analytics/stream?${params.toString()}`);
        const eventSource = new EventSource(url);
        eventSourceRef.current = eventSource;

        eventSource.onopen = () => {
            setIsConnected(true);
        };

        eventSource.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);

                if (data.type === 'connected') {
                    setIsConnected(true);
                } else if (data.type === 'analytics' && data.data) {
                    setLastUpdate(new Date());
                    if (onUpdate) {
                        onUpdate(data.data);
                    }
                } else if (data.type === 'heartbeat') {
                    // Keep connection alive
                } else if (data.type === 'error') {
                    console.error('SSE error:', data.message);
                }
            } catch (error) {
                console.error('Error parsing SSE message:', error);
            }
        };

        eventSource.onerror = () => {
            setIsConnected(false);
            // EventSource will automatically try to reconnect
        };

        return () => {
            eventSource.close();
            eventSourceRef.current = null;
        };
    }, [enabled, timeRange, startDate, endDate, onUpdate]);

    return {
        isConnected,
        lastUpdate,
        disconnect: () => {
            if (eventSourceRef.current) {
                eventSourceRef.current.close();
                eventSourceRef.current = null;
                setIsConnected(false);
            }
        },
    };
}
