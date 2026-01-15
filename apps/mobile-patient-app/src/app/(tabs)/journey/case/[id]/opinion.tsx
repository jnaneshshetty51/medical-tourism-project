/**
 * Patient App - Medical Opinion Screen
 */

import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import MedicalOpinion from '@components/cases/MedicalOpinion';

export default function MedicalOpinionScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();

    // Mock Data (In real app, fetch based on Case ID)
    const opinionData = {
        doctorName: 'Dr. Rajesh Kumar',
        specialty: 'Senior Cardiologist',
        hospital: 'Apollo Hospitals, Bangalore',
        recommendation: {
            summary: 'Based on the evaluation of your reports, we recommend a Mitral Valve Replacement surgery. The condition of the valve indicates that repair may not be sufficient for long-term health.',
            procedure: 'Minimally Invasive Mitral Valve Replacement',
            duration: '3-4 Hours',
            stay: '5-7 Days in Hospital',
            recovery: '4-6 Weeks for full recovery',
        },
        risks: [
            'Standard risks associated with general anesthesia.',
            'Minor risk of infection at the incision site.',
            'Temporary arrhythmia (irregular heartbeat) which is manageable with medication.'
        ]
    };

    return (
        <View style={styles.container}>
            <Stack.Screen options={{ title: 'Medical Opinion' }} />

            <View style={styles.content}>
                <MedicalOpinion
                    doctorName={opinionData.doctorName}
                    specialty={opinionData.specialty}
                    hospital={opinionData.hospital}
                    recommendation={opinionData.recommendation}
                    risks={opinionData.risks}
                />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    content: {
        flex: 1,
        padding: 20,
    },
});
