/**
 * Patient App - Travel & Visa Screen
 */

import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';

import VisaChecklist from '@components/travel/VisaChecklist';
import FlightForm from '@components/travel/FlightForm';
import PickupCard from '@components/travel/PickupCard';

export default function TravelScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();

    // State for Mock Logic
    const [visaStatus, setVisaStatus] = useState<'pending' | 'applied' | 'approved'>('pending');
    const [flightDetails, setFlightDetails] = useState<{ number: string; date: string; time: string } | null>(null);

    const handleFlightSubmit = (details: { number: string; date: string; time: string }) => {
        setFlightDetails(details);
    };

    return (
        <View style={styles.container}>
            <Stack.Screen options={{ title: 'Travel & Visa' }} />

            <ScrollView contentContainerStyle={styles.scrollContent}>

                {/* 1. Visa Checklist */}
                <VisaChecklist onStatusChange={setVisaStatus} />

                {/* 2. Flight Logistics (Show only if Visa is Approved for realistic flow, or always for demo) */}
                {visaStatus === 'approved' && (
                    <>
                        {!flightDetails ? (
                            <FlightForm onSubmit={handleFlightSubmit} />
                        ) : (
                            <PickupCard
                                flightNo={flightDetails.number}
                                driverName="Arun Singh"
                                carModel="Toyota Innova"
                                plateNumber="DL 10 CP 3456"
                                phone="+91 98765 43210"
                            />
                        )}
                    </>
                )}

                {/* Hint if Visa not approved */}
                {visaStatus !== 'approved' && (
                    <View style={styles.placeholder}>
                        <View style={styles.dash} />
                        <View style={[styles.dash, { width: 60 }]} />
                    </View>
                )}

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
    },
    placeholder: {
        opacity: 0.3,
        gap: 12,
        marginTop: 20,
        alignItems: 'center',
    },
    dash: {
        height: 12,
        borderRadius: 6,
        backgroundColor: '#cbd5e1',
        width: 100,
    }
});
