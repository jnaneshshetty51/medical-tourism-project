/**
 * Patient App - Notifications Screen
 */

import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationsService, Notification } from '@services/api/notifications';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { useRouter } from 'expo-router';

export default function NotificationsScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');

  const { data, isLoading, error } = useQuery({
    queryKey: ['patient-notifications', filter],
    queryFn: () =>
      notificationsService.getAll({
        read: filter === 'all' ? undefined : filter === 'read',
      }),
  });

  const markAsReadMutation = useMutation({
    mutationFn: (ids: string[]) => notificationsService.markAsRead(ids),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patient-notifications'] });
    },
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await queryClient.refetchQueries({ queryKey: ['patient-notifications'] });
    setRefreshing(false);
  };

  const handleCreateCaseCheck = (link?: string) => {
    // Simple check to ensure we have a valid route to push
    // In a real app we might validate or clean the link string
    if (link?.startsWith('/(tabs)')) {
      // @ts-ignore
      router.push(link);
    }
  }

  const handleNotificationPress = (item: Notification) => {
    if (!item.read) {
      markAsReadMutation.mutate([item.id]);
    }
    if (item.link) {
      handleCreateCaseCheck(item.link);
    }
  };

  const handleMarkAllAsRead = () => {
    const unreadIds =
      data?.notifications
        ?.filter((n: Notification) => !n.read)
        .map((n: Notification) => n.id) || [];
    if (unreadIds.length > 0) {
      markAsReadMutation.mutate(unreadIds);
    }
  };

  const getNotificationIcon = (type: string): any => {
    const icons: Record<string, string> = {
      CASE_UPDATE: 'folder-open',
      QUOTE_RECEIVED: 'document-text',
      APPOINTMENT: 'calendar',
      MESSAGE: 'chatbubbles',
      PAYMENT: 'card',
      DOCUMENT: 'cloud-upload',
      OPINION: 'medical',
      TRAVEL: 'airplane',
      FOLLOWUP: 'alarm',
    };
    return icons[type] || 'notifications';
  };

  const getPriorityColor = (priority: string): string => {
    const colors: Record<string, string> = {
      HIGH: '#ff3b30',
      MEDIUM: '#FF9500',
      LOW: '#007AFF',
    };
    return colors[priority] || '#8E8E93';
  };

  const renderNotification = ({ item }: { item: Notification }) => (
    <TouchableOpacity
      style={[styles.notificationCard, !item.read && styles.unreadCard]}
      onPress={() => handleNotificationPress(item)}
    >
      <View style={styles.notificationHeader}>
        <View
          style={[
            styles.iconContainer,
            { backgroundColor: getPriorityColor(item.priority) },
          ]}
        >
          <Ionicons
            name={getNotificationIcon(item.type) as any}
            size={20}
            color="#fff"
          />
        </View>
        <View style={styles.notificationContent}>
          <Text style={[styles.notificationTitle, !item.read && styles.unreadTitle]}>
            {item.title}
          </Text>
          <Text style={styles.notificationMessage}>{item.message}</Text>

          <View style={styles.notificationFooter}>
            <Text style={styles.notificationTime}>
              {new Date(item.createdAt).toLocaleDateString()}
            </Text>

            {/* Channel Indicators */}
            <View style={styles.channelsContainer}>
              {item.channels.includes('EMAIL') && (
                <Ionicons name="mail" size={12} color="#666" style={{ marginLeft: 4 }} />
              )}
              {item.channels.includes('WHATSAPP') && (
                <MaterialCommunityIcons name="whatsapp" size={12} color="#25D366" style={{ marginLeft: 4 }} />
              )}
            </View>
          </View>
        </View>
        {!item.read && <View style={styles.unreadDot} />}
      </View>
    </TouchableOpacity>
  );

  if (isLoading && !data) {
    return (
      <View style={styles.center}>
        <Text>Loading notifications...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Error loading notifications</Text>
      </View>
    );
  }

  const unreadCount = data?.notifications?.filter((n: Notification) => !n.read).length || 0;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Notifications</Text>
        {unreadCount > 0 && (
          <TouchableOpacity onPress={handleMarkAllAsRead}>
            <Text style={styles.markAllText}>Mark all as read</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.filters}>
        {(['all', 'unread', 'read'] as const).map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.filterButton, filter === f && styles.filterButtonActive]}
            onPress={() => setFilter(f)}
          >
            <Text
              style={[styles.filterText, filter === f && styles.filterTextActive]}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={data?.notifications || []}
        renderItem={renderNotification}
        keyExtractor={(item: any) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="notifications-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>No notifications</Text>
          </View>
        }
      />
    </View>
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
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  markAllText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '600',
  },
  filters: {
    flexDirection: 'row',
    padding: 16,
    gap: 8,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
  },
  filterButtonActive: {
    backgroundColor: '#007AFF',
  },
  filterText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  filterTextActive: {
    color: '#fff',
  },
  list: {
    padding: 16,
  },
  notificationCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  unreadCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF',
  },
  notificationHeader: {
    flexDirection: 'row',
    gap: 12,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationContent: {
    flex: 1,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  unreadTitle: {
    fontWeight: 'bold',
  },
  notificationMessage: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  notificationFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  notificationTime: {
    fontSize: 12,
    color: '#999',
  },
  channelsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#007AFF',
    marginTop: 6,
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
    marginTop: 16,
  },
  error: {
    color: '#ff3b30',
    fontSize: 16,
  },
});
