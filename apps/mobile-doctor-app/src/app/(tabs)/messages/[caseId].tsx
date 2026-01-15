/**
 * Doctor App - Enhanced Chat Screen
 * Real-time messaging with file attachments and voice messages
 */

import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Image,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { messagesService, Message } from '../../../services/api/messages';
import { Ionicons } from '@expo/vector-icons';
import { useState, useEffect, useRef } from 'react';
import { useAuthStore } from '../../../store/authStore';
import { ErrorBoundary } from '../../../components/ErrorBoundary';
import { SkeletonMessageBubble } from '../../../components/SkeletonLoader';
import { useSocket } from '../../../hooks/useSocket';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import AudioRecorderPlayer from 'react-native-audio-recorder-player';
import { Audio } from 'expo-av';

const audioRecorderPlayer = new AudioRecorderPlayer();

export default function ChatScreen() {
  const { caseId } = useLocalSearchParams<{ caseId: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, token } = useAuthStore();
  const [messageText, setMessageText] = useState('');
  const [showAttachmentMenu, setShowAttachmentMenu] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null);
  const [selectedAttachment, setSelectedAttachment] = useState<any>(null);
  const flatListRef = useRef<FlatList>(null);
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null);
  const recordingPathRef = useRef<string | null>(null);
  const { socket, isConnected } = useSocket();

  const { data, isLoading, error } = useQuery({
    queryKey: ['doctor-messages', caseId],
    queryFn: () => messagesService.getMessages(caseId!),
    enabled: !!caseId,
    // Remove polling - use Socket.io instead
  });

  // Socket.io real-time updates
  useEffect(() => {
    if (!socket || !caseId || !isConnected) return;

    const handleNewMessage = (data: { caseId: string; messageId: string; senderId: string }) => {
      if (data.caseId === caseId) {
        // Invalidate and refetch messages
        queryClient.invalidateQueries({ queryKey: ['doctor-messages', caseId] });
        queryClient.invalidateQueries({ queryKey: ['doctor-conversations'] });
      }
    };

    // Join case room for real-time updates
    socket.emit('join-room', { roomId: `case:${caseId}` });

    // Listen for new messages
    socket.on('message:new', handleNewMessage);

    return () => {
      socket.off('message:new', handleNewMessage);
      socket.emit('leave-room', { roomId: `case:${caseId}` });
    };
  }, [socket, caseId, isConnected, queryClient]);

  const sendMutation = useMutation({
    mutationFn: async (data: {
      content?: string;
      attachments?: string[];
      voiceUrl?: string;
      voiceDuration?: number;
      type?: 'TEXT' | 'FILE' | 'VOICE';
    }) => {
      return messagesService.sendMessage({
        caseId: caseId!,
        content: data.content || '',
        attachments: data.attachments,
        voiceUrl: data.voiceUrl,
        voiceDuration: data.voiceDuration,
        type: data.type || 'TEXT',
      });
    },
    onSuccess: () => {
      setMessageText('');
      queryClient.invalidateQueries({ queryKey: ['doctor-messages', caseId] });
      queryClient.invalidateQueries({ queryKey: ['doctor-conversations'] });
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    },
    onError: (error: any) => {
      console.error('Error sending message:', error);
      Alert.alert('Error', error.message || 'Failed to send message');
    },
  });

  const uploadFileMutation = useMutation({
    mutationFn: async (file: FormData) => {
      return messagesService.uploadFile(file);
    },
  });

  const markReadMutation = useMutation({
    mutationFn: () => messagesService.markAsRead(caseId!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doctor-conversations'] });
    },
  });

  useEffect(() => {
    if (data?.messages) {
      markReadMutation.mutate();
    }
  }, [data]);

  useEffect(() => {
    if (data?.messages && data.messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [data?.messages?.length]);

  const handleSend = () => {
    if (messageText.trim() && !sendMutation.isPending) {
      sendMutation.mutate({ content: messageText.trim(), type: 'TEXT' });
    }
  };

  // File attachment handlers
  const handlePickImage = async () => {
    setShowAttachmentMenu(false);
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Please grant camera roll permissions');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
      });

      if (result.canceled) return;

      const file = result.assets[0];
      await uploadAndSendFile(file.uri, file.fileName || `image_${Date.now()}.jpg`, 'image/jpeg');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to pick image');
    }
  };

  const handleTakePhoto = async () => {
    setShowAttachmentMenu(false);
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Please grant camera permissions');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        quality: 0.8,
      });

      if (result.canceled) return;

      const file = result.assets[0];
      await uploadAndSendFile(file.uri, `photo_${Date.now()}.jpg`, 'image/jpeg');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to take photo');
    }
  };

  const handlePickDocument = async () => {
    setShowAttachmentMenu(false);
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      const file = result.assets[0];
      await uploadAndSendFile(file.uri, file.name, file.mimeType || 'application/octet-stream');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to pick document');
    }
  };

  const uploadAndSendFile = async (uri: string, fileName: string, mimeType: string) => {
    try {
      const formData = new FormData();
      formData.append('file', {
        uri,
        name: fileName,
        type: mimeType,
      } as any);
      formData.append('bucket', 'documents');

      const uploadResult = await uploadFileMutation.mutateAsync(formData);
      const attachment = {
        name: fileName,
        url: uploadResult.url,
        type: mimeType,
        size: 0,
      };

      sendMutation.mutate({
        content: `📎 ${fileName}`,
        attachments: [JSON.stringify(attachment)],
        type: 'FILE',
      });
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to upload file');
    }
  };

  // Voice message handlers
  const startRecording = async () => {
    try {
      const { status } = await Audio.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Please grant microphone permissions');
        return;
      }

      const path = await audioRecorderPlayer.startRecorder();
      recordingPathRef.current = path;
      setIsRecording(true);
      setRecordingDuration(0);

      recordingTimerRef.current = setInterval(() => {
        setRecordingDuration((prev) => prev + 1);
      }, 1000);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to start recording');
    }
  };

  const stopRecording = async () => {
    try {
      if (!recordingPathRef.current) return;

      const result = await audioRecorderPlayer.stopRecorder();
      audioRecorderPlayer.removeRecordBackListener();
      setIsRecording(false);
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
        recordingTimerRef.current = null;
      }

      if (result && recordingDuration > 0) {
        await uploadAndSendVoice(recordingPathRef.current, recordingDuration);
      }

      recordingPathRef.current = null;
      setRecordingDuration(0);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to stop recording');
      setIsRecording(false);
    }
  };

  const uploadAndSendVoice = async (audioPath: string, duration: number) => {
    try {
      const formData = new FormData();
      formData.append('audio', {
        uri: audioPath,
        name: `voice_${Date.now()}.m4a`,
        type: 'audio/m4a',
      } as any);
      formData.append('caseId', caseId!);
      formData.append('duration', duration.toString());

      // Upload voice file and send message
      // Upload voice file using patient endpoint (doctor has access to their cases)
      const uploadResult = await messagesService.uploadVoice(caseId!, formData);
      
      if (uploadResult.url) {
        sendMutation.mutate({
          content: 'Voice message',
          voiceUrl: uploadResult.url,
          voiceDuration: duration,
          type: 'VOICE',
        });
      } else {
        throw new Error('Failed to upload voice message');
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to upload voice message');
    }
  };

  const playVoiceMessage = async (voiceUrl: string, messageId: string) => {
    try {
      if (playingVoiceId === messageId) {
        await audioRecorderPlayer.stopPlayer();
        setPlayingVoiceId(null);
        return;
      }

      setPlayingVoiceId(messageId);
      await audioRecorderPlayer.startPlayer(voiceUrl);
      audioRecorderPlayer.addPlayBackListener((e) => {
        if (e.currentPosition === e.duration) {
          setPlayingVoiceId(null);
        }
      });
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to play voice message');
      setPlayingVoiceId(null);
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const isMyMessage = (message: Message) => {
    return message.senderId === user?.id;
  };

  const parseAttachments = (attachments: string | null | undefined) => {
    if (!attachments) return [];
    try {
      const parsed = JSON.parse(attachments);
      return Array.isArray(parsed) ? parsed : [parsed];
    } catch {
      return [];
    }
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isMine = isMyMessage(item);
    const showAvatar = !isMine;
    const attachments = parseAttachments(item.attachments);
    const isVoiceMessage = item.type === 'VOICE' && item.voiceUrl;
    const isPlaying = playingVoiceId === item.id;

    return (
      <View
        style={[
          styles.messageContainer,
          isMine ? styles.myMessageContainer : styles.otherMessageContainer,
        ]}
      >
        {showAvatar && (
          <View style={styles.avatar}>
            <Ionicons name="person" size={20} color="#007AFF" />
          </View>
        )}
        <View
          style={[
            styles.messageBubble,
            isMine ? styles.myMessageBubble : styles.otherMessageBubble,
          ]}
        >
          {!isMine && (
            <Text style={styles.senderName}>{item.sender.name}</Text>
          )}

          {/* Voice message */}
          {isVoiceMessage && (
            <TouchableOpacity
              style={styles.voiceMessageContainer}
              onPress={() => playVoiceMessage(item.voiceUrl!, item.id)}
            >
              <Ionicons
                name={isPlaying ? 'pause' : 'play'}
                size={24}
                color={isMine ? '#fff' : '#007AFF'}
              />
              <View style={styles.voiceMessageInfo}>
                <View style={[styles.voiceWaveform, isMine && styles.voiceWaveformMine]} />
                <Text style={[styles.voiceDuration, isMine && styles.voiceDurationMine]}>
                  {item.voiceDuration ? formatDuration(item.voiceDuration) : '0:00'}
                </Text>
              </View>
            </TouchableOpacity>
          )}

          {/* Attachments */}
          {attachments.length > 0 && (
            <View style={styles.attachmentsContainer}>
              {attachments.map((attachment: any, index: number) => {
                const isImage = attachment.type?.startsWith('image/');
                return (
                  <TouchableOpacity
                    key={index}
                    style={styles.attachmentItem}
                    onPress={() => setSelectedAttachment(attachment)}
                  >
                    {isImage ? (
                      <Image source={{ uri: attachment.url }} style={styles.attachmentImage} />
                    ) : (
                      <View style={styles.attachmentFile}>
                        <Ionicons name="document" size={32} color={isMine ? '#fff' : '#007AFF'} />
                        <Text
                          style={[styles.attachmentFileName, isMine && styles.attachmentFileNameMine]}
                          numberOfLines={1}
                        >
                          {attachment.name}
                        </Text>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          {/* Text content */}
          {item.content && !isVoiceMessage && (
            <Text
              style={[
                styles.messageText,
                isMine ? styles.myMessageText : styles.otherMessageText,
              ]}
            >
              {item.content}
            </Text>
          )}

          <Text
            style={[
              styles.messageTime,
              isMine ? styles.myMessageTime : styles.otherMessageTime,
            ]}
          >
            {formatTime(item.createdAt)}
          </Text>
        </View>
      </View>
    );
  };

  if (isLoading && !data) {
    return (
      <ErrorBoundary>
        <KeyboardAvoidingView
          style={styles.container}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={styles.messagesList}>
            <SkeletonMessageBubble />
            <SkeletonMessageBubble />
            <SkeletonMessageBubble />
          </View>
        </KeyboardAvoidingView>
      </ErrorBoundary>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle" size={48} color="#FF3B30" />
        <Text style={styles.errorText}>Error loading messages</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => router.back()}>
          <Text style={styles.retryText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const messages = data?.messages || [];

  return (
    <ErrorBoundary>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={90}
      >
        {/* Connection status indicator */}
        {!isConnected && (
          <View style={styles.offlineBanner}>
            <Ionicons name="cloud-offline" size={14} color="#fff" />
            <Text style={styles.offlineText}>Reconnecting...</Text>
          </View>
        )}

        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messagesList}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="chatbubbles-outline" size={64} color="#ccc" />
              <Text style={styles.emptyText}>No messages yet</Text>
              <Text style={styles.emptySubtext}>Start the conversation</Text>
            </View>
          }
        />

        {/* Recording indicator */}
        {isRecording && (
          <View style={styles.recordingIndicator}>
            <View style={styles.recordingDot} />
            <Text style={styles.recordingText}>
              Recording... {formatDuration(recordingDuration)}
            </Text>
            <TouchableOpacity onPress={stopRecording} style={styles.stopRecordingButton}>
              <Text style={styles.stopRecordingText}>Stop</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.inputContainer}>
          {!isRecording && (
            <TouchableOpacity
              style={styles.attachmentButton}
              onPress={() => setShowAttachmentMenu(true)}
            >
              <Ionicons name="add-circle" size={28} color="#007AFF" />
            </TouchableOpacity>
          )}

          {!isRecording ? (
            <>
              <TextInput
                style={styles.input}
                placeholder="Type a message..."
                placeholderTextColor="#999"
                value={messageText}
                onChangeText={setMessageText}
                multiline
                maxLength={2000}
              />
              <TouchableOpacity
                style={styles.voiceButton}
                onPress={startRecording}
                onLongPress={startRecording}
              >
                <Ionicons name="mic" size={22} color="#007AFF" />
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.sendButton,
                  (!messageText.trim() || sendMutation.isPending) && styles.sendButtonDisabled,
                ]}
                onPress={handleSend}
                disabled={!messageText.trim() || sendMutation.isPending}
              >
                {sendMutation.isPending ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Ionicons name="send" size={20} color="#fff" />
                )}
              </TouchableOpacity>
            </>
          ) : (
            <View style={styles.recordingControls}>
              <TouchableOpacity onPress={stopRecording} style={styles.cancelRecordingButton}>
                <Text style={styles.cancelRecordingText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Attachment menu modal */}
        <Modal
          visible={showAttachmentMenu}
          transparent
          animationType="fade"
          onRequestClose={() => setShowAttachmentMenu(false)}
        >
          <TouchableOpacity
            style={styles.modalOverlay}
            activeOpacity={1}
            onPress={() => setShowAttachmentMenu(false)}
          >
            <View style={styles.attachmentMenu}>
              <TouchableOpacity style={styles.attachmentMenuItem} onPress={handleTakePhoto}>
                <Ionicons name="camera" size={24} color="#007AFF" />
                <Text style={styles.attachmentMenuText}>Camera</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.attachmentMenuItem} onPress={handlePickImage}>
                <Ionicons name="image" size={24} color="#007AFF" />
                <Text style={styles.attachmentMenuText}>Photo Library</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.attachmentMenuItem} onPress={handlePickDocument}>
                <Ionicons name="document" size={24} color="#007AFF" />
                <Text style={styles.attachmentMenuText}>Document</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </Modal>

        {/* Image viewer modal */}
        <Modal
          visible={!!selectedAttachment}
          transparent
          animationType="fade"
          onRequestClose={() => setSelectedAttachment(null)}
        >
          <View style={styles.imageViewer}>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setSelectedAttachment(null)}
            >
              <Ionicons name="close" size={28} color="#fff" />
            </TouchableOpacity>
            {selectedAttachment && (
              <Image source={{ uri: selectedAttachment.url }} style={styles.fullImage} />
            )}
          </View>
        </Modal>
      </KeyboardAvoidingView>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  offlineBanner: {
    backgroundColor: '#FF9500',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    gap: 6,
  },
  offlineText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  errorText: {
    fontSize: 16,
    color: '#FF3B30',
    marginTop: 12,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 16,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#007AFF',
    borderRadius: 8,
  },
  retryText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  messagesList: {
    padding: 16,
  },
  messageContainer: {
    flexDirection: 'row',
    marginBottom: 12,
    alignItems: 'flex-end',
  },
  myMessageContainer: {
    justifyContent: 'flex-end',
  },
  otherMessageContainer: {
    justifyContent: 'flex-start',
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  messageBubble: {
    maxWidth: '75%',
    padding: 12,
    borderRadius: 16,
  },
  myMessageBubble: {
    backgroundColor: '#007AFF',
    borderBottomRightRadius: 4,
  },
  otherMessageBubble: {
    backgroundColor: '#fff',
    borderBottomLeftRadius: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  senderName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    marginBottom: 4,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 20,
  },
  myMessageText: {
    color: '#fff',
  },
  otherMessageText: {
    color: '#333',
  },
  messageTime: {
    fontSize: 11,
    marginTop: 4,
  },
  myMessageTime: {
    color: 'rgba(255, 255, 255, 0.7)',
  },
  otherMessageTime: {
    color: '#999',
  },
  attachmentsContainer: {
    marginBottom: 8,
    gap: 8,
  },
  attachmentItem: {
    marginBottom: 4,
  },
  attachmentImage: {
    width: 200,
    height: 200,
    borderRadius: 8,
    resizeMode: 'cover',
  },
  attachmentFile: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 8,
    gap: 8,
  },
  attachmentFileName: {
    flex: 1,
    fontSize: 14,
    color: '#333',
  },
  attachmentFileNameMine: {
    color: '#fff',
  },
  voiceMessageContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 8,
    gap: 12,
    marginBottom: 8,
  },
  voiceMessageInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  voiceWaveform: {
    flex: 1,
    height: 4,
    backgroundColor: '#007AFF',
    borderRadius: 2,
  },
  voiceWaveformMine: {
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
  },
  voiceDuration: {
    fontSize: 12,
    color: '#007AFF',
    fontWeight: '600',
  },
  voiceDurationMine: {
    color: '#fff',
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    alignItems: 'flex-end',
    gap: 8,
  },
  attachmentButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 16,
    color: '#333',
    maxHeight: 100,
  },
  voiceButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#ccc',
    opacity: 0.6,
  },
  recordingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#FF3B30',
    gap: 12,
  },
  recordingDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#fff',
  },
  recordingText: {
    flex: 1,
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  stopRecordingButton: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    backgroundColor: '#fff',
    borderRadius: 16,
  },
  stopRecordingText: {
    color: '#FF3B30',
    fontSize: 14,
    fontWeight: '600',
  },
  recordingControls: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cancelRecordingButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  cancelRecordingText: {
    color: '#FF3B30',
    fontSize: 16,
    fontWeight: '600',
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    color: '#999',
    marginTop: 16,
    fontWeight: '600',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#ccc',
    marginTop: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  attachmentMenu: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 40,
  },
  attachmentMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  attachmentMenuText: {
    fontSize: 16,
    color: '#333',
  },
  imageViewer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 1,
    padding: 8,
  },
  fullImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
});
