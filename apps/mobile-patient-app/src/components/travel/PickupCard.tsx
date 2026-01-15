import React from 'react';
import { View, Text, StyleSheet, Linking, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface PickupCardProps {
    flightNo: string;
    driverName: string;
    carModel: string;
    plateNumber: string;
    phone: string;
}

export default function PickupCard({ flightNo, driverName, carModel, plateNumber, phone }: PickupCardProps) {

    const handleCall = () => {
        Linking.openURL(`tel:${phone}`);
    };

    return (
        <View style={styles.card}>
            <View style={styles.header}>
                <Text style={styles.title}>Pickup Confirmed</Text>
                <View style={styles.badge}>
                    <Text style={styles.badgeText}>Ready for {flightNo}</Text>
                </View>
            </View>

            <View style={styles.driverSection}>
                <View style={styles.avatar}>
                    <Ionicons name="person" size={24} color="#666" />
                </View>
                <View style={styles.info}>
                    <Text style={styles.name}>{driverName}</Text>
                    <Text style={styles.car}>{carModel} • {plateNumber}</Text>
                </View>
                <TouchableOpacity style={styles.callButton} onPress={handleCall}>
                    <Ionicons name="call" size={20} color="#fff" />
                </TouchableOpacity>
            </View>

            <View style={styles.banner}>
                <Ionicons name="information-circle" size={16} color="#047857" />
                <Text style={styles.bannerText}>Driver will wait at Arrivals with a signboard.</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        padding: 20,
        backgroundColor: '#fff',
        borderRadius: 16,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#dcfce7',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    title: {
        fontSize: 16,
        fontWeight: '700',
        color: '#059669',
    },
    badge: {
        backgroundColor: '#ecfdf5',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
    },
    badgeText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#059669',
    },
    driverSection: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    avatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#f3f4f6',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    info: {
        flex: 1,
    },
    name: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1a1a1a',
        marginBottom: 2,
    },
    car: {
        fontSize: 13,
        color: '#666',
    },
    callButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#34C759',
        justifyContent: 'center',
        alignItems: 'center',
    },
    banner: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#ecfdf5',
        padding: 12,
        borderRadius: 8,
        gap: 8,
    },
    bannerText: {
        fontSize: 13,
        color: '#065f46',
        flex: 1,
    },
});
