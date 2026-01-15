/**
 * Web Mock for react-native-webrtc
 * Provides empty/browser implementations for web bundling
 */

export const mediaDevices = typeof window !== 'undefined' ? window.navigator.mediaDevices : {} as any;
export class RTCPeerConnection { }
export class RTCSessionDescription { }
export class RTCIceCandidate { }
export class MediaStream { }
export class MediaStreamTrack { }

export default {
    mediaDevices,
    RTCPeerConnection,
    RTCSessionDescription,
    RTCIceCandidate,
    MediaStream,
    MediaStreamTrack,
};
