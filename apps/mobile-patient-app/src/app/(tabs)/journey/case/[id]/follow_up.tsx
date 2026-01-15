/**
 * Patient App - Follow-up & Post Care Screen
 */

import React from 'react';
import { View, StyleSheet, ScrollView, Text, TouchableOpacity, Alert } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import AppointmentCard from '@components/followup/AppointmentCard';
import ConsultationRequest from '@components/followup/ConsultationRequest';
import RecoveryGuide from '@components/followup/RecoveryGuide';

export default function FollowUpScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();

    // Mock Upload Handler
    const handleUploadReport = () => {
        Alert.alert("Upload Report", "Select a file to send to Dr. Rajesh Kumar", [
            { text: "Cancel", style: "cancel" },
            { text: "Choose File", onPress: () => Alert.alert("Success", "Report uploaded successfully.") }
        ]);
    };

    return (
        <View style={styles.container}>
            <Stack.Screen options={{ title: 'Follow-up Care' }} />

            <ScrollView contentContainerStyle={styles.scrollContent}>

                {/* 1. Upcoming Appointments */}
                <Text style={styles.sectionTitle}>Upcoming Appointments</Text>
                <AppointmentCard
                    date="2024-03-29"
                    time="10:00 AM"
                    doctorName="Dr. Rajesh Kumar"
                    type="video"
                    status="confirmed"
                />

                {/* 2. Actions */}
                <View style={styles.actionGrid}>
                    <TouchableOpacity style={styles.actionCard} onPress={handleUploadReport}>
                        <View style={[styles.iconBox, { backgroundColor: '#f0f9ff' }]}>
                            <Ionicons name="cloud-upload" size={24} color="#007AFF" />
                        </View>
                        <Text style={styles.actionText}>Upload Report</Text>
                    </TouchableOpacity>

                    <View style={styles.actionCardDisabled}>
                        <View style={[styles.iconBox, { backgroundColor: '#f3f4f6' }]}>
                            <Ionicons name="medkit" size={24} color="#9ca3af" />
                        </View>
                        <Text style={styles.actionTextDisabled}>Order Meds</Text>
                    </View>
                </View>

                {/* 3. Request Consultation */}
                <ConsultationRequest />

                {/* 4. Recovery Guide */}
                <RecoveryGuide />

            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    scrollContent: {
        padding: 20,
        paddingBottom: 40,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1a1a1a',
        marginBottom: 16,
    },
    actionGrid: {
        flexDirection: 'row',
        gap: 16,
        marginBottom: 24,
    },
    actionCard: {
        flex: 1,
        backgroundColor: '#fff',
        padding: 16,
        borderRadius: 16,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    actionCardDisabled: {
        flex: 1,
        backgroundColor: '#f9fafb',
        padding: 16,
        borderRadius: 16,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#eee',
    },
    iconBox: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    actionText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#333',
    },
    actionTextDisabled: {
        fontSize: 14,
        fontWeight: '600',
        color: '#9ca3af',
    },
});
