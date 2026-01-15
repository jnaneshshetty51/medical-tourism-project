
import { View, Text, StyleSheet, Modal, TouchableOpacity, TextInput, Switch, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, shadows } from '@/theme';
import { qualityService, Incident } from '@/services/api/quality';
import { useMutation, useQueryClient } from '@tanstack/react-query';

interface IncidentReportModalProps {
    visible: boolean;
    onClose: () => void;
    caseId: string;
}

export default function IncidentReportModal({ visible, onClose, caseId }: IncidentReportModalProps) {
    const [type, setType] = useState<'SOP_VIOLATION' | 'ETHICAL_ISSUE' | 'COMPLICATION' | 'OTHER'>('SOP_VIOLATION');
    const [severity, setSeverity] = useState<'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'>('LOW');
    const [description, setDescription] = useState('');
    const [escalateToPlatform, setEscalateToPlatform] = useState(false);

    const queryClient = useQueryClient();

    const reportMutation = useMutation({
        mutationFn: (data: Omit<Incident, 'id' | 'createdAt' | 'status'>) => qualityService.reportIncident(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['hospital-quality-metrics'] });
            Alert.alert('Reported', 'Incident has been reported successfully.');
            onClose();
            resetForm();
        },
        onError: () => {
            Alert.alert('Error', 'Failed to report incident. Please try again.');
        }
    });

    const resetForm = () => {
        setType('SOP_VIOLATION');
        setSeverity('LOW');
        setDescription('');
        setEscalateToPlatform(false);
    };

    const handleSubmit = () => {
        if (!description.trim()) {
            Alert.alert('Required', 'Please provide a description of the incident.');
            return;
        }

        reportMutation.mutate({
            caseId,
            type,
            // If escalate is toggled, force severity to at least HIGH if not already CRITICAL
            severity: escalateToPlatform && (severity === 'LOW' || severity === 'MEDIUM') ? 'HIGH' : severity,
            description,
            platformInterventionRequired: escalateToPlatform,
        });
    };

    return (
        <Modal
            visible={visible}
            transparent={true}
            animationType="slide"
            onRequestClose={onClose}
        >
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.modalOverlay}
            >
                <View style={styles.modalContent}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>Report Incident</Text>
                        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                            <Ionicons name="close" size={24} color={colors.text.secondary} />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.formSection}>
                        <Text style={styles.label}>Incident Type</Text>
                        <View style={styles.typeSelector}>
                            {(['SOP_VIOLATION', 'COMPLICATION', 'ETHICAL_ISSUE', 'OTHER'] as const).map((t) => (
                                <TouchableOpacity
                                    key={t}
                                    style={[styles.typeOption, type === t && styles.typeOptionActive]}
                                    onPress={() => setType(t)}
                                >
                                    <Text style={[styles.typeText, type === t && styles.typeTextActive]}>
                                        {t.replace('_', ' ')}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    <View style={styles.formSection}>
                        <Text style={styles.label}>Severity</Text>
                        <View style={styles.severitySelector}>
                            {(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] as const).map((s) => (
                                <TouchableOpacity
                                    key={s}
                                    style={[
                                        styles.severityOption,
                                        severity === s && styles.severityOptionActive,
                                        severity === s && s === 'CRITICAL' && { backgroundColor: colors.status.error },
                                        severity === s && s === 'HIGH' && { backgroundColor: colors.status.warning },
                                    ]}
                                    onPress={() => setSeverity(s)}
                                >
                                    <Text style={[
                                        styles.severityText,
                                        severity === s && styles.severityTextActive
                                    ]}>
                                        {s}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    <View style={styles.formSection}>
                        <Text style={styles.label}>Description</Text>
                        <TextInput
                            style={styles.input}
                            multiline
                            numberOfLines={4}
                            placeholder="Describe the incident details..."
                            value={description}
                            onChangeText={setDescription}
                            textAlignVertical="top"
                        />
                    </View>

                    <View style={styles.escalationRow}>
                        <View style={styles.escalationInfo}>
                            <Text style={styles.escalationTitle}>Escalate to Platform</Text>
                            <Text style={styles.escalationDesc}>Flag for immediate platform intervention</Text>
                        </View>
                        <Switch
                            value={escalateToPlatform}
                            onValueChange={setEscalateToPlatform}
                            trackColor={{ false: colors.gray[300], true: colors.status.error }}
                        />
                    </View>

                    <TouchableOpacity
                        style={[styles.submitButton, escalateToPlatform && styles.submitButtonUrgent]}
                        onPress={handleSubmit}
                        disabled={reportMutation.isPending}
                    >
                        {reportMutation.isPending ? (
                            <Text style={styles.submitButtonText}>Submitting...</Text>
                        ) : (
                            <>
                                <Ionicons name={escalateToPlatform ? "alert-circle" : "checkmark-circle"} size={20} color="#fff" />
                                <Text style={styles.submitButtonText}>
                                    {escalateToPlatform ? 'Report & Escalate' : 'Submit Report'}
                                </Text>
                            </>
                        )}
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </Modal>
    );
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
    formSection: {
        marginBottom: spacing.md,
    },
    label: {
        fontSize: typography.fontSize.sm,
        fontWeight: typography.fontWeight.semibold,
        color: colors.text.secondary,
        marginBottom: spacing.sm,
    },
    typeSelector: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: spacing.sm,
    },
    typeOption: {
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: colors.border.light,
        backgroundColor: colors.background.secondary,
    },
    typeOptionActive: {
        backgroundColor: colors.primary.subtle,
        borderColor: colors.primary.DEFAULT,
    },
    typeText: {
        fontSize: typography.fontSize.xs,
        color: colors.text.secondary,
        fontWeight: typography.fontWeight.medium,
    },
    typeTextActive: {
        color: colors.primary.DEFAULT,
        fontWeight: typography.fontWeight.semibold,
    },
    severitySelector: {
        flexDirection: 'row',
        gap: spacing.sm,
    },
    severityOption: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: spacing.sm,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: colors.border.light,
        backgroundColor: colors.background.secondary,
    },
    severityOptionActive: {
        backgroundColor: colors.text.primary, // Default active
        borderColor: 'transparent',
    },
    severityText: {
        fontSize: typography.fontSize.xs,
        color: colors.text.secondary,
        fontWeight: typography.fontWeight.medium,
    },
    severityTextActive: {
        color: '#fff',
        fontWeight: typography.fontWeight.semibold,
    },
    input: {
        backgroundColor: colors.background.secondary,
        borderRadius: 12,
        padding: spacing.md,
        minHeight: 100,
        fontSize: typography.fontSize.base,
        color: colors.text.primary,
        borderWidth: 1,
        borderColor: colors.border.light,
    },
    escalationRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: spacing.md,
        backgroundColor: colors.status.error + '10', // Light red bg
        borderRadius: 12,
        marginBottom: spacing.xl,
        borderWidth: 1,
        borderColor: colors.status.error + '30',
    },
    escalationInfo: {
        flex: 1,
    },
    escalationTitle: {
        fontSize: typography.fontSize.base,
        fontWeight: typography.fontWeight.semibold,
        color: colors.status.error,
    },
    escalationDesc: {
        fontSize: typography.fontSize.xs,
        color: colors.text.secondary,
    },
    submitButton: {
        backgroundColor: colors.primary.DEFAULT,
        paddingVertical: spacing.md,
        borderRadius: 12,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: spacing.sm,
    },
    submitButtonUrgent: {
        backgroundColor: colors.status.error,
    },
    submitButtonText: {
        color: '#fff',
        fontSize: typography.fontSize.base,
        fontWeight: typography.fontWeight.semibold,
    },
});
