/**
 * Patient App - Doctor Profile Screen
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import DoctorProfile from '@components/hospital/DoctorProfile';

export default function DoctorProfileScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();

    // Mock Data
    const doctorData = {
        name: 'Dr. Rajesh Kumar',
        specialty: 'Senior Cardiologist',
        hospital: 'Apollo Hospitals',
        experience: 18,
        languages: ['English', 'Hindi', 'Kannada'],
        bio: 'Dr. Rajesh Kumar is a renowned cardiologist with over 18 years of experience in interventional cardiology and heart valve replacements. He has performed over 2000 successful surgeries and has been trained at prestigious institutes in the UK and USA.',
        imageUrl: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?q=80&w=2940&auto=format&fit=crop',
        expertise: [
            'Mitral Valve Repair',
            'Angioplasty',
            'TAVR',
            'Minimally Invasive Surgery'
        ]
    };

    return (
        <View style={styles.container}>
            <Stack.Screen options={{ title: 'Doctor Profile' }} />

            <DoctorProfile {...doctorData} />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
});
