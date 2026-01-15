/**
 * Patient App - Support & Messages Screen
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
  SafeAreaView
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { messagesService } from '@services/api/messages';
import { useAuthStore } from '@store/authStore';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';

import QuickActions from '@components/support/QuickActions';
import EmergencyButton from '@components/support/EmergencyButton';

export default function CaseMessagesScreen() {
  const { id: caseId } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);
  const [message, setMessage] = useState('');

  const { data, isLoading, error } = useQuery({
    queryKey: ['case-messages', caseId],
    queryFn: () => messagesService.getByCaseId(caseId!),
    enabled: !!caseId,
  });

  const sendMutation = useMutation({
    mutationFn: (content: string) => messagesService.send(caseId!, { content }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['case-messages', caseId] });
      setMessage('');
    },
    onError: (error: any) => {
      console.error('Error sending message:', error);
    },
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await queryClient.refetchQueries({ queryKey: ['case-messages', caseId] });
    setRefreshing(false);
  };

  const handleSend = (content: string) => {
    if (!content.trim()) return;
    sendMutation.mutate(content.trim());
  };

  // Mock messages for display if empty
  const messages = data?.messages || [
    {
      id: '1',
      content: 'Hello! I am Sarah, your Case Manager. I will be coordinating your entire journey.',
      sender: { id: 'admin', name: 'Sarah Wilson', role: 'CASE_MANAGER' },
      createdAt: new Date(Date.now() - 86400000).toISOString()
    }
  ];

  const renderMessage = ({ item }: { item: any }) => {
    const isOwn = item.sender.id === user?.id; // Assuming user.id is correct, for mock it might fail so default to false
    const isCaseManager = item.sender.role === 'CASE_MANAGER';

    return (
      <View
        style={[
          styles.messageContainer,
          isOwn ? styles.ownMessage : styles.otherMessage,
        ]}
      >
        {!isOwn && (
          <View style={styles.senderInfo}>
            <Text style={styles.senderName}>{item.sender.name}</Text>
            {isCaseManager && <Ionicons name="shield-checkmark" size={12} color="#059669" style={{ marginLeft: 4 }} />}
          </View>
        )}
        <Text style={[styles.messageText, isOwn && styles.ownMessageText]}>
          {item.content}
        </Text>
        <Text style={[styles.messageTime, isOwn && styles.ownMessageTime]}>
          {new Date(item.createdAt).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </Text>
      </View>
    );
  };

  if (isLoading && !data && messages.length === 0) {
    return (
      <View style={styles.center}>
        <Text>Loading conversations...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header Banner */}
      <View style={styles.banner}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>SW</Text>
        </View>
        <View>
          <Text style={styles.bannerTitle}>Sarah Wilson</Text>
          <Text style={styles.bannerSubtitle}>Your Dedicated Case Manager</Text>
        </View>
        <Ionicons name="information-circle-outline" size={24} color="#666" style={{ marginLeft: 'auto' }} />
      </View>

      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <FlatList
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item: any) => item.id}
          contentContainerStyle={styles.messagesList}
          // inverted // Inverted often causes issues with mock data order if not handled perfectly, removing for now or ensure data is reverse sorted
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        />

        {/* SOS Button */}
        <EmergencyButton />

        {/* Quick Actions */}
        <QuickActions onActionSelect={(msg) => handleSend(msg)} />

        {/* Input Area */}
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Type a message..."
            value={message}
            onChangeText={setMessage}
            multiline
            maxLength={1000}
          />
          <TouchableOpacity
            style={[styles.sendButton, !message.trim() && styles.sendButtonDisabled]}
            onPress={() => {
              handleSend(message);
              setMessage('');
            }}
            disabled={!message.trim() || sendMutation.isPending}
          >
            <Ionicons
              name="send"
              size={20}
              color={message.trim() ? '#fff' : '#999'}
            />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  keyboardContainer: {
    flex: 1,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    gap: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#eff6ff',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  avatarText: {
    color: '#007AFF',
    fontWeight: '700',
  },
  bannerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  bannerSubtitle: {
    fontSize: 12,
    color: '#666',
  },
  messagesList: {
    padding: 16,
    paddingBottom: 24,
  },
  messageContainer: {
    marginBottom: 12,
    maxWidth: '80%',
  },
  ownMessage: {
    alignSelf: 'flex-end',
    backgroundColor: '#007AFF',
    borderRadius: 16,
    borderBottomRightRadius: 4,
    padding: 12,
  },
  otherMessage: {
    alignSelf: 'flex-start',
    backgroundColor: '#fff',
    borderRadius: 16,
    borderBottomLeftRadius: 4,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  senderInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  senderName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
  },
  messageText: {
    fontSize: 15,
    color: '#333',
    lineHeight: 20,
  },
  ownMessageText: {
    color: '#fff',
  },
  messageTime: {
    fontSize: 10,
    color: '#999',
    marginTop: 4,
  },
  ownMessageTime: {
    color: 'rgba(255, 255, 255, 0.8)',
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
    alignItems: 'flex-end',
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    maxHeight: 100,
    fontSize: 15,
    marginRight: 8,
    backgroundColor: '#f9fafb',
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#ddd',
  },
});
