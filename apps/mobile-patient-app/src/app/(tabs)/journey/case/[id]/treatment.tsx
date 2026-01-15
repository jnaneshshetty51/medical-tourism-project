/**
 * Patient App - Treatment Status Screen
 */

import React from 'react';
import { View, StyleSheet, ScrollView, Text } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import AdmissionCard from '@components/treatment/AdmissionCard';
import ProcedureTracker from '@components/treatment/ProcedureTracker';
import DischargePlanner from '@components/treatment/DischargePlanner';

export default function TreatmentScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();

    // Mock Data
    const admissionData = {
        hospitalName: 'Apollo Hospitals',
        roomNumber: '302',
        ward: 'South Wing / Cardiac',
        doctorName: 'Dr. Rajesh Kumar',
        admissionDate: '15 Mar 2024'
    };

    const procedureSteps = [
        { title: 'Admission & Vitals', status: 'completed', date: '15 Mar', time: '10:00 AM' },
        { title: 'Pre-Op Preparation', status: 'completed', date: '15 Mar', time: '2:00 PM' },
        { title: 'Surgery (Mitral Valve)', status: 'completed', date: '16 Mar', time: '9:00 AM' },
        { title: 'ICU Monitoring', status: 'current', date: '16 Mar', time: '4:00 PM' },
        { title: 'Shift to Ward', status: 'upcoming' },
        { title: 'Rehabilitation', status: 'upcoming' },
    ];

    const dischargeData = {
        expectedDate: '22 Mar 2024',
        readiness: 60
    };

    return (
        <View style={styles.container}>
            <Stack.Screen options={{ title: 'In-Patient Care' }} />

            <ScrollView contentContainerStyle={styles.scrollContent}>

                {/* Read-Only Banner */}
                <View style={styles.banner}>
                    <Ionicons name="eye" size={16} color="#4b5563" />
                    <Text style={styles.bannerText}>Read-only view. Contact Case Manager for updates.</Text>
                </View>

                <AdmissionCard {...admissionData} />

                <ProcedureTracker steps={procedureSteps as any} />

                <DischargePlanner {...dischargeData} />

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
    banner: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f3f4f6',
        padding: 8,
        borderRadius: 8,
        marginBottom: 16,
        gap: 8,
    },
    bannerText: {
        fontSize: 12,
        color: '#4b5563',
        fontWeight: '500',
    },
});
