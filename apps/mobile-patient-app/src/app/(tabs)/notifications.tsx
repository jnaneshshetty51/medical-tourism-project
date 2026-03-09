import { View, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { Text, Surface, IconButton, useTheme, ActivityIndicator, Chip, Avatar } from 'react-native-paper';
import { ScreenWrapper } from '../../components/ScreenWrapper';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../../services/api/client';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';

interface Notification {
    id: string;
    type: string;
    title: string;
    message: string;
    read: boolean;
    createdAt: string;
    data?: {
        caseId?: string;
        paymentId?: string;
        quoteId?: string;
    };
}

const TYPE_META: Record<string, { icon: string; color: string; bg: string }> = {
    CASE_UPDATE: { icon: 'medical-bag', color: '#0d4f6e', bg: '#E0F2F1' },
    QUOTE_RECEIVED: { icon: 'file-document-outline', color: '#1976D2', bg: '#E3F2FD' },
    PAYMENT_DUE: { icon: 'credit-card-outline', color: '#F59E0B', bg: '#FFF3E0' },
    PAYMENT_SUCCESS: { icon: 'check-circle-outline', color: '#388E3C', bg: '#E8F5E9' },
    DOCUMENT_REQUIRED: { icon: 'file-upload-outline', color: '#7B1FA2', bg: '#F3E5F5' },
    MESSAGE: { icon: 'message-text-outline', color: '#0D9488', bg: '#E0F7FA' },
    APPOINTMENT: { icon: 'calendar-clock', color: '#5C6BC0', bg: '#E8EAF6' },
    DEFAULT: { icon: 'bell-outline', color: '#607D8B', bg: '#ECEFF1' },
};

function getTypeMeta(type: string) {
    return TYPE_META[type] ?? TYPE_META.DEFAULT;
}

function timeAgo(dateStr: string): string {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days < 7) return `${days}d ago`;
    return new Date(dateStr).toLocaleDateString();
}

export default function NotificationsScreen() {
    const theme = useTheme();
    const router = useRouter();
    const queryClient = useQueryClient();
    const [filter, setFilter] = useState<'all' | 'unread'>('all');

    const { data: notifications, isLoading, error: notificationsError, refetch: refetchNotifications } = useQuery<Notification[]>({
        queryKey: ['notifications', filter],
        queryFn: async () => {
            const params: Record<string, string> = { limit: '50' };
            if (filter === 'unread') params.read = 'false';
            const res = await apiClient.get<{ notifications: Notification[] }>(
                '/api/patient/notifications',
                { params }
            );
            return res.data.notifications || [];
        },
    });

    const markReadMutation = useMutation({
        mutationFn: async (id: string) => {
            await apiClient.patch(`/api/patient/notifications/${id}/read`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['notifications'] });
        },
    });

    const markAllReadMutation = useMutation({
        mutationFn: async () => {
            await apiClient.patch('/api/patient/notifications/read-all');
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['notifications'] });
        },
    });

    const handlePress = (notif: Notification) => {
        if (!notif.read) markReadMutation.mutate(notif.id);
        // Navigate based on type
        if (notif.data?.caseId) {
            router.push(`/(tabs)/cases/${notif.data.caseId}`);
        }
    };

    const unreadCount = notifications?.filter(n => !n.read).length ?? 0;

    const renderItem = ({ item }: { item: Notification }) => {
        const meta = getTypeMeta(item.type);
        return (
            <TouchableOpacity onPress={() => handlePress(item)} activeOpacity={0.8}>
                <Surface
                    style={[styles.notifCard, !item.read && styles.unreadCard]}
                    elevation={item.read ? 0 : 2}
                >
                    {!item.read && <View style={styles.unreadDot} />}
                    <View style={[styles.iconContainer, { backgroundColor: meta.bg }]}>
                        <Avatar.Icon
                            size={40}
                            icon={meta.icon}
                            style={{ backgroundColor: 'transparent' }}
                            color={meta.color}
                        />
                    </View>
                    <View style={{ flex: 1, marginLeft: 14 }}>
                        <View style={styles.notifTop}>
                            <Text
                                variant="titleSmall"
                                style={[styles.notifTitle, !item.read && { color: theme.colors.primary }]}
                                numberOfLines={1}
                            >
                                {item.title}
                            </Text>
                            <Text variant="labelSmall" style={styles.timeText}>{timeAgo(item.createdAt)}</Text>
                        </View>
                        <Text variant="bodySmall" style={styles.notifBody} numberOfLines={2}>
                            {item.message}
                        </Text>
                    </View>
                </Surface>
            </TouchableOpacity>
        );
    };

    return (
        <ScreenWrapper style={{ padding: 0 }}>
            {/* Header */}
            <Surface style={styles.headerContainer} elevation={4}>
                <LinearGradient
                    colors={[theme.colors.primary, '#002E1A']}
                    style={styles.headerGradient}
                >
                    <View style={styles.headerTop}>
                        <IconButton
                            icon="arrow-left"
                            iconColor="white"
                            onPress={() => router.back()}
                            style={{ marginLeft: -8 }}
                        />
                        <Text variant="headlineSmall" style={styles.headerTitle}>Notifications</Text>
                        {unreadCount > 0 && (
                            <IconButton
                                icon="check-all"
                                iconColor="white"
                                onPress={() => markAllReadMutation.mutate()}
                                disabled={markAllReadMutation.isPending}
                            />
                        )}
                    </View>

                    <View style={styles.filterRow}>
                        <Chip
                            selected={filter === 'all'}
                            onPress={() => setFilter('all')}
                            style={[styles.filterChip, filter === 'all' && styles.activeChip]}
                            textStyle={{ color: filter === 'all' ? theme.colors.primary : 'rgba(255,255,255,0.8)', fontSize: 12 }}
                        >
                            All
                        </Chip>
                        <Chip
                            selected={filter === 'unread'}
                            onPress={() => setFilter('unread')}
                            style={[styles.filterChip, filter === 'unread' && styles.activeChip]}
                            textStyle={{ color: filter === 'unread' ? theme.colors.primary : 'rgba(255,255,255,0.8)', fontSize: 12 }}
                        >
                            Unread {unreadCount > 0 ? `(${unreadCount})` : ''}
                        </Chip>
                    </View>
                </LinearGradient>
            </Surface>

            {isLoading ? (
                <ActivityIndicator style={{ marginTop: 48 }} />
            ) : notificationsError ? (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }}>
                    <Text style={{ color: '#666', marginBottom: 16, textAlign: 'center' }}>Failed to load notifications</Text>
                    <TouchableOpacity onPress={() => refetchNotifications()} style={{ backgroundColor: theme.colors.primary, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8 }}>
                        <Text style={{ color: '#fff', fontWeight: '600' }}>Retry</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <FlatList
                    data={notifications}
                    keyExtractor={(item) => item.id}
                    renderItem={renderItem}
                    contentContainerStyle={styles.list}
                    ListEmptyComponent={
                        <View style={styles.emptyState}>
                            <Avatar.Icon
                                size={72}
                                icon="bell-check-outline"
                                style={{ backgroundColor: '#f0f0f0' }}
                                color="#aaa"
                            />
                            <Text variant="titleMedium" style={{ marginTop: 16, color: '#888' }}>
                                {filter === 'unread' ? 'All caught up!' : 'No notifications yet'}
                            </Text>
                            <Text variant="bodySmall" style={{ color: '#aaa', marginTop: 8, textAlign: 'center' }}>
                                {filter === 'unread'
                                    ? 'You have no unread notifications.'
                                    : 'We\'ll notify you about case updates and quotes.'}
                            </Text>
                        </View>
                    }
                />
            )}
        </ScreenWrapper>
    );
}

const styles = StyleSheet.create({
    headerContainer: {
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
        overflow: 'hidden',
        backgroundColor: 'white',
    },
    headerGradient: {
        paddingBottom: 20,
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
        overflow: 'hidden',
    },
    headerTop: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingTop: 48,
        paddingHorizontal: 12,
    },
    headerTitle: {
        color: 'white',
        fontWeight: 'bold',
        flex: 1,
        marginLeft: 4,
    },
    filterRow: {
        flexDirection: 'row',
        gap: 10,
        paddingHorizontal: 20,
        paddingTop: 12,
    },
    filterChip: {
        backgroundColor: 'rgba(255,255,255,0.15)',
        borderWidth: 0,
    },
    activeChip: {
        backgroundColor: 'white',
    },
    list: {
        padding: 16,
        paddingTop: 20,
        paddingBottom: 40,
    },
    notifCard: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        backgroundColor: 'white',
        borderRadius: 16,
        padding: 14,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#f0f0f0',
        position: 'relative',
    },
    unreadCard: {
        borderColor: '#e0f2f1',
        backgroundColor: '#fafffe',
    },
    unreadDot: {
        position: 'absolute',
        top: 14,
        right: 14,
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#0D9488',
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
    },
    notifTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    notifTitle: {
        fontWeight: '700',
        flex: 1,
        marginRight: 8,
        color: '#1a1a1a',
    },
    timeText: {
        color: '#999',
        fontSize: 11,
    },
    notifBody: {
        color: '#666',
        lineHeight: 18,
    },
    emptyState: {
        alignItems: 'center',
        marginTop: 80,
        paddingHorizontal: 32,
    },
});
