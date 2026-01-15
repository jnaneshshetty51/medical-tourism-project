/**
 * Patient App - Hospital Profile Screen
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import HospitalProfile from '@components/hospital/HospitalProfile';

export default function HospitalProfileScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();

    // Mock Data (In real app, fetch assigned hospital by Case ID)
    const hospitalData = {
        name: 'Apollo Hospitals',
        location: 'Bangalore, India',
        description: 'Apollo Hospitals Bangalore is a JCI accredited multi-specialty hospital known for its expertise in cardiology, oncology, and transplants. It features state-of-the-art infrastructure and a dedicated international patient services team.',
        accreditations: ['JCI Accredited', 'NABH Certified', 'ISO 9001'],
        facilities: [
            'Private Suites',
            'International Patient Lounge',
            '24/7 Pharmacy',
            'Translation Services',
            'Halal Food Options'
        ],
        images: [
            'https://images.unsplash.com/photo-1587351021759-3e566b9af9ef?q=80&w=2938&auto=format&fit=crop', // Hospital Building
            'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?q=80&w=2900&auto=format&fit=crop', // Room
        ],
        stats: {
            beds: 500,
            founded: 1983,
            specialties: 40
        }
    };

    return (
        <View style={styles.container}>
            <Stack.Screen options={{
                title: 'Facility Profile',
                headerTransparent: true,
                headerTintColor: '#fff',
                headerTitleStyle: { fontWeight: '700' }
            }} />

            <HospitalProfile {...hospitalData} />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
});
