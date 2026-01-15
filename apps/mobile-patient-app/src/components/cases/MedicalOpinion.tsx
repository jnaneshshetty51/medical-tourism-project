import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface MedicalOpinionProps {
    doctorName: string;
    specialty: string;
    hospital: string;
    recommendation: {
        summary: string;
        procedure: string;
        duration: string;
        stay: string;
        recovery: string;
    };
    risks: string[];
}

export default function MedicalOpinion({
    doctorName,
    specialty,
    hospital,
    recommendation,
    risks
}: MedicalOpinionProps) {
    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>

            {/* Doctor Header (Sanitized) */}
            <View style={styles.headerCard}>
                <View style={styles.doctorIcon}>
                    <Ionicons name="medkit" size={32} color="#007AFF" />
                </View>
                <View style={styles.headerInfo}>
                    <Text style={styles.doctorName}>{doctorName}</Text>
                    <Text style={styles.specialty}>{specialty} • {hospital}</Text>
                    <View style={styles.verifiedBadge}>
                        <Ionicons name="checkmark-circle" size={12} color="#34C759" />
                        <Text style={styles.verifiedText}>Verified Medical Opinion</Text>
                    </View>
                </View>
            </View>

            {/* Treatment Summary */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Treatment Recommendation</Text>
                <View style={styles.card}>
                    <Text style={styles.summaryText}>{recommendation.summary}</Text>

                    <View style={styles.divider} />

                    <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Procedure:</Text>
                        <Text style={styles.detailValue}>{recommendation.procedure}</Text>
                    </View>
                    <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Expected Duration:</Text>
                        <Text style={styles.detailValue}>{recommendation.duration}</Text>
                    </View>
                </View>
            </View>

            {/* Timeline */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Recovery Timeline</Text>
                <View style={styles.timelineCard}>
                    <View style={styles.timelineItem}>
                        <View style={styles.timelineIconBox}>
                            <Ionicons name="bed" size={20} color="#007AFF" />
                        </View>
                        <View>
                            <Text style={styles.timelineLabel}>Hospital Stay</Text>
                            <Text style={styles.timelineValue}>{recommendation.stay}</Text>
                        </View>
                    </View>

                    <View style={styles.timelineLine} />

                    <View style={styles.timelineItem}>
                        <View style={styles.timelineIconBox}>
                            <Ionicons name="home" size={20} color="#34C759" />
                        </View>
                        <View>
                            <Text style={styles.timelineLabel}>Full Recovery</Text>
                            <Text style={styles.timelineValue}>{recommendation.recovery}</Text>
                        </View>
                    </View>
                </View>
            </View>

            {/* Risks (Plain Language) */}
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Important Considerations</Text>
                <View style={styles.card}>
                    <View style={styles.warningHeader}>
                        <Ionicons name="alert-circle" size={20} color="#FF9500" />
                        <Text style={styles.warningText}>Potential Risks</Text>
                    </View>
                    {risks.map((risk, index) => (
                        <View key={index} style={styles.riskItem}>
                            <View style={styles.bullet} />
                            <Text style={styles.riskText}>{risk}</Text>
                        </View>
                    ))}
                </View>
            </View>

            <View style={styles.disclaimer}>
                <Text style={styles.disclaimerText}>
                    This is a simplified summary of the medical opinion for your understanding.
                    Detailed medical notes are available to your case manager and hospital team.
                </Text>
            </View>

            <View style={styles.bottomSpacer} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    headerCard: {
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 16,
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    doctorIcon: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: '#eff6ff',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    headerInfo: {
        flex: 1,
    },
    doctorName: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1a1a1a',
        marginBottom: 4,
    },
    specialty: {
        fontSize: 14,
        color: '#666',
        marginBottom: 8,
    },
    verifiedBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: '#f0fdf4',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        alignSelf: 'flex-start',
    },
    verifiedText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#16a34a',
    },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1a1a1a',
        marginBottom: 12,
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    summaryText: {
        fontSize: 16,
        lineHeight: 24,
        color: '#333',
    },
    divider: {
        height: 1,
        backgroundColor: '#f0f0f0',
        marginVertical: 16,
    },
    detailRow: {
        flexDirection: 'row',
        marginBottom: 8,
    },
    detailLabel: {
        width: 140,
        fontSize: 14,
        color: '#666',
        fontWeight: '500',
    },
    detailValue: {
        flex: 1,
        fontSize: 14,
        color: '#1a1a1a',
        fontWeight: '600',
    },
    timelineCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 20,
    },
    timelineItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },
    timelineIconBox: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#f8fafc',
        justifyContent: 'center',
        alignItems: 'center',
    },
    timelineLine: {
        width: 2,
        height: 24,
        backgroundColor: '#e2e8f0',
        marginLeft: 19,
        marginVertical: 4,
    },
    timelineLabel: {
        fontSize: 12,
        color: '#666',
        marginBottom: 2,
    },
    timelineValue: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1a1a1a',
    },
    warningHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 16,
    },
    warningText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#ea580c',
    },
    riskItem: {
        flexDirection: 'row',
        marginBottom: 12,
        gap: 12,
    },
    bullet: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#f97316',
        marginTop: 8,
    },
    riskText: {
        flex: 1,
        fontSize: 14,
        lineHeight: 22,
        color: '#475569',
    },
    disclaimer: {
        padding: 20,
        backgroundColor: '#f8fafc',
        borderRadius: 12,
        marginBottom: 20,
    },
    disclaimerText: {
        fontSize: 12,
        color: '#64748b',
        fontStyle: 'italic',
        textAlign: 'center',
        lineHeight: 18,
    },
    bottomSpacer: {
        height: 40,
    },
});
