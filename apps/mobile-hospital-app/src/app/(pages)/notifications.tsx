/**
 * Hospital App - Notifications Screen
 * Enhanced with type filtering, mark as unread, delete, and notification settings
 */

import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
  Modal,
  ScrollView,
  Switch,
  ActivityIndicator,
} from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationsService } from '../../services/api/notifications';
import { settingsService } from '../../services/api/settings';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { colors, spacing, typography, shadows } from '../../theme';

// Notification types
const NOTIFICATION_TYPES = [
  { value: 'all', label: 'All Types', icon: 'notifications' },
  { value: 'CASE_UPDATE', label: 'Case Updates', icon: 'folder' },
  { value: 'QUOTE_RECEIVED', label: 'Quotes', icon: 'document-text' },
  { value: 'APPOINTMENT', label: 'Appointments', icon: 'calendar' },
  { value: 'MESSAGE', label: 'Messages', icon: 'chatbubbles' },
  { value: 'PAYMENT', label: 'Payments', icon: 'cash' },
];

export default function NotificationsScreen() {
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [showTypeFilter, setShowTypeFilter] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState<string | null>(null);
  const [showActionsMenu, setShowActionsMenu] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['hospital-notifications', filter, typeFilter],
    queryFn: () =>
      notificationsService.getAll({
        read: filter === 'all' ? undefined : filter === 'read',
        type: typeFilter === 'all' ? undefined : typeFilter,
      }),
  });

  const { data: preferencesData } = useQuery({
    queryKey: ['notification-preferences'],
    queryFn: () => settingsService.getNotificationPreferences(),
    enabled: showSettingsModal,
  });

  const markAsReadMutation = useMutation({
    mutationFn: (ids: string[]) => notificationsService.markAsRead(ids, true),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hospital-notifications'] });
      setSelectedIds(new Set());
      setSelectionMode(false);
    },
  });

  const markAsUnreadMutation = useMutation({
    mutationFn: (ids: string[]) => notificationsService.markAsRead(ids, false),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hospital-notifications'] });
      setSelectedIds(new Set());
      setSelectionMode(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (ids: string[]) => notificationsService.delete(ids),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hospital-notifications'] });
      setSelectedIds(new Set());
      setSelectionMode(false);
      Alert.alert('Success', 'Notifications deleted successfully');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to delete notifications');
    },
  });

  const updatePreferencesMutation = useMutation({
    mutationFn: (data: any) => settingsService.updateNotificationPreferences(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notification-preferences'] });
      Alert.alert('Success', 'Notification preferences updated');
    },
    onError: (error: any) => {
      Alert.alert('Error', error.message || 'Failed to update preferences');
    },
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleMarkAsRead = (id: string) => {
    markAsReadMutation.mutate([id]);
  };

  const handleMarkAsUnread = (id: string) => {
    markAsUnreadMutation.mutate([id]);
  };

  const handleDelete = (id: string) => {
    Alert.alert('Delete Notification', 'Are you sure you want to delete this notification?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => deleteMutation.mutate([id]),
      },
    ]);
  };

  const handleMarkAllAsRead = () => {
    const unreadIds = data?.notifications?.filter((n) => !n.read).map((n) => n.id) || [];
    if (unreadIds.length > 0) {
      markAsReadMutation.mutate(unreadIds);
    }
  };

  const handleBulkAction = (action: 'read' | 'unread' | 'delete') => {
    if (selectedIds.size === 0) {
      Alert.alert('No Selection', 'Please select notifications first');
      return;
    }

    const ids = Array.from(selectedIds);
    if (action === 'delete') {
      Alert.alert('Delete Notifications', `Delete ${ids.length} notification(s)?`, [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteMutation.mutate(ids),
        },
      ]);
    } else if (action === 'read') {
      markAsReadMutation.mutate(ids);
    } else {
      markAsUnreadMutation.mutate(ids);
    }
  };

  const toggleSelection = (id: string) => {
    const newSelection = new Set(selectedIds);
    if (newSelection.has(id)) {
      newSelection.delete(id);
    } else {
      newSelection.add(id);
    }
    setSelectedIds(newSelection);
    if (newSelection.size === 0) {
      setSelectionMode(false);
    }
  };

  const renderNotification = ({ item }: { item: any }) => {
    const isSelected = selectedIds.has(item.id);

    return (
      <TouchableOpacity
        style={[
          styles.notificationCard,
          !item.read && styles.unreadCard,
          isSelected && styles.selectedCard,
        ]}
        onPress={() => {
          if (selectionMode) {
            toggleSelection(item.id);
          } else if (!item.read) {
            handleMarkAsRead(item.id);
          }
        }}
        onLongPress={() => {
          setSelectionMode(true);
          toggleSelection(item.id);
        }}
      >
        {selectionMode && (
          <TouchableOpacity
            style={styles.checkbox}
            onPress={() => toggleSelection(item.id)}
          >
            <Ionicons
              name={isSelected ? 'checkbox' : 'square-outline'}
              size={24}
              color={isSelected ? colors.primary.DEFAULT : colors.text.secondary}
            />
          </TouchableOpacity>
        )}
        <View style={styles.notificationHeader}>
          <View
            style={[
              styles.iconContainer,
              { backgroundColor: getPriorityColor(item.priority) },
            ]}
          >
            <Ionicons name={getNotificationIcon(item.type) as any} size={20} color="#fff" />
          </View>
          <View style={styles.notificationContent}>
            <Text style={[styles.notificationTitle, !item.read && styles.unreadTitle]}>
              {item.title}
            </Text>
            <Text style={styles.notificationMessage}>{item.message}</Text>
            <View style={styles.notificationFooter}>
              <Text style={styles.notificationTime}>
                {new Date(item.createdAt).toLocaleDateString()} at{' '}
                {new Date(item.createdAt).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </Text>
              {item.priority === 'HIGH' && (
                <View style={styles.priorityBadge}>
                  <Text style={styles.priorityText}>High</Text>
                </View>
              )}
            </View>
          </View>
          {!item.read && !selectionMode && <View style={styles.unreadDot} />}
          {!selectionMode && (
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => {
                setSelectedNotification(item.id);
                setShowActionsMenu(true);
              }}
            >
              <Ionicons name="ellipsis-vertical" size={20} color={colors.text.secondary} />
            </TouchableOpacity>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  if (isLoading && !data) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Error loading notifications</Text>
        <TouchableOpacity onPress={() => refetch()} style={styles.retryButton}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const unreadCount = data?.notifications?.filter((n) => !n.read).length || 0;
  const preferences = preferencesData?.preferences;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Notifications</Text>
        <View style={styles.headerActions}>
          {!selectionMode && unreadCount > 0 && (
            <TouchableOpacity onPress={handleMarkAllAsRead}>
              <Text style={styles.markAllText}>Mark all as read</Text>
            </TouchableOpacity>
          )}
          {!selectionMode && (
            <TouchableOpacity onPress={() => setShowSettingsModal(true)}>
              <Ionicons name="settings-outline" size={24} color={colors.primary.DEFAULT} />
            </TouchableOpacity>
          )}
          {selectionMode && (
            <TouchableOpacity onPress={() => {
              setSelectionMode(false);
              setSelectedIds(new Set());
            }}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {selectionMode && (
        <View style={styles.bulkActions}>
          <Text style={styles.selectionCount}>{selectedIds.size} selected</Text>
          <View style={styles.bulkActionButtons}>
            <TouchableOpacity
              style={styles.bulkActionButton}
              onPress={() => handleBulkAction('read')}
            >
              <Ionicons name="checkmark-circle" size={20} color={colors.primary.DEFAULT} />
              <Text style={styles.bulkActionText}>Mark Read</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.bulkActionButton}
              onPress={() => handleBulkAction('unread')}
            >
              <Ionicons name="mail-unread" size={20} color={colors.primary.DEFAULT} />
              <Text style={styles.bulkActionText}>Mark Unread</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.bulkActionButton, styles.deleteButton]}
              onPress={() => handleBulkAction('delete')}
            >
              <Ionicons name="trash" size={20} color={colors.status.error} />
              <Text style={[styles.bulkActionText, styles.deleteText]}>Delete</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <View style={styles.filters}>
        <View style={styles.filterRow}>
          {(['all', 'unread', 'read'] as const).map((f) => (
            <TouchableOpacity
              key={f}
              style={[styles.filterButton, filter === f && styles.filterButtonActive]}
              onPress={() => setFilter(f)}
            >
              <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <TouchableOpacity
          style={[styles.typeFilterButton, typeFilter !== 'all' && styles.typeFilterButtonActive]}
          onPress={() => setShowTypeFilter(true)}
        >
          <Ionicons name="filter" size={16} color={typeFilter !== 'all' ? '#fff' : '#666'} />
          <Text
            style={[
              styles.typeFilterText,
              typeFilter !== 'all' && styles.typeFilterTextActive,
            ]}
          >
            {NOTIFICATION_TYPES.find((t) => t.value === typeFilter)?.label || 'All Types'}
          </Text>
          <Ionicons name="chevron-down" size={16} color={typeFilter !== 'all' ? '#fff' : '#666'} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={data?.notifications || []}
        renderItem={renderNotification}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="notifications-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>No notifications</Text>
          </View>
        }
      />

      {/* Action Menu Modal */}
      <Modal
        visible={showActionsMenu}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowActionsMenu(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowActionsMenu(false)}
        >
          <View style={styles.actionMenu}>
            <TouchableOpacity
              style={styles.actionMenuItem}
              onPress={() => {
                if (selectedNotification) {
                  const notification = data?.notifications?.find((n) => n.id === selectedNotification);
                  if (notification?.read) {
                    handleMarkAsUnread(selectedNotification);
                  } else {
                    handleMarkAsRead(selectedNotification);
                  }
                }
                setShowActionsMenu(false);
              }}
            >
              <Ionicons
                name={
                  data?.notifications?.find((n) => n.id === selectedNotification)?.read
                    ? 'mail-unread'
                    : 'mail'
                }
                size={20}
                color={colors.text.primary}
              />
              <Text style={styles.actionMenuText}>
                {data?.notifications?.find((n) => n.id === selectedNotification)?.read
                  ? 'Mark as Unread'
                  : 'Mark as Read'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionMenuItem, styles.deleteMenuItem]}
              onPress={() => {
                if (selectedNotification) {
                  handleDelete(selectedNotification);
                }
                setShowActionsMenu(false);
              }}
            >
              <Ionicons name="trash" size={20} color={colors.status.error} />
              <Text style={[styles.actionMenuText, styles.deleteMenuText]}>Delete</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Type Filter Modal */}
      <Modal
        visible={showTypeFilter}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowTypeFilter(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filter by Type</Text>
              <TouchableOpacity onPress={() => setShowTypeFilter(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody}>
              {NOTIFICATION_TYPES.map((type) => (
                <TouchableOpacity
                  key={type.value}
                  style={[
                    styles.typeOption,
                    typeFilter === type.value && styles.typeOptionSelected,
                  ]}
                  onPress={() => {
                    setTypeFilter(type.value);
                    setShowTypeFilter(false);
                  }}
                >
                  <Ionicons
                    name={type.icon as any}
                    size={20}
                    color={typeFilter === type.value ? colors.primary.DEFAULT : colors.text.secondary}
                  />
                  <Text
                    style={[
                      styles.typeOptionText,
                      typeFilter === type.value && styles.typeOptionTextSelected,
                    ]}
                  >
                    {type.label}
                  </Text>
                  {typeFilter === type.value && (
                    <Ionicons name="checkmark" size={20} color={colors.primary.DEFAULT} />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Notification Settings Modal */}
      <Modal
        visible={showSettingsModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowSettingsModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Notification Settings</Text>
              <TouchableOpacity onPress={() => setShowSettingsModal(false)}>
                <Ionicons name="close" size={24} color={colors.text.primary} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody}>
              {preferences && (
                <>
                  <View style={styles.settingsSection}>
                    <Text style={styles.settingsSectionTitle}>Notification Channels</Text>
                    <View style={styles.settingRow}>
                      <Text style={styles.settingLabel}>Push Notifications</Text>
                      <Switch
                        value={preferences.pushEnabled}
                        onValueChange={(value) =>
                          updatePreferencesMutation.mutate({ pushEnabled: value })
                        }
                      />
                    </View>
                    <View style={styles.settingRow}>
                      <Text style={styles.settingLabel}>Email Notifications</Text>
                      <Switch
                        value={preferences.emailEnabled}
                        onValueChange={(value) =>
                          updatePreferencesMutation.mutate({ emailEnabled: value })
                        }
                      />
                    </View>
                    <View style={styles.settingRow}>
                      <Text style={styles.settingLabel}>SMS Notifications</Text>
                      <Switch
                        value={preferences.smsEnabled}
                        onValueChange={(value) =>
                          updatePreferencesMutation.mutate({ smsEnabled: value })
                        }
                      />
                    </View>
                    <View style={styles.settingRow}>
                      <Text style={styles.settingLabel}>In-App Notifications</Text>
                      <Switch
                        value={preferences.inAppEnabled}
                        onValueChange={(value) =>
                          updatePreferencesMutation.mutate({ inAppEnabled: value })
                        }
                      />
                    </View>
                  </View>

                  <View style={styles.settingsSection}>
                    <Text style={styles.settingsSectionTitle}>Notification Types</Text>
                    <View style={styles.settingRow}>
                      <Text style={styles.settingLabel}>Case Assignments</Text>
                      <Switch
                        value={preferences.caseAssignment}
                        onValueChange={(value) =>
                          updatePreferencesMutation.mutate({ caseAssignment: value })
                        }
                      />
                    </View>
                    <View style={styles.settingRow}>
                      <Text style={styles.settingLabel}>Quote Accepted</Text>
                      <Switch
                        value={preferences.quoteAccepted}
                        onValueChange={(value) =>
                          updatePreferencesMutation.mutate({ quoteAccepted: value })
                        }
                      />
                    </View>
                    <View style={styles.settingRow}>
                      <Text style={styles.settingLabel}>Payment Received</Text>
                      <Switch
                        value={preferences.paymentReceived}
                        onValueChange={(value) =>
                          updatePreferencesMutation.mutate({ paymentReceived: value })
                        }
                      />
                    </View>
                    <View style={styles.settingRow}>
                      <Text style={styles.settingLabel}>Appointment Reminders</Text>
                      <Switch
                        value={preferences.appointmentReminder}
                        onValueChange={(value) =>
                          updatePreferencesMutation.mutate({ appointmentReminder: value })
                        }
                      />
                    </View>
                    <View style={styles.settingRow}>
                      <Text style={styles.settingLabel}>Urgent Messages</Text>
                      <Switch
                        value={preferences.urgentMessage}
                        onValueChange={(value) =>
                          updatePreferencesMutation.mutate({ urgentMessage: value })
                        }
                      />
                    </View>
                  </View>

                  <View style={styles.settingsSection}>
                    <Text style={styles.settingsSectionTitle}>Preferences</Text>
                    <View style={styles.settingRow}>
                      <Text style={styles.settingLabel}>Sound Enabled</Text>
                      <Switch
                        value={preferences.soundEnabled}
                        onValueChange={(value) =>
                          updatePreferencesMutation.mutate({ soundEnabled: value })
                        }
                      />
                    </View>
                    <View style={styles.settingRow}>
                      <Text style={styles.settingLabel}>Daily Digest</Text>
                      <Switch
                        value={preferences.dailyDigest}
                        onValueChange={(value) =>
                          updatePreferencesMutation.mutate({ dailyDigest: value })
                        }
                      />
                    </View>
                    <View style={styles.settingRow}>
                      <Text style={styles.settingLabel}>Weekly Digest</Text>
                      <Switch
                        value={preferences.weeklyDigest}
                        onValueChange={(value) =>
                          updatePreferencesMutation.mutate({ weeklyDigest: value })
                        }
                      />
                    </View>
                  </View>
                </>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function getNotificationIcon(type: string): keyof typeof Ionicons.glyphMap {
  const icons: Record<string, keyof typeof Ionicons.glyphMap> = {
    CASE_UPDATE: 'folder',
    QUOTE_RECEIVED: 'document-text',
    APPOINTMENT: 'calendar',
    MESSAGE: 'chatbubbles',
    PAYMENT: 'cash',
  };
  return icons[type] || 'notifications';
}

function getPriorityColor(priority: string): string {
  const priorityColors: Record<string, string> = {
    HIGH: colors.status.error,
    MEDIUM: colors.status.warning,
    LOW: colors.status.info,
  };
  return priorityColors[priority] || colors.gray[400];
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
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.base,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  title: {
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.base,
  },
  markAllText: {
    fontSize: typography.fontSize.sm,
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.semibold,
  },
  cancelText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
  },
  bulkActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.base,
    backgroundColor: colors.primary.subtle,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  selectionCount: {
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
  },
  bulkActionButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  bulkActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    backgroundColor: colors.background.primary,
    borderRadius: 8,
  },
  deleteButton: {
    backgroundColor: colors.status.error + '20',
  },
  bulkActionText: {
    fontSize: typography.fontSize.sm,
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.medium,
  },
  deleteText: {
    color: colors.status.error,
  },
  filters: {
    padding: spacing.base,
    backgroundColor: colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
    gap: spacing.sm,
  },
  filterRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  filterButton: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    backgroundColor: colors.background.secondary,
  },
  filterButtonActive: {
    backgroundColor: colors.primary.DEFAULT,
  },
  filterText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
  },
  filterTextActive: {
    color: '#fff',
  },
  typeFilterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: 8,
    backgroundColor: colors.background.secondary,
    borderWidth: 1,
    borderColor: colors.border.light,
    alignSelf: 'flex-start',
  },
  typeFilterButtonActive: {
    backgroundColor: colors.primary.DEFAULT,
    borderColor: colors.primary.DEFAULT,
  },
  typeFilterText: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    fontWeight: typography.fontWeight.medium,
  },
  typeFilterTextActive: {
    color: '#fff',
  },
  list: {
    padding: spacing.base,
  },
  notificationCard: {
    backgroundColor: colors.background.primary,
    padding: spacing.base,
    borderRadius: 12,
    marginBottom: spacing.sm,
    ...shadows.sm,
  },
  unreadCard: {
    borderLeftWidth: 4,
    borderLeftColor: colors.primary.DEFAULT,
  },
  selectedCard: {
    backgroundColor: colors.primary.subtle,
    borderWidth: 2,
    borderColor: colors.primary.DEFAULT,
  },
  notificationHeader: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  checkbox: {
    marginRight: spacing.sm,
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
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  unreadTitle: {
    fontWeight: typography.fontWeight.bold,
  },
  notificationMessage: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: spacing.sm,
  },
  notificationFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  notificationTime: {
    fontSize: typography.fontSize.xs,
    color: colors.text.secondary,
  },
  priorityBadge: {
    backgroundColor: colors.status.error,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 8,
  },
  priorityText: {
    fontSize: typography.fontSize.xs,
    color: '#fff',
    fontWeight: typography.fontWeight.semibold,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary.DEFAULT,
    marginTop: spacing.xs,
  },
  actionButton: {
    padding: spacing.xs,
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing['3xl'],
  },
  emptyText: {
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    marginTop: spacing.base,
  },
  error: {
    color: colors.status.error,
    fontSize: typography.fontSize.md,
    marginBottom: spacing.base,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: colors.primary.DEFAULT,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: 8,
  },
  retryText: {
    color: '#fff',
    fontSize: typography.fontSize.base,
    fontWeight: typography.fontWeight.semibold,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.background.primary,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  modalTitle: {
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  modalBody: {
    padding: spacing.base,
  },
  actionMenu: {
    backgroundColor: colors.background.primary,
    borderRadius: 12,
    padding: spacing.sm,
    margin: spacing.base,
    ...shadows.lg,
  },
  actionMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.base,
    padding: spacing.base,
    borderRadius: 8,
  },
  deleteMenuItem: {
    backgroundColor: colors.status.error + '10',
  },
  actionMenuText: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    fontWeight: typography.fontWeight.medium,
  },
  deleteMenuText: {
    color: colors.status.error,
  },
  typeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.base,
    padding: spacing.base,
    backgroundColor: colors.background.secondary,
    borderRadius: 12,
    marginBottom: spacing.sm,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  typeOptionSelected: {
    borderColor: colors.primary.DEFAULT,
    backgroundColor: colors.primary.subtle,
  },
  typeOptionText: {
    flex: 1,
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
  },
  typeOptionTextSelected: {
    color: colors.primary.DEFAULT,
    fontWeight: typography.fontWeight.semibold,
  },
  settingsSection: {
    marginBottom: spacing.xl,
  },
  settingsSectionTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    marginBottom: spacing.base,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.base,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.light,
  },
  settingLabel: {
    fontSize: typography.fontSize.base,
    color: colors.text.primary,
    fontWeight: typography.fontWeight.medium,
  },
});
