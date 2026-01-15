/**
 * Patient App - Hospital Profile Screen (Enhanced)
 */

import React from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams, Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { hospitalsDiscoveryService } from '@services/api/hospitals-discovery';
import HospitalProfile from '@components/hospital/HospitalProfile';

export default function HospitalProfileScreen() {
    const { id, treatmentId } = useLocalSearchParams<{ id: string; treatmentId?: string }>();
    const router = useRouter();

    const { data: hospital, isLoading, error } = useQuery({
        queryKey: ['hospital', id],
        queryFn: () => hospitalsDiscoveryService.getDetail(id!),
        enabled: !!id,
    });

    if (isLoading || !hospital) {
        return (
            <View style={styles.container}>
                <Stack.Screen options={{ title: 'Hospital Profile' }} />
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.container}>
                <Stack.Screen options={{ title: 'Hospital Profile' }} />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Stack.Screen
                options={{
                    title: hospital.name,
                    headerTransparent: true,
                    headerTintColor: '#fff',
                    headerTitleStyle: { fontWeight: '700' },
                    headerRight: () => (
                        <TouchableOpacity
                            style={{ marginRight: 16 }}
                            onPress={() => router.push(`/(tabs)/hospitals/${id}/doctors${treatmentId ? `?treatmentId=${treatmentId}` : ''}`)}
                        >
                            <Ionicons name="people-outline" size={24} color="#fff" />
                        </TouchableOpacity>
                    ),
                }}
            />

            <View style={styles.scrollContainer}>
                <HospitalProfile
                    name={hospital.name}
                    location={hospital.location}
                    description={hospital.description}
                    accreditations={hospital.accreditations}
                    facilities={hospital.facilities}
                    images={hospital.images}
                    stats={hospital.stats}
                    rating={hospital.rating}
                    reviewsCount={hospital.reviewsCount}
                    successRates={hospital.successRates}
                    reviews={hospital.reviews}
                />
            </View>

            {/* Continue Button */}
            <View style={styles.actionContainer}>
                <TouchableOpacity
                    style={styles.continueButton}
                    onPress={() => router.push(`/(tabs)/hospitals/${id}/doctors${treatmentId ? `?treatmentId=${treatmentId}` : ''}`)}
                >
                    <Text style={styles.continueButtonText}>View Doctors</Text>
                    <Ionicons name="arrow-forward" size={20} color="#fff" />
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContainer: {
        flex: 1,
    },
    actionContainer: {
        padding: 20,
        paddingBottom: 32,
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#e5e5e5',
    },
    continueButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#007AFF',
        paddingVertical: 16,
        borderRadius: 12,
        gap: 8,
    },
    continueButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#fff',
    },
});
