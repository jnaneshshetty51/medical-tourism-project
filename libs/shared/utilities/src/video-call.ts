/**
 * Video Call Utilities
 * Generate video call links for appointments
 */

export type VideoCallProvider = 'JITSI' | 'ZOOM' | 'GOOGLE_MEET' | 'CUSTOM';

export interface VideoCallConfig {
    provider?: VideoCallProvider;
    customUrl?: string;
}

/**
 * Generate a video call link for an appointment
 * Defaults to Jitsi Meet for simplicity
 */
export function generateVideoCallLink(
    appointmentId: string,
    caseId: string,
    config?: VideoCallConfig
): { link: string; provider: VideoCallProvider } {
    const provider = config?.provider || 'JITSI';

    switch (provider) {
        case 'JITSI':
            // Generate Jitsi Meet room URL
            const roomName = `astraveda-${caseId}-${appointmentId}`.toLowerCase().replace(/[^a-z0-9]/g, '-');
            return {
                link: `https://meet.jit.si/${roomName}`,
                provider: 'JITSI',
            };

        case 'ZOOM':
            // For Zoom, you would need to use their API to create a meeting
            // For now, return a placeholder that would need to be replaced with actual Zoom integration
            return {
                link: config?.customUrl || `https://zoom.us/j/${appointmentId}`,
                provider: 'ZOOM',
            };

        case 'GOOGLE_MEET':
            // For Google Meet, you would need to use their API
            // For now, return a placeholder
            return {
                link: config?.customUrl || `https://meet.google.com/${appointmentId}`,
                provider: 'GOOGLE_MEET',
            };

        case 'CUSTOM':
            if (!config?.customUrl) {
                throw new Error('Custom URL is required for CUSTOM provider');
            }
            return {
                link: config.customUrl,
                provider: 'CUSTOM',
            };

        default:
            // Default to Jitsi
            const defaultRoomName = `astraveda-${caseId}-${appointmentId}`.toLowerCase().replace(/[^a-z0-9]/g, '-');
            return {
                link: `https://meet.jit.si/${defaultRoomName}`,
                provider: 'JITSI',
            };
    }
}

/**
 * Detect video call provider from URL
 */
export function detectVideoCallProvider(url: string): VideoCallProvider | null {
    if (url.includes('meet.jit.si')) {
        return 'JITSI';
    }
    if (url.includes('zoom.us')) {
        return 'ZOOM';
    }
    if (url.includes('meet.google.com')) {
        return 'GOOGLE_MEET';
    }
    return null;
}
