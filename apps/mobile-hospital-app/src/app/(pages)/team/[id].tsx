
/**
 * Hospital App - Team Member Details & Management
 */

import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { teamService } from '../../../services/api/team';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, shadows } from '../../../theme';
import { PremiumCard } from '../../../components/PremiumCard';
import { PremiumButton } from '../../../components/PremiumButton';

export default function TeamMemberDetailsScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const router = useRouter();
    const queryClient = useQueryClient();

    const { data: memberData, isLoading: isLoadingMember } = useQuery({
        queryKey: ['team-member', id],
        queryFn: () => teamService.getById(id!),
        enabled: !!id,
    });

    const member = memberData?.member;

    const { data: logs, isLoading: isLoadingLogs } = useQuery({
        queryKey: ['activity-logs', member?.userId],
        queryFn: () => teamService.getActivityLogs(member!.userId),
        enabled: !!member?.userId,
    });

    const statusMutation = useMutation({
        mutationFn: (status: 'ACTIVE' | 'INACTIVE') => teamService.updateStatus(id!, status),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['team-member', id] });
            queryClient.invalidateQueries({ queryKey: ['hospital-team'] });
            Alert.alert('Success', `User has been ${variables === 'ACTIVE' ? 'activated' : 'deactivated'}.`);
        },
        onError: () => {
            Alert.alert('Error', 'Failed to update user status.');
        }
    });

    const handleToggleStatus = () => {
        const newStatus = member?.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
        const action = newStatus === 'ACTIVE' ? 'activate' : 'deactivate';

        Alert.alert(
            `Confirm ${action}`,
            `Are you sure you want to ${action} this user?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: newStatus === 'ACTIVE' ? 'Activate' : 'Deactivate',
                    style: newStatus === 'ACTIVE' ? 'default' : 'destructive',
                    onPress: () => statusMutation.mutate(newStatus)
                }
            ]
        );
    };

    if (isLoadingMember) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={colors.primary.DEFAULT} />
            </View>
        );
    }

    if (!member) {
        return (
            <View style={styles.center}>
                <Text>Member not found</Text>
            </View>
        );
    }

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            {/* Header Profile Card */}
            <View style={styles.profileHeader}>
                <View style={styles.avatarLarge}>
                    <Text style={styles.avatarText}>{member.user.name.substring(0, 2).toUpperCase()}</Text>
                </View>
                <Text style={styles.name}>{member.user.name}</Text>
                <Text style={styles.email}>{member.user.email}</Text>
                <View style={styles.roleTag}>
                    <Text style={styles.roleTagText}>{member.role}</Text>
                </View>

                <View style={[styles.statusBadge, { backgroundColor: member.status === 'ACTIVE' ? colors.status.success + '15' : colors.status.error + '15' }]}>
                    <View style={[styles.statusDot, { backgroundColor: member.status === 'ACTIVE' ? colors.status.success : colors.status.error }]} />
                    <Text style={[styles.statusText, { color: member.status === 'ACTIVE' ? colors.status.success : colors.status.error }]}>
                        {member.status}
                    </Text>
                </View>
            </View>

            {/* Actions */}
            <View style={styles.actionsContainer}>
                <PremiumButton
                    title={member.status === 'ACTIVE' ? 'Deactivate User' : 'Activate User'}
                    variant={member.status === 'ACTIVE' ? 'secondary' : 'primary'} // Changed variant semantics for clarity
                    onPress={handleToggleStatus}
                    loading={statusMutation.isPending}
                    style={member.status === 'ACTIVE' ? styles.deactivateButton : styles.activateButton}
                />
                {member.status === 'ACTIVE' && (
                    <Text style={styles.actionHint}>Deactivating will prevent this user from accessing the portal.</Text>
                )}
            </View>

            {/* Activity Logs */}
            <View style={styles.logsSection}>
                <Text style={styles.sectionTitle}>Activity Log</Text>
                {isLoadingLogs ? (
                    <ActivityIndicator size="small" color={colors.primary.DEFAULT} />
                ) : (
                    <View style={styles.timeline}>
                        {logs?.map((log, index) => (
                            <View key={log.id} style={styles.logItem}>
                                <View style={styles.timelineLeft}>
                                    <View style={styles.timelineDot} />
                                    {index !== logs.length - 1 && <View style={styles.timelineLine} />}
                                </View>
                                <View style={styles.logContent}>
                                    <Text style={styles.logAction}>{log.action}</Text>
                                    <Text style={styles.logDescription}>{log.description}</Text>
                                    <Text style={styles.logMeta}>
                                        {new Date(log.timestamp).toLocaleDateString()} • {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        {log.ipAddress && ` • IP: ${log.ipAddress}`}
                                    </Text>
                                </View>
                            </View>
                        ))}
                        {(!logs || logs.length === 0) && (
                            <Text style={styles.emptyLogs}>No activity recorded yet.</Text>
                        )}
                    </View>
                )}
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background.secondary,
    },
    content: {
        padding: spacing.lg,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    profileHeader: {
        alignItems: 'center',
        backgroundColor: colors.background.primary,
        padding: spacing.xl,
        borderRadius: 24,
        ...shadows.md,
        marginBottom: spacing.lg,
    },
    avatarLarge: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: colors.primary.DEFAULT,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: spacing.md,
    },
    avatarText: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
    },
    name: {
        fontSize: typography.fontSize.xl,
        fontWeight: 'bold',
        color: colors.text.primary,
        marginBottom: 4,
    },
    email: {
        fontSize: typography.fontSize.md,
        color: colors.text.secondary,
        marginBottom: spacing.md,
    },
    roleTag: {
        backgroundColor: colors.background.secondary,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
        marginBottom: spacing.md,
    },
    roleTagText: {
        fontSize: typography.fontSize.xs,
        fontWeight: '600',
        color: colors.text.primary,
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        gap: 6,
    },
    statusDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
    },
    statusText: {
        fontSize: 12,
        fontWeight: 'bold',
    },
    actionsContainer: {
        marginBottom: spacing.xl,
    },
    deactivateButton: {
        backgroundColor: colors.status.error,
    },
    activateButton: {
        backgroundColor: colors.status.success,
    },
    actionHint: {
        fontSize: typography.fontSize.xs,
        color: colors.text.tertiary,
        textAlign: 'center',
        marginTop: spacing.sm,
    },
    logsSection: {
        backgroundColor: colors.background.primary,
        padding: spacing.lg,
        borderRadius: 24,
        ...shadows.sm,
    },
    sectionTitle: {
        fontSize: typography.fontSize.lg,
        fontWeight: 'bold',
        color: colors.text.primary,
        marginBottom: spacing.lg,
    },
    timeline: {
        paddingLeft: spacing.xs,
    },
    logItem: {
        flexDirection: 'row',
        marginBottom: spacing.lg,
    },
    timelineLeft: {
        alignItems: 'center',
        marginRight: spacing.md,
        width: 20,
    },
    timelineDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: colors.primary.DEFAULT,
        zIndex: 1,
    },
    timelineLine: {
        width: 2,
        flex: 1,
        backgroundColor: colors.border.light,
        marginTop: 4,
    },
    logContent: {
        flex: 1,
        paddingBottom: spacing.xs,
    },
    logAction: {
        fontSize: typography.fontSize.sm,
        fontWeight: 'bold',
        color: colors.text.primary,
        marginBottom: 2,
    },
    logDescription: {
        fontSize: typography.fontSize.sm,
        color: colors.text.secondary,
        marginBottom: 4,
    },
    logMeta: {
        fontSize: 10,
        color: colors.text.tertiary,
    },
    emptyLogs: {
        textAlign: 'center',
        color: colors.text.tertiary,
        fontStyle: 'italic',
        padding: spacing.lg,
    },
});
