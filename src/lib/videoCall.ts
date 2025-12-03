/**
 * Generate video call links for different providers
 */

export type VideoCallProvider = 'ZOOM' | 'GOOGLE_MEET' | 'JITSI';

interface GenerateVideoCallLinkOptions {
    provider: VideoCallProvider;
    title: string;
    date: Date;
    duration: number; // in minutes
    caseId?: string;
    appointmentId?: string;
}

export function generateVideoCallLink(options: GenerateVideoCallLinkOptions): string {
    const { provider, title, date, caseId, appointmentId } = options;

    switch (provider) {
        case 'JITSI':
            // Jitsi Meet - simple room name based approach
            const roomName = `AstraVeda Global Care-${caseId || 'appointment'}-${appointmentId || Date.now()}`;
            return `https://meet.jit.si/${roomName}`;

        case 'GOOGLE_MEET':
            // Google Meet - requires API integration, but we can generate a meet link
            // In production, this would use Google Calendar API to create a meeting
            // For now, return a placeholder that would be replaced by actual API call
            return `https://meet.google.com/new?hs=${Date.now()}`;

        case 'ZOOM':
            // Zoom - requires API integration
            // In production, this would use Zoom API to create a meeting
            // For now, return a placeholder
            return `https://zoom.us/j/${generateZoomMeetingId()}`;

        default:
            // Default to Jitsi
            const defaultRoomName = `AstraVeda Global Care-${caseId || 'appointment'}-${appointmentId || Date.now()}`;
            return `https://meet.jit.si/${defaultRoomName}`;
    }
}

function generateZoomMeetingId(): string {
    // Generate a random 9-11 digit number (Zoom meeting ID format)
    return Math.floor(100000000 + Math.random() * 900000000).toString();
}

/**
 * Get video call provider from meeting link
 */
export function getProviderFromLink(link: string): VideoCallProvider | null {
    if (link.includes('meet.jit.si')) return 'JITSI';
    if (link.includes('meet.google.com')) return 'GOOGLE_MEET';
    if (link.includes('zoom.us')) return 'ZOOM';
    return null;
}

