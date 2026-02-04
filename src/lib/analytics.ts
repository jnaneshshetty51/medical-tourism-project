import { sendGAEvent } from '@next/third-parties/google';

type EventName = 'contact_form_submit' | 'calculator_usage' | 'lead_form_submit' | 'search_query';

interface EventParams {
    category?: string;
    label?: string;
    value?: number;
    [key: string]: any;
}

export const trackEvent = (eventName: EventName, params?: EventParams) => {
    try {
        sendGAEvent('event', eventName, params);
        // Add console log in dev mode for easy verification
        if (process.env.NODE_ENV === 'development') {
            console.log(`[Analytics] Event: ${eventName}`, params);
        }
    } catch (error) {
        console.error('[Analytics] Error sending event:', error);
    }
};
