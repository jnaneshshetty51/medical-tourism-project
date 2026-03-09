/**
 * Hospital App - Case Messages Screen
 * Enhanced with file attachments, templates, read receipts, typing indicators, and search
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
  RefreshControl,
  Modal,
  ScrollView,
  Image,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { messagesService } from '../../../../services/api/messages';
import { Ionicons } from '@expo/vector-icons';
import { useState, useEffect, useRef } from 'react';
import { useAuthStore } from '../../../../store/authStore';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import { colors, spacing, typography, shadows } from '@/theme';
import apiClient from '../../../../services/api/client';

// Message templates for quick replies
const MESSAGE_TEMPLATES = [
  { id: 'greeting', text: 'Hello! How can I help you today?' },
  { id: 'quote_ready', text: 'Your quote is ready for review. Please let me know if you have any questions.' },
  { id: 'documents_needed', text: 'We need some additional documents to proceed. I will send you a list shortly.' },
  { id: 'appointment_confirmed', text: 'Your appointment has been confirmed. Details will be sent shortly.' },
  { id: 'payment_received', text: 'Thank you! We have received your payment. Processing will begin shortly.' },
  { id: 'follow_up', text: 'Just following up on your case. Is there anything you need assistance with?' },
  { id: 'thank_you', text: 'Thank you for choosing us. We appreciate your trust in our services.' },
  { id: 'custom', text: '' },
];

export default function CaseMessagesScreen() {
  const { id: caseId } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuthStore();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);
  const [message, setMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showAttachments, setShowAttachments] = useState(false);
  const [attachments, setAttachments] = useState<any[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [typingTimeout, setTypingTimeout] = useState<any | null>(null);
  const [showClarificationModal, setShowClarificationModal] = useState(false);
  const [clarificationSubject, setClarificationSubject] = useState('');
  const [clarificationDetails, setClarificationDetails] = useState('');

  const [showDocNoteModal, setShowDocNoteModal] = useState(false);
  const [docNoteId, setDocNoteId] = useState('');
  const [docNoteContent, setDocNoteContent] = useState('');

  const flatListRef = useRef<FlatList>(null);
  const inputRef = useRef<TextInput>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ['case-messages', caseId],
    queryFn: () => messagesService.getByCaseId(caseId!),
    refetchInterval: 5000, // Poll every 5 seconds for new messages
  });

  // Filter messages by search query
  const filteredMessages = searchQuery
    ? data?.messages.filter((msg) =>
      msg.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      msg.sender.name.toLowerCase().includes(searchQuery.toLowerCase())
    ) || []
    : data?.messages || [];

  const sendMutation = useMutation({
    mutationFn: async (data: { content: string; attachments?: any[]; type?: 'GENERAL' | 'CLARIFICATION' | 'DOCUMENT_NOTE'; metadata?: any }) => {
      return messagesService.send(caseId!, data);
    },
    onSuccess: () => {
      setMessage('');
      setAttachments([]);
      setIsTyping(false);
      queryClient.invalidateQueries({ queryKey: ['case-messages', caseId] });
      // Scroll to bottom after sending
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    },
    onError: (error: any) => {
      Alert.alert('Error', error.response?.data?.error || 'Failed to send message');
    },
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await queryClient.refetchQueries({ queryKey: ['case-messages', caseId] });
    setRefreshing(false);
  };

  const handleSend = async () => {
    if (!message.trim() && attachments.length === 0) return;

    // Upload attachments first if any
    let uploadedAttachments: any[] = [];
    if (attachments.length > 0) {
      try {
        for (const attachment of attachments) {
          const formData = new FormData();
          formData.append('file', {
            uri: attachment.uri,
            name: attachment.name,
            type: attachment.type,
          } as any);
          formData.append('bucket', 'messages');

          const uploadResult = await apiClient.post('/api/upload', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
          });

          uploadedAttachments.push({
            url: uploadResult.data.url,
            name: attachment.name,
            type: attachment.type,
            size: attachment.size,
          });
        }
      } catch (error: any) {
        Alert.alert('Error', 'Failed to upload attachments');
        return;
      }
    }

    sendMutation.mutate({
      content: message.trim(),
      attachments: uploadedAttachments.length > 0 ? uploadedAttachments : undefined,
      type: 'GENERAL',
    });
  };

  const handleSendClarification = () => {
    if (!clarificationDetails.trim() || !clarificationSubject.trim()) return;
    sendMutation.mutate({
      content: clarificationDetails,
      type: 'CLARIFICATION',
      metadata: { subject: clarificationSubject, urgency: 'HIGH' }
    });
    setClarificationSubject('');
    setClarificationDetails('');
    setShowClarificationModal(false);
  };

  const handleSendDocNote = () => {
    if (!docNoteContent.trim() || !docNoteId.trim()) return;
    sendMutation.mutate({
      content: docNoteContent,
      type: 'DOCUMENT_NOTE',
      metadata: { documentId: docNoteId } // In real app, this would be a selected doc ID
    });
    setDocNoteContent('');
    setDocNoteId('');
    setShowDocNoteModal(false);
  };

  const handleTyping = (text: string) => {
    setMessage(text);
    setIsTyping(true);

    // Clear existing timeout
    if (typingTimeout) {
      clearTimeout(typingTimeout);
    }

    // Set new timeout to stop typing indicator after 2 seconds
    const timeout = setTimeout(() => {
      setIsTyping(false);
    }, 2000);
    setTypingTimeout(timeout);
  };

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      const file = result.assets[0];
      setAttachments([...attachments, {
        uri: file.uri,
        name: file.name,
        type: file.mimeType || 'application/octet-stream',
        size: file.size || 0,
      }]);
      setShowAttachments(false);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to pick document');
    }
  };

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
      });

      if (result.canceled) return;

      const file = result.assets[0];
      setAttachments([...attachments, {
        uri: file.uri,
        name: `photo_${Date.now()}.jpg`,
        type: 'image/jpeg',
        size: file.fileSize || 0,
      }]);
      setShowAttachments(false);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to pick image');
    }
  };

  const removeAttachment = (index: number) => {
    setAttachments(attachments.filter((_, i) => i !== index));
  };

  const useTemplate = (template: typeof MESSAGE_TEMPLATES[0]) => {
    if (template.id === 'custom') {
      setMessage('');
      inputRef.current?.focus();
    } else {
      setMessage(template.text);
      setShowTemplates(false);
      inputRef.current?.focus();
    }
  };

  const renderMessage = ({ item }: { item: any }) => {
    const isOwnMessage = item.sender.email === user?.email;
    const isRead = item.readBy?.includes(user?.id) || false;
    const hasAttachments = item.attachments && item.attachments.length > 0;
    const isClarification = item.type === 'CLARIFICATION';
    const isDocNote = item.type === 'DOCUMENT_NOTE';

    const getMessageStyle = () => {
      if (isClarification) return styles.clarificationBubble;
      if (isDocNote) return styles.docNoteBubble;
      return isOwnMessage ? styles.ownMessageBubble : styles.messageBubble;
    };

    return (
      <View style={[styles.messageContainer, isOwnMessage && styles.ownMessage]}>
        <View style={[styles.messageBubble, getMessageStyle()]}>
          {/* Message Type Badge */}
          {item.type !== 'GENERAL' && (
            <View style={styles.messageTypeBadge}>
              <Ionicons
                name={isClarification ? "alert-circle" : "document-text"}
                size={12}
                color={isOwnMessage || isClarification ? colors.text.inverse : colors.primary.DEFAULT}
              />
              <Text style={[
                styles.messageTypeText,
                (isOwnMessage || isClarification) && styles.ownMessageTypeText
              ]}>
                {item.type.replace('_', ' ')}
              </Text>
            </View>
          )}

          {/* Metadata Display */}
          {isClarification && item.metadata?.subject && (
            <Text style={[styles.subjectText, { color: colors.text.inverse }]}>
              Subject: {item.metadata.subject}
            </Text>
          )}

          {isDocNote && item.metadata?.documentId && (
            <Text style={[styles.subjectText, isOwnMessage && { color: colors.text.inverse }]}>
              Ref: {item.metadata.documentId}
            </Text>
          )}

          {!isOwnMessage && (
            <Text style={styles.senderName}>{item.sender.name}</Text>
          )}

          {item.content && (
            <Text style={[styles.messageText, isOwnMessage && styles.ownMessageText]}>
              {item.content}
            </Text>
          )}

          {hasAttachments && (
            <View style={styles.attachmentsContainer}>
              {item.attachments.map((attachment: any, index: number) => {
                const isImage = attachment.type?.startsWith('image/');
                return (
                  <TouchableOpacity
                    key={index}
                    style={styles.attachmentItem}
                    onPress={() => {
                      // Open attachment
                      if (isImage) {
                        // Show image preview
                        Alert.alert('Image', 'Preview functionality coming soon');
                      } else {
                        // Download/open document
                        Alert.alert('Document', 'Download functionality coming soon');
                      }
                    }}
                  >
                    {isImage ? (
                      <Image
                        source={{ uri: attachment.url }}
                        style={styles.attachmentImage}
                        resizeMode="cover"
                      />
                    ) : (
                      <View style={styles.attachmentIcon}>
                        <Ionicons name="document" size={24} color={isOwnMessage ? colors.text.inverse : colors.primary.DEFAULT} />
                        <Text
                          style={[
                            styles.attachmentName,
                            isOwnMessage && styles.ownAttachmentName,
                          ]}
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

          <View style={styles.messageFooter}>
            <Text style={[styles.messageTime, isOwnMessage && styles.ownMessageTime]}>
              {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </Text>
            {isOwnMessage && (
              <View style={styles.readReceipt}>
                <Ionicons
                  name={isRead ? 'checkmark-done' : 'checkmark'}
                  size={12}
                  color={isRead ? colors.status.success : colors.gray[400]}
                />
              </View>
            )}
          </View>
        </View>
      </View>
    );
  };

  useEffect(() => {
    // Scroll to bottom when new messages arrive
    if (data?.messages && data.messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [data?.messages?.length]);

  if (isLoading && !data) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
        <Text style={styles.loadingText}>Loading messages...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Ionicons name="alert-circle" size={48} color={colors.status.error} />
        <Text style={styles.error}>Error loading messages</Text>
        <TouchableOpacity style={styles.retryButton} onPress={onRefresh}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={90}
    >
      {/* Header with Search */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Messages</Text>
        <TouchableOpacity onPress={() => setShowSearch(!showSearch)}>
          <Ionicons
            name={showSearch ? 'close' : 'search'}
            size={24}
            color={colors.text.primary}
          />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      {showSearch && (
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color={colors.text.secondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search messages..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoFocus
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color={colors.text.secondary} />
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Typing Indicator */}
      {isTyping && (
        <View style={styles.typingIndicator}>
          <Text style={styles.typingText}>{user?.name || 'You'} is typing...</Text>
        </View>
      )}

      {/* Attachments Preview */}
      {attachments.length > 0 && (
        <ScrollView
          horizontal
          style={styles.attachmentsPreview}
          showsHorizontalScrollIndicator={false}
        >
          {attachments.map((attachment, index) => (
            <View key={index} style={styles.attachmentPreview}>
              {attachment.type?.startsWith('image/') ? (
                <Image source={{ uri: attachment.uri }} style={styles.attachmentPreviewImage} />
              ) : (
                <View style={styles.attachmentPreviewIcon}>
                  <Ionicons name="document" size={24} color={colors.primary.DEFAULT} />
                </View>
              )}
              <TouchableOpacity
                style={styles.removeAttachment}
                onPress={() => removeAttachment(index)}
              >
                <Ionicons name="close-circle" size={20} color={colors.status.error} />
              </TouchableOpacity>
              <Text style={styles.attachmentPreviewName} numberOfLines={1}>
                {attachment.name}
              </Text>
            </View>
          ))}
        </ScrollView>
      )}

      <FlatList
        ref={flatListRef}
        data={filteredMessages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.messagesList}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons
              name={searchQuery ? 'search-outline' : 'chatbubbles-outline'}
              size={64}
              color={colors.gray[300]}
            />
            <Text style={styles.emptyText}>
              {searchQuery ? 'No messages found' : 'No messages yet'}
            </Text>
          </View>
        }
      />

      <View style={styles.inputContainer}>
        <TouchableOpacity
          style={styles.attachButton}
          onPress={() => setShowAttachments(true)}
        >
          <Ionicons name="attach" size={24} color={colors.primary.DEFAULT} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.templateButton}
          onPress={() => setShowTemplates(true)}
        >
          <Ionicons name="chatbubble-ellipses" size={20} color={colors.primary.DEFAULT} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => setShowClarificationModal(true)}
        >
          <Ionicons name="help-circle" size={20} color={colors.status.warning} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => {
            setDocNoteId('Admission_Letter.pdf'); // Mock default docs selection
            setShowDocNoteModal(true);
          }}
        >
          <Ionicons name="document-text" size={20} color={colors.status.success} />
        </TouchableOpacity>

        <TextInput
          ref={inputRef}
          style={styles.input}
          placeholder="Type a message..."
          value={message}
          onChangeText={handleTyping}
          multiline
          maxLength={1000}
        />

        <TouchableOpacity
          style={[
            styles.sendButton,
            (!message.trim() && attachments.length === 0) && styles.sendButtonDisabled,
          ]}
          onPress={handleSend}
          disabled={(!message.trim() && attachments.length === 0) || sendMutation.isPending}
        >
          {sendMutation.isPending ? (
            <ActivityIndicator size="small" color={colors.text.inverse} />
          ) : (
            <Ionicons name="send" size={20} color={colors.text.inverse} />
          )}
        </TouchableOpacity>
      </View>

      {/* Templates Modal */}
      <Modal
        visible={showTemplates}
        transparent
        animationType="slide"
        onRequestClose={() => setShowTemplates(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Quick Replies</Text>
              <TouchableOpacity onPress={() => setShowTemplates(false)}>
                <Ionicons name="close" size={24} color={colors.text.secondary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.templatesList}>
              {MESSAGE_TEMPLATES.map((template) => (
                <TouchableOpacity
                  key={template.id}
                  style={styles.templateItem}
                  onPress={() => useTemplate(template)}
                >
                  <Text style={styles.templateText}>{template.text || 'Custom message...'}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Attachments Modal */}
      <Modal
        visible={showAttachments}
        transparent
        animationType="slide"
        onRequestClose={() => setShowAttachments(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Attach File</Text>
              <TouchableOpacity onPress={() => setShowAttachments(false)}>
                <Ionicons name="close" size={24} color={colors.text.secondary} />
              </TouchableOpacity>
            </View>
            <View style={styles.attachmentOptions}>
              <TouchableOpacity
                style={styles.attachmentOption}
                onPress={pickImage}
              >
                <Ionicons name="image" size={32} color={colors.primary.DEFAULT} />
                <Text style={styles.attachmentOptionText}>Photo</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.attachmentOption}
                onPress={pickDocument}
              >
                <Ionicons name="document" size={32} color={colors.primary.DEFAULT} />
                <Text style={styles.attachmentOptionText}>Document</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Clarification Modal */}
      <Modal
        visible={showClarificationModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowClarificationModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Request Clarification</Text>
              <TouchableOpacity onPress={() => setShowClarificationModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.secondary} />
              </TouchableOpacity>
            </View>
            <View style={styles.modalBody}>
              <Text style={styles.inputLabel}>Subject</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="e.g., Missing Diagnosis Report"
                value={clarificationSubject}
                onChangeText={setClarificationSubject}
              />
              <Text style={styles.inputLabel}>Details</Text>
              <TextInput
                style={[styles.modalInput, styles.textArea]}
                placeholder="Describe what needs clarification..."
                value={clarificationDetails}
                onChangeText={setClarificationDetails}
                multiline
                numberOfLines={4}
              />
              <TouchableOpacity
                style={[styles.modalButtonPrimary, !clarificationSubject || !clarificationDetails ? styles.buttonDisabled : {}]}
                onPress={handleSendClarification}
                disabled={!clarificationSubject || !clarificationDetails}
              >
                <Text style={styles.modalButtonText}>Send Request</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Document Note Modal */}
      <Modal
        visible={showDocNoteModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowDocNoteModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Document Note</Text>
              <TouchableOpacity onPress={() => setShowDocNoteModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.secondary} />
              </TouchableOpacity>
            </View>
            <View style={styles.modalBody}>
              <Text style={styles.inputLabel}>Document Reference</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="Select Document..."
                value={docNoteId}
                onChangeText={setDocNoteId}
              />
              <Text style={styles.inputLabel}>Note</Text>
              <TextInput
                style={[styles.modalInput, styles.textArea]}
                placeholder="Add your note here..."
                value={docNoteContent}
                onChangeText={setDocNoteContent}
                multiline
                numberOfLines={4}
              />
              <TouchableOpacity
                style={[styles.modalButtonPrimary, !docNoteId || !docNoteContent ? styles.buttonDisabled : {}]}
                onPress={handleSendDocNote}
                disabled={!docNoteId || !docNoteContent}
              >
                <Text style={styles.modalButtonText}>Add Note</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.secondary,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.md,
  },
  loadingText: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    marginTop: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.base,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
    ...shadows.sm,
  },
  headerTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.base,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
    gap: spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
  },
  typingIndicator: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.xs,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  typingText: {
    fontSize: typography.fontSize.sm,
    fontStyle: 'italic',
    color: colors.text.secondary,
  },
  attachmentsPreview: {
    maxHeight: 100,
    padding: spacing.sm,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  attachmentPreview: {
    width: 80,
    height: 80,
    marginRight: spacing.sm,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: colors.background.secondary,
    position: 'relative',
  },
  attachmentPreviewImage: {
    width: '100%',
    height: '100%',
  },
  attachmentPreviewIcon: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeAttachment: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: colors.background.primary,
    borderRadius: 10,
  },
  attachmentPreviewName: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  messagesList: {
    padding: spacing.base,
  },
  messageContainer: {
    marginBottom: spacing.sm,
    alignItems: 'flex-start',
  },
  ownMessage: {
    alignItems: 'flex-end',
  },
  messageBubble: {
    maxWidth: '75%',
    backgroundColor: colors.background.primary,
    padding: spacing.md,
    borderRadius: 16,
    borderBottomLeftRadius: 4,
    ...shadows.sm,
  },
  ownMessageBubble: {
    backgroundColor: colors.primary.DEFAULT,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 4,
  },
  clarificationBubble: {
    backgroundColor: colors.status.error, // Red for high urgency/clarification
    borderBottomLeftRadius: 4,
  },
  docNoteBubble: {
    backgroundColor: colors.status.success, // Green for valid info
    borderBottomLeftRadius: 4,
  },
  messageTypeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    opacity: 0.9,
    gap: 4,
  },
  messageTypeText: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    color: colors.text.primary,
  },
  ownMessageTypeText: {
    color: colors.text.inverse,
  },
  subjectText: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 4,
    color: colors.text.primary,
  },
  senderName: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
  },
  messageText: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  ownMessageText: {
    color: colors.text.inverse,
  },
  attachmentsContainer: {
    marginTop: spacing.xs,
    gap: spacing.xs,
  },
  attachmentItem: {
    marginTop: spacing.xs,
  },
  attachmentImage: {
    width: 200,
    height: 200,
    borderRadius: 8,
  },
  attachmentIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.sm,
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
  },
  attachmentName: {
    fontSize: typography.fontSize.sm,
    color: colors.text.primary,
    flex: 1,
  },
  ownAttachmentName: {
    color: colors.text.inverse,
  },
  messageFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  messageTime: {
    fontSize: typography.fontSize.xs,
    color: colors.text.tertiary,
  },
  ownMessageTime: {
    color: 'rgba(255, 255, 255, 0.7)',
  },
  readReceipt: {
    marginLeft: spacing.xs,
  },
  inputContainer: {
    flexDirection: 'row',
    padding: spacing.base,
    backgroundColor: colors.background.primary,
    borderTopWidth: 1,
    borderTopColor: colors.border.light,
    alignItems: 'flex-end',
    gap: spacing.sm,
  },
  attachButton: {
    padding: spacing.xs,
  },
  templateButton: {
    padding: spacing.xs,
  },
  actionButton: {
    padding: spacing.xs,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    borderRadius: 20,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    maxHeight: 100,
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    backgroundColor: colors.background.secondary,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary.DEFAULT,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing['3xl'],
  },
  emptyText: {
    fontSize: typography.fontSize.md,
    color: colors.text.tertiary,
    marginTop: spacing.base,
  },
  error: {
    color: colors.status.error,
    fontSize: typography.fontSize.md,
    marginTop: spacing.md,
  },
  retryButton: {
    marginTop: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    backgroundColor: colors.primary.DEFAULT,
    borderRadius: 8,
  },
  retryText: {
    color: colors.text.inverse,
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.background.primary,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
    ...shadows.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  modalTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
  },
  modalBody: {
    padding: spacing.base,
  },
  inputLabel: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
    marginTop: spacing.sm,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
    borderRadius: 8,
    padding: spacing.sm,
    fontSize: typography.fontSize.base,
    backgroundColor: colors.background.secondary,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  modalButtonPrimary: {
    backgroundColor: colors.primary.DEFAULT,
    padding: spacing.md,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  modalButtonText: {
    color: colors.text.inverse,
    fontWeight: 'bold',
    fontSize: typography.fontSize.base,
  },
  channelWarning: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary.DEFAULT + '15',
    padding: spacing.xs,
    gap: spacing.xs,
  },
  warningText: {
    fontSize: typography.fontSize.xs,
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.medium,
  },
  templatesList: {
    padding: spacing.base,
  },
  templateItem: {
    padding: spacing.md,
    backgroundColor: colors.background.secondary,
    borderRadius: 8,
    marginBottom: spacing.sm,
  },
  templateText: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
  },
  attachmentOptions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: spacing.xl,
    gap: spacing.xl,
  },
  attachmentOption: {
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.xl,
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    minWidth: 120,
  },
  attachmentOptionText: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    fontWeight: typography.fontWeight.medium,
  },
});
