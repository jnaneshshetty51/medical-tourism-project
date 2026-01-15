/**
 * Mobile Shared Library
 * Common components, hooks, and utilities for all mobile apps
 */

// Services
export { createApiClient } from './services/api-client';
export type { ApiClientConfig } from './services/api-client';

// Hooks
export { useAuth } from './hooks/useAuth';
export type { User, AuthState } from './hooks/useAuth';
export { useWebRTC } from './hooks/useWebRTC';
export type {
  UseWebRTCReturn,
  CallQuality,
  WebRTCConfig,
} from './hooks/useWebRTC';
export { getWebRTCConfiguration, getIceServers } from './utils/webrtc-config';
export type { IceServer } from './utils/webrtc-config';
export {
  mediaDevices,
  RTCPeerConnection,
  RTCSessionDescription,
  RTCIceCandidate,
  MediaStream,
} from './utils/webrtc-safe';
export { callRecorder } from './utils/call-recorder';
export type { RecordingOptions, RecordingResult } from './utils/call-recorder';

// Components
export { Button } from './components/Button';
export { Input } from './components/Input';
export { SafeRTCView } from './components/RTCView';
