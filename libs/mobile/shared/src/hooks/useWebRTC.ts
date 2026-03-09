/**
 * WebRTC Hook for React Native
 * Handles peer-to-peer video/audio connections
 */

import * as React from 'react';
declare const __DEV__: boolean;
import { io, Socket } from 'socket.io-client';
// Use any for complex native types to avoid lint issues with wrappers
declare const navigator: any;
type RTCPeerConnectionType = any;
type RTCSessionDescriptionInit = any;
type RTCIceCandidateInit = any;
type MediaStreamType = any;

import {
  mediaDevices,
  RTCPeerConnection,
  RTCSessionDescription,
  RTCIceCandidate,
  MediaStream,
} from '../utils/webrtc-safe';
import { getWebRTCConfiguration } from '../utils/webrtc-config';
// @ts-ignore
import { Platform, Alert } from 'react-native';
const NativeCallRecorder = require('../utils/call-recorder');
const { callRecorder } = NativeCallRecorder;
type RecordingOptions = any;

// Import screen capture module (optional - only if available)
let ScreenCapture: any = null;
try {
  // Use a safer require that won't throw invariant violations during initialization
  const module = require('@medical-tourism-project/react-native-screen-capture');
  ScreenCapture = module.default || module;
} catch (e) {
  // Only log if it's not a 'module not found' error, or if we are in dev
  const isDev = typeof __DEV__ !== 'undefined' ? __DEV__ : process.env.NODE_ENV === 'development';
  if (isDev) {
    console.log('Screen capture module not available (expected if not in development build)');
  }
}

import { WebRTCConfig, UseWebRTCReturn, CallQuality } from './useWebRTC.types';

export type { UseWebRTCReturn, CallQuality, WebRTCConfig };

export function useWebRTC(config: WebRTCConfig): UseWebRTCReturn {
  const [localStream, setLocalStream] = React.useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = React.useState<MediaStream | null>(null);
  const [isConnected, setIsConnected] = React.useState(false);
  const [isConnecting, setIsConnecting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [videoEnabled, setVideoEnabled] = React.useState(true);
  const [audioEnabled, setAudioEnabled] = React.useState(true);
  const [callQuality, setCallQuality] = React.useState<CallQuality>({
    connectionState: 'new',
    iceConnectionState: 'new',
    quality: 'unknown',
  });
  const [networkQuality, setNetworkQuality] = React.useState<{
    packetLoss?: number;
    jitter?: number;
    latency?: number;
    bandwidth?: number;
  }>({});
  const [isScreenSharing, setIsScreenSharing] = React.useState(false);
  const [isRecording, setIsRecording] = React.useState(false);
  const [recordingConsent, setRecordingConsent] = React.useState(false);
  const [chatMessages, setChatMessages] = React.useState<
    Array<{ id: string; senderId: string; message: string; timestamp: Date }>
  >([]);
  const [inWaitingRoom, setInWaitingRoom] = React.useState(config.userRole === 'patient');

  const socketRef = React.useRef<Socket | null>(null);
  const peerConnectionRef = React.useRef<RTCPeerConnection | null>(null);
  const localStreamRef = React.useRef<MediaStream | null>(null);
  const screenShareStreamRef = React.useRef<MediaStream | null>(null);
  const reconnectAttemptsRef = React.useRef(0);
  const maxReconnectAttempts = 5;
  const reconnectTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const qualityCheckIntervalRef = React.useRef<ReturnType<typeof setInterval> | null>(null);
  const networkStatsIntervalRef = React.useRef<ReturnType<typeof setInterval> | null>(null);
  const recordingResultRef = React.useRef<{ audioPath?: string; videoPath?: string; duration: number } | null>(null);

  // Initialize media stream
  const initializeMedia = React.useCallback(async () => {
    try {
      // Request permissions and get user media
      const stream = await mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user',
        },
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      localStreamRef.current = stream;
      setLocalStream(stream);
    } catch (err: any) {
      console.error('Error accessing media devices:', err);
      setError(err.message || 'Failed to access camera/microphone. Please grant permissions.');
    }
  }, []);

  // Initialize Socket.io connection
  React.useEffect(() => {
    if (!socketRef.current) {
      socketRef.current = io(config.signalingServerUrl, {
        auth: {
          token: config.token,
          userId: config.userId,
          role: config.userRole,
        },
        transports: ['websocket'],
      });

      socketRef.current.on('connect', () => {
        console.log('Connected to signaling server');
        setIsConnecting(false);
      });

      socketRef.current.on('disconnect', () => {
        console.log('Disconnected from signaling server');
        setIsConnected(false);
        handleReconnect();
      });

      socketRef.current.on('connect_error', (error) => {
        console.error('🔌 Socket.io connection error:', error.message);
        if (error.message === 'timeout') {
          console.error('HINT: Check if the realtime server is running and accessible at:', config.signalingServerUrl);
        }
        handleReconnect();
      });

      socketRef.current.on('joined-room', (data: { inWaitingRoom?: boolean }) => {
        console.log('Joined room:', config.roomId);
        if (data.inWaitingRoom !== undefined) {
          setInWaitingRoom(data.inWaitingRoom);
        }
        if (!data.inWaitingRoom) {
          setIsConnected(true);
        }
      });

      socketRef.current.on('admitted-from-waiting-room', () => {
        console.log('Admitted from waiting room');
        setInWaitingRoom(false);
        setIsConnected(true);
      });

      socketRef.current.on('chat-message', (data: {
        id: string;
        senderId: string;
        message: string;
        timestamp: string;
      }) => {
        setChatMessages((prev) => [
          ...prev,
          {
            id: data.id,
            senderId: data.senderId,
            message: data.message,
            timestamp: new Date(data.timestamp),
          },
        ]);
      });

      socketRef.current.on('screen-share-started', () => {
        console.log('Remote participant started screen sharing');
      });

      socketRef.current.on('screen-share-stopped', () => {
        console.log('Remote participant stopped screen sharing');
      });

      socketRef.current.on('error', (data: { message: string }) => {
        setError(data.message);
        setIsConnecting(false);
      });

      socketRef.current.on('participant-joined', () => {
        console.log('Other participant joined');
        createOffer();
      });

      socketRef.current.on('offer', async (data: { offer: RTCSessionDescriptionInit }) => {
        await handleOffer(data.offer);
      });

      socketRef.current.on('answer', async (data: { answer: RTCSessionDescriptionInit }) => {
        await handleAnswer(data.answer);
      });

      socketRef.current.on('ice-candidate', async (data: { candidate: RTCIceCandidateInit }) => {
        await handleIceCandidate(data.candidate);
      });

      socketRef.current.on('media-toggle', (data: { type: 'video' | 'audio'; enabled: boolean }) => {
        console.log('Media toggle:', data);
        // Handle remote media toggle
      });

      socketRef.current.on('call-ended', () => {
        console.log('Call ended by other participant');
        leaveRoom();
      });

      socketRef.current.on('participant-left', () => {
        console.log('Other participant left');
        setIsConnected(false);
      });
    }

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, [config]);

  // Monitor network quality
  const monitorNetworkQuality = React.useCallback(async () => {
    if (!peerConnectionRef.current) return;

    try {
      const stats = await peerConnectionRef.current.getStats();
      let packetLoss = 0;
      let jitter = 0;
      let latency = 0;
      let bandwidth = 0;

      stats.forEach((report) => {
        if (report.type === 'inbound-rtp' || report.type === 'outbound-rtp') {
          const rtpReport = report as any;
          if (rtpReport.packetsLost !== undefined && rtpReport.packetsReceived !== undefined) {
            const total = rtpReport.packetsLost + rtpReport.packetsReceived;
            if (total > 0) {
              packetLoss = (rtpReport.packetsLost / total) * 100;
            }
          }
          if (rtpReport.jitter !== undefined) {
            jitter = rtpReport.jitter * 1000; // Convert to ms
          }
        }
        if (report.type === 'candidate-pair' && report.state === 'succeeded') {
          const candidatePair = report as any;
          if (candidatePair.currentRoundTripTime !== undefined) {
            latency = candidatePair.currentRoundTripTime * 1000; // Convert to ms
          }
          if (candidatePair.availableOutgoingBitrate !== undefined) {
            bandwidth = candidatePair.availableOutgoingBitrate / 1000; // Convert to kbps
          }
        }
      });

      setNetworkQuality({
        packetLoss: packetLoss > 0 ? packetLoss : undefined,
        jitter: jitter > 0 ? jitter : undefined,
        latency: latency > 0 ? latency : undefined,
        bandwidth: bandwidth > 0 ? bandwidth : undefined,
      });
    } catch (error) {
      console.error('Error getting network stats:', error);
    }
  }, []);

  // Monitor call quality
  const monitorCallQuality = React.useCallback(() => {
    if (!peerConnectionRef.current) return;

    const updateQuality = () => {
      const pc = peerConnectionRef.current;
      if (!pc) return;

      const connectionState = pc.connectionState as CallQuality['connectionState'];
      const iceConnectionState = pc.iceConnectionState as CallQuality['iceConnectionState'];

      // Determine quality based on connection states
      let quality: CallQuality['quality'] = 'unknown';
      if (connectionState === 'connected' && iceConnectionState === 'connected') {
        quality = 'excellent';
      } else if (connectionState === 'connecting' || iceConnectionState === 'checking') {
        quality = 'good';
      } else if (connectionState === 'failed' || iceConnectionState === 'failed') {
        quality = 'poor';
      }

      setCallQuality({
        connectionState,
        iceConnectionState,
        quality,
      });

      // Also update network quality
      monitorNetworkQuality();
    };

    updateQuality();
    qualityCheckIntervalRef.current = setInterval(updateQuality, 2000);
    networkStatsIntervalRef.current = setInterval(monitorNetworkQuality, 5000);
  }, [monitorNetworkQuality]);

  // Handle reconnection
  const handleReconnect = React.useCallback(() => {
    if (reconnectAttemptsRef.current >= maxReconnectAttempts) {
      setError('Failed to reconnect. Please try again.');
      return;
    }

    reconnectAttemptsRef.current += 1;
    const delay = Math.min(1000 * Math.pow(2, reconnectAttemptsRef.current), 30000);

    reconnectTimeoutRef.current = setTimeout(() => {
      if (socketRef.current && !socketRef.current.connected) {
        console.log(`Reconnection attempt ${reconnectAttemptsRef.current}/${maxReconnectAttempts}`);
        socketRef.current.connect();
      }
    }, delay);
  }, []);

  // Create RTCPeerConnection
  const createPeerConnection = React.useCallback(() => {
    const configuration = getWebRTCConfiguration();
    peerConnectionRef.current = new RTCPeerConnection(configuration);

    // Set up connection state monitoring
    if (peerConnectionRef.current) {
      peerConnectionRef.current.onconnectionstatechange = () => {
        const state = peerConnectionRef.current?.connectionState;
        console.log('Connection state:', state);

        if (state === 'connected') {
          setIsConnected(true);
          reconnectAttemptsRef.current = 0; // Reset on successful connection
          monitorCallQuality();
        } else if (state === 'disconnected' || state === 'failed') {
          setIsConnected(false);
          if (state === 'failed') {
            handleReconnect();
          }
        }

        // Update quality
        if (peerConnectionRef.current) {
          const connectionState = peerConnectionRef.current.connectionState as CallQuality['connectionState'];
          const iceConnectionState = peerConnectionRef.current.iceConnectionState as CallQuality['iceConnectionState'];
          setCallQuality((prev) => ({
            ...prev,
            connectionState,
            iceConnectionState,
          }));
        }
      };
    }

    if (peerConnectionRef.current) {
      peerConnectionRef.current.oniceconnectionstatechange = () => {
        const state = peerConnectionRef.current?.iceConnectionState;
        console.log('ICE connection state:', state);

        if (peerConnectionRef.current) {
          const connectionState = peerConnectionRef.current.connectionState as CallQuality['connectionState'];
          const iceConnectionState = peerConnectionRef.current.iceConnectionState as CallQuality['iceConnectionState'];
          setCallQuality((prev) => ({
            ...prev,
            connectionState,
            iceConnectionState,
          }));
        }
      };
    }
  }, [monitorCallQuality, handleReconnect]);

  // Create offer
  const createOffer = React.useCallback(async () => {
    if (!peerConnectionRef.current || !localStreamRef.current) return;

    try {
      // Add local stream tracks
      localStreamRef.current.getTracks().forEach((track) => {
        peerConnectionRef.current?.addTrack(track, localStreamRef.current!);
      });

      const offer = await peerConnectionRef.current.createOffer();
      await peerConnectionRef.current.setLocalDescription(offer);

      socketRef.current?.emit('offer', {
        roomId: config.roomId,
        offer: offer,
      });
    } catch (err) {
      console.error('Error creating offer:', err);
      setError('Failed to create offer');
    }
  }, [config.roomId]);

  // Handle offer
  const handleOffer = React.useCallback(async (offer: RTCSessionDescriptionInit) => {
    if (!peerConnectionRef.current) {
      createPeerConnection();
    }

    try {
      await peerConnectionRef.current!.setRemoteDescription(
        new RTCSessionDescription(offer)
      );

      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => {
          peerConnectionRef.current?.addTrack(track, localStreamRef.current!);
        });
      }

      const answer = await peerConnectionRef.current!.createAnswer();
      await peerConnectionRef.current!.setLocalDescription(answer);

      socketRef.current?.emit('answer', {
        roomId: config.roomId,
        answer: answer,
      });
    } catch (err) {
      console.error('Error handling offer:', err);
      setError('Failed to handle offer');
    }
  }, [config.roomId, createPeerConnection]);

  // Handle answer
  const handleAnswer = React.useCallback(async (answer: RTCSessionDescriptionInit) => {
    if (!peerConnectionRef.current) return;

    try {
      await peerConnectionRef.current.setRemoteDescription(
        new RTCSessionDescription(answer)
      );
    } catch (err) {
      console.error('Error handling answer:', err);
      setError('Failed to handle answer');
    }
  }, []);

  // Handle ICE candidate
  const handleIceCandidate = React.useCallback(async (candidate: RTCIceCandidateInit) => {
    if (!peerConnectionRef.current) return;

    try {
      await peerConnectionRef.current.addIceCandidate(
        new RTCIceCandidate(candidate)
      );
    } catch (err) {
      console.error('Error adding ICE candidate:', err);
    }
  }, []);

  // Join room
  const joinRoom = React.useCallback(async () => {
    setIsConnecting(true);
    setError(null);

    try {
      await initializeMedia();
      createPeerConnection();

      // Set up peer connection event handlers
      if (peerConnectionRef.current) {
        peerConnectionRef.current.ontrack = (event) => {
          const [stream] = event.streams;
          setRemoteStream(stream);
        };

        peerConnectionRef.current.onicecandidate = (event) => {
          if (event.candidate) {
            socketRef.current?.emit('ice-candidate', {
              roomId: config.roomId,
              candidate: event.candidate,
            });
          }
        };
      }

      socketRef.current?.emit('join-room', {
        roomId: config.roomId,
        appointmentId: config.appointmentId,
      });
    } catch (err: any) {
      console.error('Error joining room:', err);
      setError(err.message || 'Failed to join room');
      setIsConnecting(false);
    }
  }, [config, initializeMedia, createPeerConnection]);

  // Leave room
  const leaveRoom = React.useCallback(() => {
    // Stop local stream
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => track.stop());
      localStreamRef.current = null;
      setLocalStream(null);
    }

    // Close peer connection
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
    }

    // Leave socket room
    socketRef.current?.emit('end-call', {
      roomId: config.roomId,
      appointmentId: config.appointmentId,
    });

    setIsConnected(false);
    setRemoteStream(null);
  }, [config]);

  // Toggle video
  const toggleVideo = React.useCallback(() => {
    if (localStreamRef.current) {
      const videoTrack = localStreamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setVideoEnabled(videoTrack.enabled);

        socketRef.current?.emit('media-toggle', {
          roomId: config.roomId,
          type: 'video',
          enabled: videoTrack.enabled,
        });
      }
    }
  }, [config.roomId]);

  // Toggle audio
  const toggleAudio = React.useCallback(() => {
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setAudioEnabled(audioTrack.enabled);

        socketRef.current?.emit('media-toggle', {
          roomId: config.roomId,
          type: 'audio',
          enabled: audioTrack.enabled,
        });
      }
    }
  }, [config.roomId]);

  // Toggle screen share
  const toggleScreenShare = React.useCallback(async () => {
    try {
      if (isScreenSharing) {
        // Stop screen sharing
        if (screenShareStreamRef.current) {
          screenShareStreamRef.current.getTracks().forEach((track) => track.stop());
          screenShareStreamRef.current = null;
        }

        // Stop native capture
        if (ScreenCapture) {
          try {
            await ScreenCapture.stopCapture();
          } catch (e) {
            console.warn('Error stopping native capture:', e);
          }
        }

        // Restore camera video track
        if (localStreamRef.current && peerConnectionRef.current) {
          const videoTrack = localStreamRef.current.getVideoTracks()[0];
          if (videoTrack) {
            const sender = peerConnectionRef.current
              .getSenders()
              .find((s) => s.track?.kind === 'video');
            sender?.replaceTrack(videoTrack);
          }
        }

        setIsScreenSharing(false);
        socketRef.current?.emit('screen-share-stopped', { roomId: config.roomId });
      } else {
        // Start screen sharing
        if (Platform.OS === 'web') {
          // Web: Use getDisplayMedia
          try {
            const screenStream = await (navigator.mediaDevices as any).getDisplayMedia({
              video: true,
              audio: false,
            });

            screenShareStreamRef.current = screenStream as MediaStream;
            const videoTrack = screenStream.getVideoTracks()[0];

            if (peerConnectionRef.current && videoTrack) {
              const sender = peerConnectionRef.current
                .getSenders()
                .find((s) => s.track?.kind === 'video');
              if (sender) {
                await sender.replaceTrack(videoTrack);
              } else {
                peerConnectionRef.current.addTrack(videoTrack, screenStream);
              }
            }

            setIsScreenSharing(true);
            socketRef.current?.emit('screen-share-started', { roomId: config.roomId });

            // Handle user stopping share from browser UI
            videoTrack.onended = () => {
              toggleScreenShare();
            };
          } catch (err: any) {
            console.error('Error starting screen share:', err);
            setError(err.message || 'Failed to start screen sharing');
          }
        } else if (ScreenCapture) {
          // Mobile: Use native module
          try {
            const available = await ScreenCapture.isAvailable();
            if (!available) {
              setError('Screen capture is not available on this device');
              return;
            }

            const result = await ScreenCapture.startCapture();
            const { streamId } = result;

            // Note: The native module provides a streamId, but we need to get the actual MediaStream
            // This requires additional native bridge code to convert the native stream to WebRTC MediaStream
            // For now, we'll set the state and the native module will handle the stream

            // Listen for native stream events
            const unsubscribe = ScreenCapture.addListener('stream-ready', (data: { stream: any }) => {
              // In production, the native module would provide the MediaStream
              // For now, we'll need to implement a bridge that converts native stream to WebRTC stream
              console.log('Native stream ready:', streamId);
            });

            setIsScreenSharing(true);
            socketRef.current?.emit('screen-share-started', { roomId: config.roomId });

            // Store unsubscribe function for cleanup
            (screenShareStreamRef.current as any) = { unsubscribe };
          } catch (err: any) {
            console.error('Error starting native screen capture:', err);
            setError(err.message || 'Failed to start screen capture');
          }
        } else {
          setError(
            'Screen sharing is not available. Please install @medical-tourism-project/react-native-screen-capture'
          );
        }
      }
    } catch (err: any) {
      console.error('Error toggling screen share:', err);
      setError(err.message || 'Failed to toggle screen sharing');
    }
  }, [isScreenSharing, config.roomId]);

  // Start recording
  const startRecording = React.useCallback(
    async (withConsent: boolean, options?: RecordingOptions) => {
      if (!withConsent) {
        setError('Recording consent is required');
        return;
      }

      try {
        if (!localStreamRef.current) {
          setError('No local stream available for recording');
          return;
        }

        // Check if recording is available
        if (typeof (callRecorder.constructor as any).isAvailable !== 'function' || !(callRecorder.constructor as any).isAvailable()) {
          setError('Recording is not available on this platform');
          return;
        }

        setRecordingConsent(true);

        // Start recording using native modules
        await callRecorder.startRecording(options || {}, localStreamRef.current);

        setIsRecording(true);

        socketRef.current?.emit('recording-started', {
          roomId: config.roomId,
          appointmentId: config.appointmentId,
        });
      } catch (err: any) {
        console.error('Error starting recording:', err);
        setError(err.message || 'Failed to start recording');
        setIsRecording(false);
      }
    },
    [config]
  );

  // Stop recording
  const stopRecording = React.useCallback(async () => {
    try {
      if (!callRecorder.getIsRecording()) {
        console.warn('No recording in progress');
        return;
      }

      // Stop recording and get result
      const result = await callRecorder.stopRecording();
      recordingResultRef.current = result;

      setIsRecording(false);

      socketRef.current?.emit('recording-stopped', {
        roomId: config.roomId,
        appointmentId: config.appointmentId,
        duration: result.duration,
        audioPath: result.audioPath,
        videoPath: result.videoPath,
      });

      // In production, upload recording to storage
      // await uploadRecording(result);
    } catch (err: any) {
      console.error('Error stopping recording:', err);
      setError(err.message || 'Failed to stop recording');
      setIsRecording(false);
    }
  }, [config]);

  // Send chat message
  const sendChatMessage = React.useCallback(
    (message: string) => {
      if (!message.trim()) return;

      const chatMessage = {
        id: `msg-${Date.now()}`,
        senderId: config.userId,
        message: message.trim(),
        timestamp: new Date(),
      };

      setChatMessages((prev) => [...prev, chatMessage]);

      socketRef.current?.emit('chat-message', {
        roomId: config.roomId,
        ...chatMessage,
      });
    },
    [config]
  );

  // Admit from waiting room (doctor only)
  const admitFromWaitingRoom = React.useCallback(() => {
    if (config.userRole !== 'doctor') return;

    socketRef.current?.emit('admit-from-waiting-room', {
      roomId: config.roomId,
    });

    setInWaitingRoom(false);
    setIsConnected(true);
  }, [config]);

  // End call
  const endCall = React.useCallback(() => {
    if (isRecording) {
      stopRecording();
    }
    if (isScreenSharing) {
      toggleScreenShare();
    }
    leaveRoom();
  }, [leaveRoom, isRecording, isScreenSharing, stopRecording, toggleScreenShare]);

  // Cleanup on unmount
  React.useEffect(() => {
    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (qualityCheckIntervalRef.current) {
        clearInterval(qualityCheckIntervalRef.current);
      }
      if (networkStatsIntervalRef.current) {
        clearInterval(networkStatsIntervalRef.current);
      }
      if (screenShareStreamRef.current) {
        if (typeof screenShareStreamRef.current.getTracks === 'function') {
          screenShareStreamRef.current.getTracks().forEach((track) => track.stop());
        } else if ((screenShareStreamRef.current as any).unsubscribe) {
          (screenShareStreamRef.current as any).unsubscribe();
        }
        screenShareStreamRef.current = null;
      }

      // Stop native capture if active
      if (ScreenCapture && isScreenSharing) {
        (async () => {
          try {
            await ScreenCapture.stopCapture();
          } catch (e) {
            console.warn('Error stopping native capture on cleanup:', e);
          }
        })();
      }

      // Stop recording if active
      if (callRecorder.getIsRecording()) {
        (async () => {
          try {
            await callRecorder.stopRecording();
          } catch (e) {
            console.warn('Error stopping recording on cleanup:', e);
          }
        })();
      }
      callRecorder.cleanup();

      leaveRoom();
    };
  }, [leaveRoom]);

  return {
    localStream,
    remoteStream,
    screenShareStream: screenShareStreamRef.current,
    isConnected,
    isConnecting,
    error,
    callQuality,
    networkQuality,
    isScreenSharing,
    isRecording,
    recordingConsent,
    joinRoom,
    leaveRoom,
    toggleVideo,
    toggleAudio,
    toggleScreenShare,
    startRecording,
    stopRecording,
    endCall,
    videoEnabled,
    audioEnabled,
    sendChatMessage,
    chatMessages,
    inWaitingRoom,
    admitFromWaitingRoom,
  };
}
