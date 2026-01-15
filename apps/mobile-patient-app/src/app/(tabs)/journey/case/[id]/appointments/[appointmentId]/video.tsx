/**
 * Patient App - Video Consultation Screen
 */

import { View, Text, StyleSheet, TouchableOpacity, Alert, Modal, TextInput, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useWebRTC, SafeRTCView } from '@medical-tourism-project/mobile-shared';
import { useAuthStore } from '@store/authStore';
import { Ionicons } from '@expo/vector-icons';
import { useState, useEffect } from 'react';
import { appointmentsService } from '@services/api/appointments';

export default function VideoConsultationScreen() {
  const { appointmentId } = useLocalSearchParams<{ appointmentId: string }>();
  const router = useRouter();
  const { token, user } = useAuthStore();
  const [callDuration, setCallDuration] = useState(0);
  const [showChat, setShowChat] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [showRecordingConsent, setShowRecordingConsent] = useState(false);
  const [showMeetingInfo, setShowMeetingInfo] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [participantName, setParticipantName] = useState<string>('');

  // Fetch appointment details
  const { data: appointment } = useQuery({
    queryKey: ['appointment', appointmentId],
    queryFn: () => appointmentsService.getById(appointmentId!),
    enabled: !!appointmentId,
  });

  // Set participant name from appointment
  useEffect(() => {
    if (appointment?.appointment?.doctor) {
      setParticipantName(`Dr. ${appointment.appointment.doctor.name}`);
    }
  }, [appointment]);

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
  } = useWebRTC({
    signalingServerUrl: process.env.EXPO_PUBLIC_SIGNALING_SERVER_URL || 'http://192.168.1.2:3002',
    roomId,
    appointmentId: appointmentId || '',
    userId: user?.id || '',
    userRole: 'patient',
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

  const handleEndCall = () => {
    Alert.alert('End Call', 'Are you sure you want to end the consultation?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'End Call',
        style: 'destructive',
        onPress: () => {
          endCall();
          router.back();
        },
      },
    ]);
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStartRecording = () => {
    Alert.alert(
      'Recording Consent',
      'This consultation will be recorded. Do you consent to being recorded?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'I Consent',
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

  // Waiting room view
  if (inWaitingRoom) {
    return (
      <View style={styles.container}>
        <View style={styles.waitingRoomContainer}>
          <Ionicons name="hourglass" size={64} color="#007AFF" />
          <Text style={styles.waitingRoomTitle}>Waiting for Doctor</Text>
          <Text style={styles.waitingRoomText}>
            Please wait while the doctor joins the consultation...
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Video Views */}
      <View style={styles.videoContainer}>
        {/* Remote Video (Doctor) */}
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
              <Text style={styles.placeholderText}>Waiting for doctor...</Text>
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

        {/* Local Video (Patient) */}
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
        <View style={styles.callInfoHeader}>
          <View style={styles.callInfoLeft}>
            <Text style={styles.callDuration}>{formatDuration(callDuration)}</Text>
            <Text style={styles.callStatus}>
              {isConnecting ? 'Connecting...' : isConnected ? 'Connected' : 'Disconnected'}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.infoButton}
            onPress={() => setShowMeetingInfo(!showMeetingInfo)}
          >
            <Ionicons name="information-circle" size={20} color="#fff" />
          </TouchableOpacity>
        </View>
        
        {participantName && (
          <Text style={styles.participantName}>{participantName}</Text>
        )}
        
        {showMeetingInfo && (
          <View style={styles.meetingInfoPanel}>
            <View style={styles.meetingInfoRow}>
              <Text style={styles.meetingInfoLabel}>Meeting ID:</Text>
              <Text style={styles.meetingInfoValue}>{roomId}</Text>
            </View>
            {appointment?.appointment?.date && (
              <View style={styles.meetingInfoRow}>
                <Text style={styles.meetingInfoLabel}>Scheduled:</Text>
                <Text style={styles.meetingInfoValue}>
                  {new Date(appointment.appointment.date).toLocaleString()}
                </Text>
              </View>
            )}
            {callQuality.quality !== 'unknown' && (
              <View style={styles.meetingInfoRow}>
                <Text style={styles.meetingInfoLabel}>Quality:</Text>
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
                    {callQuality.quality.charAt(0).toUpperCase() + callQuality.quality.slice(1)}
                  </Text>
                </View>
              </View>
            )}
            {networkQuality.latency && (
              <View style={styles.meetingInfoRow}>
                <Text style={styles.meetingInfoLabel}>Network:</Text>
                <Text style={styles.meetingInfoValue}>
                  {Math.round(networkQuality.latency)}ms latency
                  {networkQuality.packetLoss && ` • ${networkQuality.packetLoss.toFixed(1)}% loss`}
                </Text>
              </View>
            )}
          </View>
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

        <TouchableOpacity
          style={styles.controlButton}
          onPress={() => setShowSettings(!showSettings)}
        >
          <Ionicons name="settings" size={24} color="#fff" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.endCallButton} onPress={handleEndCall}>
          <Ionicons name="call" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Settings Modal */}
      <Modal
        visible={showSettings}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowSettings(false)}
      >
        <View style={styles.settingsModal}>
          <View style={styles.settingsContent}>
            <View style={styles.settingsHeader}>
              <Text style={styles.settingsTitle}>Meeting Settings</Text>
              <TouchableOpacity onPress={() => setShowSettings(false)}>
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.settingsList}>
              <View style={styles.settingsItem}>
                <Ionicons name="videocam" size={20} color="#666" />
                <Text style={styles.settingsLabel}>Video Quality</Text>
                <Text style={styles.settingsValue}>
                  {callQuality.quality === 'excellent' ? 'HD' : callQuality.quality === 'good' ? 'SD' : 'Low'}
                </Text>
              </View>
              <View style={styles.settingsItem}>
                <Ionicons name="mic" size={20} color="#666" />
                <Text style={styles.settingsLabel}>Audio Settings</Text>
                <Text style={styles.settingsValue}>
                  {audioEnabled ? 'Enabled' : 'Muted'}
                </Text>
              </View>
              {isRecording && (
                <View style={styles.settingsItem}>
                  <Ionicons name="videocam" size={20} color="#FF3B30" />
                  <Text style={styles.settingsLabel}>Recording</Text>
                  <Text style={styles.settingsValue}>Active</Text>
                </View>
              )}
              <View style={styles.settingsItem}>
                <Ionicons name="information-circle" size={20} color="#666" />
                <Text style={styles.settingsLabel}>Meeting ID</Text>
                <Text style={styles.settingsValue} numberOfLines={1}>{roomId}</Text>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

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
  waitingRoomContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  waitingRoomTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#fff',
    marginTop: 24,
  },
  waitingRoomText: {
    fontSize: 16,
    color: '#999',
    marginTop: 12,
    textAlign: 'center',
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
  callInfoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  callInfoLeft: {
    alignItems: 'center',
  },
  infoButton: {
    padding: 8,
  },
  participantName: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginTop: 8,
  },
  meetingInfoPanel: {
    marginTop: 16,
    padding: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 8,
    width: '100%',
  },
  meetingInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  meetingInfoLabel: {
    color: '#999',
    fontSize: 12,
    flex: 1,
  },
  meetingInfoValue: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
    flex: 2,
    textAlign: 'right',
  },
  settingsModal: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  settingsContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '70%',
  },
  settingsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  settingsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  settingsList: {
    padding: 20,
  },
  settingsItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    gap: 12,
  },
  settingsLabel: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  settingsValue: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
});
