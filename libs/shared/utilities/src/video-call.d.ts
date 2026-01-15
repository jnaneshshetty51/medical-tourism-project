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
export declare function generateVideoCallLink(appointmentId: string, caseId: string, config?: VideoCallConfig): {
    link: string;
    provider: VideoCallProvider;
};
/**
 * Detect video call provider from URL
 */
export declare function detectVideoCallProvider(url: string): VideoCallProvider | null;
//# sourceMappingURL=video-call.d.ts.map