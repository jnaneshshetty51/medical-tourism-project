/**
 * Hospital App - Compliance & Quality Dashboard
 */

import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Modal, TextInput, Switch } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, typography, shadows } from '@/theme';
import { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ComplianceScreen() {
    const router = useRouter();
    const [showIncidentModal, setShowIncidentModal] = useState(false);
    const [incidentData, setIncidentData] = useState({
        type: 'MEDICAL',
        severity: 'LOW',
        description: '',
        caseId: '',
    });

    const [policies, setPolicies] = useState([
        { id: '1', title: 'Medical Ethics Code 2024', acknowledged: true, date: '2024-01-15' },
        { id: '2', title: 'Patient Data Privacy (GDPR/HIPAA)', acknowledged: true, date: '2024-01-15' },
        { id: '3', title: 'Anti-Bribery & Corruption Policy', acknowledged: false, date: null },
        { id: '4', title: 'Platform Service Level Agreement', acknowledged: true, date: '2024-02-01' },
    ]);

    const handleAcknowledge = (id: string) => {
        Alert.alert(
            'Acknowledge Policy',
            'By acknowledging, you confirm that you have read and understood the policy terms.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'I Agree',
                    onPress: () => {
                        setPolicies(policies.map(p => p.id === id ? { ...p, acknowledged: true, date: new Date().toISOString().split('T')[0] } : p));
                    }
                }
            ]
        );
    };

    const submitIncident = () => {
        // Mock API call
        console.log('Submitting incident:', incidentData);
        Alert.alert('Incident Reported', 'Your report has been logged and escalated to the quality team.');
        setShowIncidentModal(false);
        setIncidentData({ type: 'MEDICAL', severity: 'LOW', description: '', caseId: '' });
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Compliance & Quality</Text>
                <TouchableOpacity
                    style={styles.reportButton}
                    onPress={() => setShowIncidentModal(true)}
                >
                    <Ionicons name="warning-outline" size={20} color={colors.status.error} />
                    <Text style={styles.reportButtonText}>Report Incident</Text>
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.content}>

                {/* Compliance Status Card */}
                <View style={styles.card}>
                    <View style={styles.cardHeader}>
                        <View style={styles.titleWithIcon}>
                            <Ionicons name="shield-checkmark" size={24} color={colors.primary.DEFAULT} />
                            <Text style={styles.cardTitle}>Compliance Status</Text>
                        </View>
                        <View style={styles.statusBadge}>
                            <Text style={styles.statusText}>GOOD STANDING</Text>
                        </View>
                    </View>
                    <View style={styles.metricRow}>
                        <View style={styles.metricItem}>
                            <Text style={styles.metricValue}>100%</Text>
                            <Text style={styles.metricLabel}>Profile Completeness</Text>
                        </View>
                        <View style={styles.metricItem}>
                            <Text style={styles.metricValue}>0</Text>
                            <Text style={styles.metricLabel}>Open Violations</Text>
                        </View>
                        <View style={styles.metricItem}>
                            <Text style={styles.metricValue}>4.8</Text>
                            <Text style={styles.metricLabel}>Quality Score</Text>
                        </View>
                    </View>
                </View>

                {/* Policy Acknowledgements */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Mandatory Policies</Text>
                    {policies.map((policy) => (
                        <View key={policy.id} style={styles.policyItem}>
                            <View style={styles.policyInfo}>
                                <Text style={styles.policyTitle}>{policy.title}</Text>
                                {policy.acknowledged && (
                                    <Text style={styles.policyDate}>Acknowledged on {policy.date}</Text>
                                )}
                            </View>
                            {policy.acknowledged ? (
                                <Ionicons name="checkmark-circle" size={24} color={colors.status.success} />
                            ) : (
                                <TouchableOpacity
                                    style={styles.ackButton}
                                    onPress={() => handleAcknowledge(policy.id)}
                                >
                                    <Text style={styles.ackButtonText}>Acknowledge</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    ))}
                </View>

                {/* Recent Incidents */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Recent Incident Reports</Text>
                    <View style={styles.emptyState}>
                        <Ionicons name="document-text-outline" size={40} color={colors.gray[300]} />
                        <Text style={styles.emptyText}>No recent incidents reported.</Text>
                    </View>
                </View>

            </ScrollView>

            {/* Incident Report Modal */}
            <Modal
                visible={showIncidentModal}
                transparent
                animationType="slide"
                onRequestClose={() => setShowIncidentModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Report Incident</Text>
                            <TouchableOpacity onPress={() => setShowIncidentModal(false)}>
                                <Ionicons name="close" size={24} color="#333" />
                            </TouchableOpacity>
                        </View>
                        <ScrollView style={styles.modalBody}>

                            <View style={styles.formSection}>
                                <Text style={styles.label}>Incident Type</Text>
                                <View style={styles.typeSelector}>
                                    {['MEDICAL', 'OPERATIONAL', 'FINANCIAL', 'ETHICAL'].map(type => (
                                        <TouchableOpacity
                                            key={type}
                                            style={[styles.typeOption, incidentData.type === type && styles.typeOptionActive]}
                                            onPress={() => setIncidentData({ ...incidentData, type })}
                                        >
                                            <Text style={[styles.typeText, incidentData.type === type && styles.typeTextActive]}>
                                                {type}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>

                            <View style={styles.formSection}>
                                <Text style={styles.label}>Case ID (Optional)</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder="e.g. CS-2024-001"
                                    value={incidentData.caseId}
                                    onChangeText={(t) => setIncidentData({ ...incidentData, caseId: t })}
                                />
                            </View>

                            <View style={styles.formSection}>
                                <Text style={styles.label}>Description</Text>
                                <TextInput
                                    style={[styles.input, styles.textArea]}
                                    placeholder="Describe the incident in detail..."
                                    multiline
                                    numberOfLines={4}
                                    value={incidentData.description}
                                    onChangeText={(t) => setIncidentData({ ...incidentData, description: t })}
                                />
                            </View>

                            <TouchableOpacity
                                style={styles.submitButton}
                                onPress={submitIncident}
                            >
                                <Text style={styles.submitButtonText}>Submit Report</Text>
                            </TouchableOpacity>
                        </ScrollView>
                    </View>
                </View>
            </Modal>

        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background.secondary,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: spacing.md,
        backgroundColor: colors.background.primary,
        borderBottomWidth: 1,
        borderBottomColor: colors.border.light,
    },
    backButton: {
        padding: 4,
    },
    headerTitle: {
        fontSize: typography.fontSize.lg,
        fontWeight: typography.fontWeight.bold,
        color: colors.text.primary,
    },
    reportButton: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: spacing.sm,
        backgroundColor: colors.status.error + '15',
        borderRadius: 8,
        gap: 4,
    },
    reportButtonText: {
        fontSize: typography.fontSize.sm,
        fontWeight: typography.fontWeight.bold,
        color: colors.status.error,
    },
    content: {
        padding: spacing.md,
    },
    card: {
        backgroundColor: colors.background.primary,
        borderRadius: 12,
        padding: spacing.md,
        marginBottom: spacing.lg,
        ...shadows.sm,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.md,
    },
    titleWithIcon: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    cardTitle: {
        fontSize: typography.fontSize.md,
        fontWeight: typography.fontWeight.bold,
        color: colors.text.primary,
    },
    statusBadge: {
        backgroundColor: colors.status.success + '20',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
    },
    statusText: {
        fontSize: 10,
        fontWeight: typography.fontWeight.bold,
        color: colors.status.success,
    },
    metricRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    metricItem: {
        alignItems: 'center',
    },
    metricValue: {
        fontSize: typography.fontSize.xl,
        fontWeight: typography.fontWeight.bold,
        color: colors.text.primary,
    },
    metricLabel: {
        fontSize: 10,
        color: colors.text.tertiary,
        marginTop: 2,
    },
    section: {
        marginBottom: spacing.xl,
    },
    sectionTitle: {
        fontSize: typography.fontSize.md,
        fontWeight: typography.fontWeight.bold,
        color: colors.text.secondary,
        marginBottom: spacing.sm,
        textTransform: 'uppercase',
    },
    policyItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: colors.background.primary,
        padding: spacing.md,
        borderRadius: 12,
        marginBottom: spacing.sm,
        borderWidth: 1,
        borderColor: colors.border.light,
    },
    policyInfo: {
        flex: 1,
        marginRight: spacing.sm,
    },
    policyTitle: {
        fontSize: typography.fontSize.sm,
        fontWeight: typography.fontWeight.medium,
        color: colors.text.primary,
    },
    policyDate: {
        fontSize: 10,
        color: colors.text.tertiary,
        marginTop: 2,
    },
    ackButton: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        backgroundColor: colors.primary.DEFAULT,
        borderRadius: 6,
    },
    ackButtonText: {
        fontSize: 10,
        fontWeight: typography.fontWeight.bold,
        color: '#fff',
    },
    emptyState: {
        alignItems: 'center',
        padding: spacing.xl,
        backgroundColor: colors.background.primary,
        borderRadius: 12,
        borderStyle: 'dashed',
        borderWidth: 1,
        borderColor: colors.border.light,
    },
    emptyText: {
        marginTop: spacing.sm,
        color: colors.text.tertiary,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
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
        padding: spacing.md,
        borderBottomWidth: 1,
        borderBottomColor: colors.border.light,
    },
    modalTitle: {
        fontSize: typography.fontSize.lg,
        fontWeight: typography.fontWeight.bold,
    },
    modalBody: {
        padding: spacing.md,
    },
    formSection: {
        marginBottom: spacing.lg,
    },
    label: {
        fontSize: typography.fontSize.sm,
        fontWeight: typography.fontWeight.medium,
        marginBottom: spacing.xs,
        color: colors.text.secondary,
    },
    typeSelector: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    typeOption: {
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: colors.border.light,
        backgroundColor: colors.background.secondary,
    },
    typeOptionActive: {
        backgroundColor: colors.primary.DEFAULT,
        borderColor: colors.primary.DEFAULT,
    },
    typeText: {
        fontSize: 12,
        color: colors.text.secondary,
    },
    typeTextActive: {
        color: '#fff',
        fontWeight: 'bold',
    },
    input: {
        backgroundColor: colors.background.secondary,
        padding: spacing.sm,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: colors.border.light,
        fontSize: typography.fontSize.md,
    },
    textArea: {
        height: 100,
        textAlignVertical: 'top',
    },
    submitButton: {
        backgroundColor: colors.status.error,
        padding: spacing.md,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: spacing.sm,
        marginBottom: spacing.xl,
    },
    submitButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: typography.fontSize.md,
    },
});
