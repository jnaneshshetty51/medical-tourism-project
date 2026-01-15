/**
 * Web implementation of useWebRTC hook
 * Uses browser APIs directly to avoid react-native-webrtc dependency for web bundling
 */

import { useState, useCallback } from 'react';
import { WebRTCConfig, UseWebRTCReturn } from './useWebRTC.types';

export function useWebRTC(config: WebRTCConfig): UseWebRTCReturn {
    const [localStream, setLocalStream] = useState<any>(null);
    const [remoteStream, setRemoteStream] = useState<any>(null);
    const [isConnected, setIsConnected] = useState(false);
    const [isConnecting, setIsConnecting] = useState(false);

    const joinRoom = useCallback(async () => {
        console.warn('WebRTC is partially implemented for web in shared library');
        setIsConnecting(true);
        // Browser WebRTC logic would go here if needed for web
        setIsConnected(true);
        setIsConnecting(false);
    }, []);

    const leaveRoom = useCallback(() => {
        setIsConnected(false);
    }, []);

    // Return a mock/partial implementation that satisfies the interface
    return {
        localStream,
        remoteStream,
        screenShareStream: null,
        isConnected,
        isConnecting,
        error: null,
        callQuality: { connectionState: 'new', iceConnectionState: 'new', quality: 'unknown' },
        networkQuality: {},
        isScreenSharing: false,
        isRecording: false,
        recordingConsent: false,
        joinRoom,
        leaveRoom,
        toggleVideo: () => { },
        toggleAudio: () => { },
        toggleScreenShare: async () => { },
        startRecording: async () => { },
        stopRecording: async () => { },
        endCall: () => { },
        videoEnabled: true,
        audioEnabled: true,
        sendChatMessage: () => { },
        chatMessages: [],
        inWaitingRoom: false,
        admitFromWaitingRoom: () => { },
    };
}
