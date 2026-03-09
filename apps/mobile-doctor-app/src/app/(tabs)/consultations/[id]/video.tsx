/**
 * Doctor App - Video Consultation Screen
 * Similar to patient app but with doctor-specific features
 */

import { View, Text, StyleSheet, TouchableOpacity, Alert, Modal, TextInput, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useWebRTC, SafeRTCView } from '@medical-tourism-project/mobile-shared';
import { useAuthStore } from '../../../../store/authStore';
import { Ionicons } from '@expo/vector-icons';
import { useState, useEffect } from 'react';
import { appointmentsService } from '../../../../services/api/appointments';

export default function VideoConsultationScreen() {
  const { id: appointmentId } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { token, user } = useAuthStore();
  const [callDuration, setCallDuration] = useState(0);
  const [showChat, setShowChat] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [showRecordingConsent, setShowRecordingConsent] = useState(false);

  // Fetch appointment details
  const { data: appointment } = useQuery({
    queryKey: ['appointment', appointmentId],
    queryFn: () => appointmentsService.getById(appointmentId!),
    enabled: !!appointmentId,
  });

  // Generate room ID from appointment
  const roomId = appointmentId ? `room-${appointmentId}` : '';

  // Initialize WebRTC
  const {
    localStream,
    remoteStream,
    screenShareStream,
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
  } = useWebRTC({
    signalingServerUrl: process.env.EXPO_PUBLIC_SIGNALING_SERVER_URL || 'http://192.168.1.2:3002',
    roomId,
    appointmentId: appointmentId || '',
    userId: user?.id || '',
    userRole: 'doctor',
    token: token || '',
  });

  // Auto-join on mount
  useEffect(() => {
    if (appointmentId && token && user?.id) {
      joinRoom();
    }
  }, [appointmentId, token, user?.id]);

  // Call duration timer
  useEffect(() => {
    if (!isConnected) return;

    const timer = setInterval(() => {
      setCallDuration((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [isConnected]);

  // Handle unexpected call disconnection - navigate to post-call summary
  const [wasConnected, setWasConnected] = useState(false);
  useEffect(() => {
    if (isConnected) {
      setWasConnected(true);
    } else if (wasConnected && !isConnected && callDuration > 0) {
      // Call ended unexpectedly, navigate to post-call summary
      setTimeout(() => {
        router.push({
          pathname: `/(tabs)/consultations/${appointmentId}/post-call`,
          params: {
            duration: callDuration.toString(),
            callQuality: (callQuality || 'Unknown') as any,
            networkQuality: (networkQuality || 'Unknown') as any,
          },
        });
      }, 1000);
    }
  }, [isConnected, wasConnected, callDuration, appointmentId, callQuality, networkQuality]);

  const handleStartRecording = () => {
    Alert.alert(
      'Start Recording',
      'Do you want to record this consultation? The patient will be notified.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Start Recording',
          onPress: () => startRecording(true),
        },
      ]
    );
  };

  const handleSendChatMessage = () => {
    if (chatInput.trim()) {
      sendChatMessage(chatInput);
      setChatInput('');
    }
  };

  const handleEndCall = () => {
    Alert.alert('End Consultation', 'Are you sure you want to end this consultation?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'End Call',
        style: 'destructive',
        onPress: () => {
          endCall();
          // Navigate to post-call summary with call metrics
          router.push({
            pathname: `/(tabs)/consultations/${appointmentId}/post-call`,
            params: {
              duration: callDuration.toString(),
              callQuality: (callQuality || 'Unknown') as any,
              networkQuality: (networkQuality || 'Unknown') as any,
            },
          });
        },
      },
    ]);
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (error) {
    return (
      <View style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle" size={48} color="#ff3b30" />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.button} onPress={() => router.back()}>
            <Text style={styles.buttonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Video Views */}
      <View style={styles.videoContainer}>
        {/* Remote Video (Patient) */}
        <View style={styles.remoteVideoContainer}>
          {screenShareStream ? (
            <SafeRTCView
              streamURL={screenShareStream.toURL()}
              style={styles.remoteVideo}
              objectFit="contain"
            />
          ) : remoteStream ? (
            <SafeRTCView
              streamURL={remoteStream.toURL()}
              style={styles.remoteVideo}
              objectFit="cover"
            />
          ) : (
            <View style={styles.videoPlaceholder}>
              <Ionicons name="person" size={64} color="#fff" />
              <Text style={styles.placeholderText}>Waiting for patient...</Text>
            </View>
          )}
          {isScreenSharing && (
            <View style={styles.screenShareIndicator}>
              <Ionicons name="desktop" size={16} color="#fff" />
              <Text style={styles.screenShareText}>Screen Sharing</Text>
            </View>
          )}
          {isRecording && (
            <View style={styles.recordingIndicator}>
              <View style={styles.recordingDot} />
              <Text style={styles.recordingText}>Recording</Text>
            </View>
          )}
        </View>

        {/* Local Video (Doctor) */}
        <View style={styles.localVideoContainer}>
          {localStream ? (
            <>
              <SafeRTCView
                streamURL={localStream.toURL()}
                style={styles.localVideo}
                mirror={true}
                objectFit="cover"
              />
              {!videoEnabled && (
                <View style={styles.videoOffOverlay}>
                  <Ionicons name="videocam-off" size={24} color="#fff" />
                </View>
              )}
            </>
          ) : (
            <View style={styles.localVideoPlaceholder}>
              <Ionicons name="person" size={32} color="#fff" />
            </View>
          )}
        </View>
      </View>

      {/* Call Info */}
      <View style={styles.callInfo}>
        <Text style={styles.callDuration}>{formatDuration(callDuration)}</Text>
        <Text style={styles.callStatus}>
          {isConnecting ? 'Connecting...' : isConnected ? 'Connected' : 'Disconnected'}
        </Text>
        {appointment?.appointment?.case?.patient && (
          <Text style={styles.patientName}>{appointment.appointment.case.patient.name}</Text>
        )}
        {callQuality.quality !== 'unknown' && (
          <View style={styles.qualityIndicator}>
            <View
              style={[
                styles.qualityDot,
                callQuality.quality === 'excellent' && styles.qualityExcellent,
                callQuality.quality === 'good' && styles.qualityGood,
                callQuality.quality === 'poor' && styles.qualityPoor,
              ]}
            />
            <Text style={styles.qualityText}>
              {callQuality.quality.charAt(0).toUpperCase() + callQuality.quality.slice(1)} Quality
            </Text>
          </View>
        )}
        {networkQuality.latency && (
          <Text style={styles.networkInfo}>
            Latency: {Math.round(networkQuality.latency)}ms
            {networkQuality.packetLoss && ` • Loss: ${networkQuality.packetLoss.toFixed(1)}%`}
            {networkQuality.bandwidth && ` • Bandwidth: ${Math.round(networkQuality.bandwidth)}kbps`}
          </Text>
        )}
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        <TouchableOpacity
          style={[styles.controlButton, !videoEnabled && styles.controlButtonDisabled]}
          onPress={toggleVideo}
        >
          <Ionicons
            name={videoEnabled ? 'videocam' : 'videocam-off'}
            size={24}
            color="#fff"
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.controlButton, !audioEnabled && styles.controlButtonDisabled]}
          onPress={toggleAudio}
        >
          <Ionicons
            name={audioEnabled ? 'mic' : 'mic-off'}
            size={24}
            color="#fff"
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.controlButton, isScreenSharing && styles.controlButtonActive]}
          onPress={toggleScreenShare}
        >
          <Ionicons name="desktop" size={24} color="#fff" />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.controlButton, isRecording && styles.controlButtonActive]}
          onPress={isRecording ? stopRecording : handleStartRecording}
        >
          <Ionicons name={isRecording ? 'stop-circle' : 'videocam'} size={24} color="#fff" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.controlButton}
          onPress={() => setShowChat(!showChat)}
        >
          <Ionicons name="chatbubble" size={24} color="#fff" />
          {chatMessages.length > 0 && (
            <View style={styles.chatBadge}>
              <Text style={styles.chatBadgeText}>{chatMessages.length}</Text>
            </View>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={styles.endCallButton} onPress={handleEndCall}>
          <Ionicons name="call" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Chat Modal */}
      <Modal
        visible={showChat}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowChat(false)}
      >
        <View style={styles.chatModal}>
          <View style={styles.chatHeader}>
            <Text style={styles.chatTitle}>Chat</Text>
            <TouchableOpacity onPress={() => setShowChat(false)}>
              <Ionicons name="close" size={24} color="#333" />
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.chatMessages}>
            {chatMessages.map((msg) => (
              <View
                key={msg.id}
                style={[
                  styles.chatMessage,
                  msg.senderId === user?.id && styles.chatMessageOwn,
                ]}
              >
                <Text style={styles.chatMessageText}>{msg.message}</Text>
                <Text style={styles.chatMessageTime}>
                  {msg.timestamp.toLocaleTimeString()}
                </Text>
              </View>
            ))}
          </ScrollView>
          <View style={styles.chatInputContainer}>
            <TextInput
              style={styles.chatInput}
              value={chatInput}
              onChangeText={setChatInput}
              placeholder="Type a message..."
              placeholderTextColor="#999"
              multiline
            />
            <TouchableOpacity
              style={styles.chatSendButton}
              onPress={handleSendChatMessage}
            >
              <Ionicons name="send" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  videoContainer: {
    flex: 1,
    position: 'relative',
  },
  remoteVideoContainer: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  remoteVideo: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  videoPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    color: '#fff',
    marginTop: 16,
    fontSize: 16,
  },
  localVideoContainer: {
    position: 'absolute',
    top: 20,
    right: 20,
    width: 120,
    height: 160,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#2a2a2a',
    borderWidth: 2,
    borderColor: '#fff',
  },
  localVideo: {
    width: '100%',
    height: '100%',
  },
  localVideoPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoOffOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  callInfo: {
    padding: 16,
    alignItems: 'center',
  },
  callDuration: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '600',
  },
  callStatus: {
    color: '#999',
    fontSize: 14,
    marginTop: 4,
  },
  patientName: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    marginTop: 8,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    gap: 20,
  },
  controlButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
  },
  controlButtonDisabled: {
    backgroundColor: '#ff3b30',
  },
  endCallButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#ff3b30',
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    color: '#ff3b30',
    fontSize: 16,
    marginTop: 16,
    textAlign: 'center',
  },
  button: {
    marginTop: 24,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#007AFF',
    borderRadius: 8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  qualityIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 6,
  },
  qualityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  qualityExcellent: {
    backgroundColor: '#34C759',
  },
  qualityGood: {
    backgroundColor: '#FF9500',
  },
  qualityPoor: {
    backgroundColor: '#FF3B30',
  },
  qualityText: {
    color: '#999',
    fontSize: 12,
  },
  networkInfo: {
    color: '#999',
    fontSize: 11,
    marginTop: 4,
  },
  screenShareIndicator: {
    position: 'absolute',
    top: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 6,
  },
  screenShareText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  recordingIndicator: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 59, 48, 0.9)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 6,
  },
  recordingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#fff',
  },
  recordingText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  controlButtonActive: {
    backgroundColor: '#34C759',
  },
  chatModal: {
    flex: 1,
    backgroundColor: '#fff',
    marginTop: 100,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  chatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  chatTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  chatMessages: {
    flex: 1,
    padding: 16,
  },
  chatMessage: {
    marginBottom: 12,
    maxWidth: '80%',
  },
  chatMessageOwn: {
    alignSelf: 'flex-end',
  },
  chatMessageText: {
    fontSize: 16,
    color: '#333',
    backgroundColor: '#f0f0f0',
    padding: 12,
    borderRadius: 12,
  },
  chatMessageTime: {
    fontSize: 11,
    color: '#999',
    marginTop: 4,
  },
  chatInputContainer: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    gap: 12,
  },
  chatInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 16,
    maxHeight: 100,
  },
  chatSendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  chatBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#ff3b30',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  chatBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
  },
});
