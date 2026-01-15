/**
 * WebRTC Types
 * Shared between mobile and web implementations
 */

export interface WebRTCConfig {
    signalingServerUrl: string;
    roomId: string;
    appointmentId: string;
    userId: string;
    userRole: 'doctor' | 'patient';
    token: string;
}

export interface CallQuality {
    connectionState: 'new' | 'connecting' | 'connected' | 'disconnected' | 'failed' | 'closed';
    iceConnectionState: 'new' | 'checking' | 'connected' | 'completed' | 'failed' | 'disconnected' | 'closed';
    quality: 'excellent' | 'good' | 'poor' | 'unknown';
    packetLoss?: number;
    jitter?: number;
    latency?: number;
}

export interface UseWebRTCReturn {
    localStream: any;
    remoteStream: any;
    screenShareStream: any;
    isConnected: boolean;
    isConnecting: boolean;
    error: string | null;
    callQuality: CallQuality;
    networkQuality: {
        packetLoss?: number;
        jitter?: number;
        latency?: number;
        bandwidth?: number;
    };
    isScreenSharing: boolean;
    isRecording: boolean;
    recordingConsent: boolean;
    joinRoom: () => Promise<void>;
    leaveRoom: () => void;
    toggleVideo: () => void;
    toggleAudio: () => void;
    toggleScreenShare: () => Promise<void>;
    startRecording: (withConsent: boolean) => Promise<void>;
    stopRecording: () => Promise<void>;
    endCall: () => void;
    videoEnabled: boolean;
    audioEnabled: boolean;
    sendChatMessage: (message: string) => void;
    chatMessages: Array<{ id: string; senderId: string; message: string; timestamp: Date }>;
    inWaitingRoom: boolean;
    admitFromWaitingRoom: () => void;
}
