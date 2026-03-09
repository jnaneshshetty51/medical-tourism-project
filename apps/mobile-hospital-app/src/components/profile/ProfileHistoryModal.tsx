
import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, shadows } from '../../theme';

interface ProfileVersion {
    id: string;
    updatedAt: string;
    updatedBy: string;
    status: string;
    changes: string[];
}

interface ProfileHistoryModalProps {
    visible: boolean;
    onClose: () => void;
    history: ProfileVersion[];
}

export default function ProfileHistoryModal({ visible, onClose, history }: ProfileHistoryModalProps) {
    return (
        <Modal
            visible={visible}
            transparent={true}
            animationType="slide"
            onRequestClose={onClose}
        >
            <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>Version History</Text>
                        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                            <Ionicons name="close" size={24} color={colors.text.secondary} />
                        </TouchableOpacity>
                    </View>

                    <ScrollView style={styles.listContainer}>
                        {history.map((version, index) => (
                            <View key={version.id} style={styles.versionItem}>
                                <View style={styles.timelineLine} />
                                <View style={styles.versionHeader}>
                                    <View style={[styles.statusDot, { backgroundColor: getStatusColor(version.status) }]} />
                                    <Text style={styles.dateText}>
                                        {new Date(version.updatedAt).toLocaleDateString()} at {new Date(version.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </Text>
                                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(version.status) + '15' }]}>
                                        <Text style={[styles.statusText, { color: getStatusColor(version.status) }]}>
                                            {version.status}
                                        </Text>
                                    </View>
                                </View>

                                <View style={styles.changesCard}>
                                    <View style={styles.userRow}>
                                        <Ionicons name="person-circle-outline" size={16} color={colors.text.tertiary} />
                                        <Text style={styles.userText}>Updated by {version.updatedBy}</Text>
                                    </View>
                                    <View style={styles.divider} />
                                    {version.changes.map((change: string, i: number) => (
                                        <View key={i} style={styles.changeItem}>
                                            <Ionicons name="git-commit-outline" size={16} color={colors.primary.DEFAULT} />
                                            <Text style={styles.changeText}>{change}</Text>
                                        </View>
                                    ))}
                                </View>
                            </View>
                        ))}
                        {history.length === 0 && (
                            <View style={styles.emptyState}>
                                <Text style={styles.emptyText}>No history available</Text>
                            </View>
                        )}
                        <View style={{ height: 40 }} />
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
}

function getStatusColor(status: string) {
    switch (status) {
        case 'APPROVED': return colors.status.success;
        case 'PENDING': return colors.status.warning;
        case 'REJECTED': return colors.status.error;
        default: return colors.text.secondary;
    }
}

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: colors.background.primary,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        height: '80%',
        padding: spacing.xl,
        paddingBottom: Platform.OS === 'ios' ? 40 : spacing.xl,
        ...shadows.lg,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.lg,
    },
    modalTitle: {
        fontSize: typography.fontSize.xl,
        fontWeight: typography.fontWeight.bold,
        color: colors.text.primary,
    },
    closeButton: {
        padding: spacing.xs,
    },
    listContainer: {
        flex: 1,
    },
    versionItem: {
        marginBottom: spacing.xl,
        paddingLeft: spacing.base,
        position: 'relative',
    },
    timelineLine: {
        position: 'absolute',
        left: 0,
        top: 6,
        bottom: -24,
        width: 2,
        backgroundColor: colors.border.light,
        zIndex: -1,
    },
    versionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: spacing.sm,
        gap: spacing.sm,
    },
    statusDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        position: 'absolute',
        left: -spacing.base - 4,
        borderWidth: 2,
        borderColor: colors.background.primary,
    },
    dateText: {
        fontSize: typography.fontSize.sm,
        color: colors.text.secondary,
        fontWeight: typography.fontWeight.medium,
        flex: 1,
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
    },
    statusText: {
        fontSize: 10,
        fontWeight: 'bold',
    },
    changesCard: {
        backgroundColor: colors.background.secondary,
        borderRadius: 16,
        padding: spacing.md,
    },
    userRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: spacing.sm,
    },
    userText: {
        fontSize: typography.fontSize.xs,
        color: colors.text.tertiary,
    },
    divider: {
        height: 1,
        backgroundColor: colors.border.light,
        marginBottom: spacing.sm,
    },
    changeItem: {
        flexDirection: 'row',
        gap: spacing.sm,
        marginBottom: 4,
    },
    changeText: {
        fontSize: typography.fontSize.sm,
        color: colors.text.primary,
        flex: 1,
    },
    emptyState: {
        alignItems: 'center',
        padding: spacing.xl,
    },
    emptyText: {
        color: colors.text.tertiary,
    }
});
