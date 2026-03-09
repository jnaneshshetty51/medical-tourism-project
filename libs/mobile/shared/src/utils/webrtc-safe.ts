/**
 * Safe WebRTC Primitives
 * Provides lazy-loaded, safe fallbacks for WebRTC native modules
 */

// @ts-ignore
import { Platform } from 'react-native';

let mediaDevices: any = {
    getUserMedia: async () => {
        throw new Error('WebRTC getUserMedia not supported in this environment');
    },
    getDisplayMedia: async () => {
        throw new Error('WebRTC getDisplayMedia not supported in this environment');
    },
    enumerateDevices: async () => [],
};

let RTCPeerConnection: any = class {
    constructor() {
        console.warn('RTCPeerConnection is a mock in this environment');
    }
};
let RTCSessionDescription: any = class { };
let RTCIceCandidate: any = class { };
let MediaStream: any = class { };

try {
    // Use require to avoid top-level import crash in Expo Go
    const WebRTC = require('react-native-webrtc');
    if (WebRTC) {
        mediaDevices = WebRTC.mediaDevices || mediaDevices;
        RTCPeerConnection = WebRTC.RTCPeerConnection || RTCPeerConnection;
        RTCSessionDescription = WebRTC.RTCSessionDescription || RTCSessionDescription;
        RTCIceCandidate = WebRTC.RTCIceCandidate || RTCIceCandidate;
        MediaStream = WebRTC.MediaStream || MediaStream;
    }
} catch (e) {
    // Fallback used
}

export {
    mediaDevices,
    RTCPeerConnection,
    RTCSessionDescription,
    RTCIceCandidate,
    MediaStream,
};
