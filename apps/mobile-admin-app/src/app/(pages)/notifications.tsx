/**
 * Admin App - Notifications Screen
 */

import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';

const C = {
  bg: '#F8FAFC', white: '#FFFFFF', primary: '#6366f1',
  text1: '#0F172A', text2: '#64748B', text3: '#94A3B8', border: '#E2E8F0',
  success: '#10b981', warning: '#f59e0b', error: '#ef4444', info: '#3b82f6',
};

const NOTIFICATION_TYPES = {
  CASE: { icon: 'folder-open-outline' as const, color: C.primary },
  PAYMENT: { icon: 'cash-outline' as const, color: C.success },
  ALERT: { icon: 'warning-outline' as const, color: C.error },
  SLA: { icon: 'time-outline' as const, color: C.warning },
  SYSTEM: { icon: 'settings-outline' as const, color: C.text3 },
};

const MOCK_NOTIFICATIONS = [
  { id: '1', type: 'CASE', title: 'New Case Assigned', body: 'Case CSE-0042 has been assigned to your queue.', time: '2 min ago', read: false },
  { id: '2', type: 'PAYMENT', title: 'Payment Received', body: 'Payment of $4,200 received for Case CSE-0038.', time: '1 hr ago', read: false },
  { id: '3', type: 'SLA', title: 'SLA Breach Warning', body: 'Case CSE-0035 is approaching SLA deadline in 2 hours.', time: '3 hr ago', read: false },
  { id: '4', type: 'ALERT', title: 'Compliance Flag', body: 'Hospital Apollo has a pending compliance review.', time: 'Yesterday', read: true },
  { id: '5', type: 'SYSTEM', title: 'System Maintenance', body: 'Scheduled maintenance at 2:00 AM tonight.', time: '2 days ago', read: true },
  { id: '6', type: 'CASE', title: 'Case Status Updated', body: 'Case CSE-0029 has been moved to IN_PROGRESS.', time: '3 days ago', read: true },
];

type NotifItem = typeof MOCK_NOTIFICATIONS[0];

export default function NotificationsScreen() {
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'ALL' | 'UNREAD'>('ALL');

  const filtered = filter === 'UNREAD' ? notifications.filter(n => !n.read) : notifications;
  const unreadCount = notifications.filter(n => !n.read).length;

  const markAllRead = () => setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  const markRead = (id: string) => setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));

  const onRefresh = async () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 800);
  };

  const renderItem = ({ item }: { item: NotifItem }) => {
    const t = NOTIFICATION_TYPES[item.type as keyof typeof NOTIFICATION_TYPES] || NOTIFICATION_TYPES.SYSTEM;
    return (
      <TouchableOpacity
        style={[s.card, !item.read && s.cardUnread]}
        onPress={() => markRead(item.id)}
        activeOpacity={0.8}
      >
        <View style={[s.iconWrap, { backgroundColor: t.color + '15' }]}>
          <Ionicons name={t.icon} size={20} color={t.color} />
        </View>
        <View style={{ flex: 1 }}>
          <View style={s.cardTop}>
            <Text style={[s.cardTitle, !item.read && s.cardTitleUnread]}>{item.title}</Text>
            {!item.read && <View style={s.unreadDot} />}
          </View>
          <Text style={s.cardBody} numberOfLines={2}>{item.body}</Text>
          <Text style={s.cardTime}>{item.time}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={s.root}>
      {/* Header strip */}
      <View style={s.header}>
        <View style={s.filterRow}>
          {(['ALL', 'UNREAD'] as const).map(f => (
            <TouchableOpacity key={f} style={[s.chip, filter === f && s.chipActive]} onPress={() => setFilter(f)}>
              <Text style={[s.chipText, filter === f && s.chipTextActive]}>
                {f}{f === 'UNREAD' && unreadCount > 0 ? ` (${unreadCount})` : ''}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        {unreadCount > 0 && (
          <TouchableOpacity onPress={markAllRead}>
            <Text style={s.markAllText}>Mark all read</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={s.list}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.primary} />}
        ListEmptyComponent={
          <View style={s.empty}>
            <Ionicons name="notifications-off-outline" size={56} color={C.text3} />
            <Text style={s.emptyText}>No notifications</Text>
          </View>
        }
      />
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12,
    backgroundColor: C.white, borderBottomWidth: 1, borderBottomColor: C.border,
  },
  filterRow: { flexDirection: 'row', gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 99, backgroundColor: C.bg, borderWidth: 1.5, borderColor: C.border },
  chipActive: { backgroundColor: C.primary, borderColor: C.primary },
  chipText: { fontSize: 12, fontWeight: '600', color: C.text2 },
  chipTextActive: { color: '#FFF' },
  markAllText: { fontSize: 13, color: C.primary, fontWeight: '600' },

  list: { padding: 16, paddingBottom: 32 },
  card: {
    flexDirection: 'row', gap: 14,
    backgroundColor: C.white, borderRadius: 14, padding: 14, marginBottom: 10,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 6, elevation: 2,
  },
  cardUnread: { borderLeftWidth: 3, borderLeftColor: C.primary },
  iconWrap: { width: 42, height: 42, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  cardTitle: { fontSize: 14, fontWeight: '500', color: C.text2, flex: 1 },
  cardTitleUnread: { fontWeight: '700', color: C.text1 },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.primary },
  cardBody: { fontSize: 13, color: C.text2, lineHeight: 18, marginBottom: 6 },
  cardTime: { fontSize: 11, color: C.text3 },

  empty: { alignItems: 'center', paddingVertical: 80, gap: 12 },
  emptyText: { fontSize: 14, color: C.text2 },
});
