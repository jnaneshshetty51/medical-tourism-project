import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface WizardStep4Props {
    data: {
        treatment: string;
        description: string;
        files: any[];
    };
}

export default function WizardStep4({ data }: WizardStep4Props) {
    return (
        <View style={styles.container}>
            <Text style={styles.title}>Review & Submit</Text>
            <Text style={styles.subtitle}>Please review your details before submitting the case.</Text>

            <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
                <View style={styles.card}>
                    <View style={styles.section}>
                        <Text style={styles.label}>Selected Treatment</Text>
                        <Text style={styles.value}>{data.treatment}</Text>
                    </View>

                    <View style={styles.divider} />

                    <View style={styles.section}>
                        <Text style={styles.label}>Symptoms & Description</Text>
                        <Text style={styles.value}>{data.description}</Text>
                    </View>

                    <View style={styles.divider} />

                    <View style={styles.section}>
                        <Text style={styles.label}>Attached Reports</Text>
                        {data.files.length === 0 ? (
                            <Text style={styles.noFiles}>No files attached</Text>
                        ) : (
                            <View style={styles.files}>
                                {data.files.map((file, index) => (
                                    <View key={index} style={styles.fileRow}>
                                        <Ionicons name="document-text" size={16} color="#666" />
                                        <Text style={styles.fileName}>{file.name}</Text>
                                    </View>
                                ))}
                            </View>
                        )}
                    </View>
                </View>

                <View style={styles.summaryBox}>
                    <Text style={styles.summaryTitle}>What happens next?</Text>
                    <View style={styles.step}>
                        <View style={styles.stepDot} />
                        <Text style={styles.stepText}>Case Manager assignment (within 2 hours)</Text>
                    </View>
                    <View style={styles.step}>
                        <View style={styles.stepDot} />
                        <Text style={styles.stepText}>Medical Review by Doctor (24-48 hours)</Text>
                    </View>
                    <View style={styles.step}>
                        <View style={styles.stepDot} />
                        <Text style={styles.stepText}>Treatment Estimate & Plan shared</Text>
                    </View>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    title: {
        fontSize: 24,
        fontWeight: '700',
        color: '#1a1a1a',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        color: '#666',
        marginBottom: 24,
    },
    scroll: {
        flex: 1,
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 20,
        borderWidth: 1,
        borderColor: '#e5e5e5',
        marginBottom: 24,
    },
    section: {
        gap: 8,
    },
    label: {
        fontSize: 12,
        fontWeight: '700',
        color: '#999',
        textTransform: 'uppercase',
    },
    value: {
        fontSize: 16,
        color: '#1a1a1a',
        lineHeight: 24,
    },
    divider: {
        height: 1,
        backgroundColor: '#f0f0f0',
        marginVertical: 16,
    },
    noFiles: {
        color: '#999',
        fontStyle: 'italic',
    },
    files: {
        gap: 8,
    },
    fileRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    fileName: {
        fontSize: 14,
        color: '#666',
    },
    summaryBox: {
        backgroundColor: '#f8fafc',
        padding: 16,
        borderRadius: 12,
    },
    summaryTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#334155',
        marginBottom: 12,
    },
    step: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
        gap: 8,
    },
    stepDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#007AFF',
    },
    stepText: {
        fontSize: 14,
        color: '#475569',
    },
});
