/**
 * Patient App - Doctor Profile Screen (Enhanced with Request Consultation)
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, Stack, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { doctorsDiscoveryService } from '@services/api/doctors-discovery';
import DoctorProfile from '@components/hospital/DoctorProfile';

export default function DoctorProfileScreen() {
    const { id, hospitalId, treatmentId } = useLocalSearchParams<{ id: string; hospitalId?: string; treatmentId?: string }>();
    const router = useRouter();
    const queryClient = useQueryClient();
    const [isRequesting, setIsRequesting] = useState(false);

    const { data: doctor, isLoading, error } = useQuery({
        queryKey: ['doctor', id],
        queryFn: () => doctorsDiscoveryService.getDetail(id!),
        enabled: !!id,
    });

    const requestConsultationMutation = useMutation({
        mutationFn: (data: any) => doctorsDiscoveryService.requestConsultation(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['doctor', id] });
            Alert.alert(
                'Consultation Requested',
                'Your consultation request has been submitted. Your Case Manager will contact you to schedule an appointment.',
                [
                    { text: 'OK', onPress: () => router.back() }
                ]
            );
        },
        onError: (error: any) => {
            Alert.alert('Error', error.message || 'Failed to request consultation');
        },
        onSettled: () => {
            setIsRequesting(false);
        },
    });

    const handleRequestConsultation = () => {
        if (!doctor) return;

        Alert.alert(
            'Request Consultation',
            `Request a consultation with ${doctor.name}?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Request',
                    onPress: () => {
                        setIsRequesting(true);
                        requestConsultationMutation.mutate({
                            doctorId: doctor.id,
                            hospitalId: hospitalId || doctor.hospitalId,
                            treatmentId: treatmentId,
                        });
                    },
                },
            ]
        );
    };

    if (isLoading || !doctor) {
        return (
            <SafeAreaView style={styles.container}>
                <Stack.Screen options={{ title: 'Doctor Profile' }} />
                <View style={styles.center}>
                    <Text>Loading doctor profile...</Text>
                </View>
            </SafeAreaView>
        );
    }

    if (error) {
        return (
            <SafeAreaView style={styles.container}>
                <Stack.Screen options={{ title: 'Doctor Profile' }} />
                <View style={styles.center}>
                    <Text style={styles.error}>Error loading doctor profile</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <Stack.Screen options={{ title: doctor.name }} />

            <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
                <DoctorProfile
                    name={doctor.name}
                    specialty={doctor.specialty}
                    hospital={doctor.hospital?.name || doctor.hospitalName}
                    experience={doctor.experience}
                    languages={doctor.languages}
                    bio={doctor.bio}
                    imageUrl={doctor.imageUrl}
                    expertise={doctor.expertise}
                    rating={doctor.rating}
                    reviewsCount={doctor.reviewsCount}
                    reviews={doctor.reviews}
                />

                {/* Request Consultation Button */}
                <View style={styles.actionContainer}>
                    <TouchableOpacity
                        style={[styles.requestButton, isRequesting && styles.requestButtonDisabled]}
                        onPress={handleRequestConsultation}
                        disabled={isRequesting}
                    >
                        <Ionicons name="calendar-outline" size={20} color="#fff" />
                        <Text style={styles.requestButtonText}>
                            {isRequesting ? 'Requesting...' : 'Request Consultation'}
                        </Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    scrollView: {
        flex: 1,
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    error: {
        color: '#FF3B30',
        fontSize: 16,
    },
    actionContainer: {
        padding: 20,
        paddingBottom: 32,
    },
    requestButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#007AFF',
        paddingVertical: 16,
        borderRadius: 12,
        gap: 8,
    },
    requestButtonDisabled: {
        opacity: 0.6,
    },
    requestButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#fff',
    },
});
