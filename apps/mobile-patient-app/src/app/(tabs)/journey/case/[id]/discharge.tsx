/**
 * Patient App - Discharge & Recovery Screen
 */

import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';

import DischargeSummaryCard from '@components/discharge/DischargeSummaryCard';
import PrescriptionList from '@components/discharge/PrescriptionList';
import FollowUpCard from '@components/discharge/FollowUpCard';
import FitToFlyCard from '@components/discharge/FitToFlyCard';

export default function DischargeScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();

    // Mock Data
    const summaryData = {
        diagnosis: 'Severe Mitral Regurgitation',
        procedure: 'Minimally Invasive Mitral Valve Repair',
        outcome: 'Successful repair with no residual leak.',
        dischargedOn: '22 Mar 2024'
    };

    const medications = [
        { name: 'Warfarin', dosage: '5mg', frequency: 'Once Daily', duration: '3 Months' },
        { name: 'Paracetamol', dosage: '500mg', frequency: 'As needed for pain', duration: '5 Days' },
        { name: 'Amoxicillin', dosage: '500mg', frequency: 'Twice Daily', duration: '7 Days' },
    ];

    const followUpData = {
        date: '29 Mar 2024 (Virtual)',
        instructions: 'Monitor wound site for redness. Avoid heavy lifting (>5kg) for 6 weeks. Maintain INR between 2.0-3.0.'
    };

    return (
        <View style={styles.container}>
            <Stack.Screen options={{ title: 'Discharge & Recovery' }} />

            <ScrollView contentContainerStyle={styles.scrollContent}>

                {/* 1. Fit to Fly Certificate (Priority for travel) */}
                <FitToFlyCard isReady={true} />

                {/* 2. Discharge Summary */}
                <DischargeSummaryCard {...summaryData} />

                {/* 3. Follow Up Instructions */}
                <FollowUpCard {...followUpData} />

                {/* 4. Prescriptions */}
                <PrescriptionList medications={medications} />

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
});
