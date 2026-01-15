import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface FitToFlyCardProps {
    isReady: boolean;
}

export default function FitToFlyCard({ isReady }: FitToFlyCardProps) {

    const handleDownload = () => {
        Alert.alert("Download", "Fitness_To_Fly_Cert.pdf saved to downloads.");
    };

    return (
        <View style={styles.card}>
            <View style={styles.iconBox}>
                <Ionicons name="airplane" size={24} color="#fff" />
            </View>

            <View style={styles.info}>
                <Text style={styles.title}>Fitness to Fly Certificate</Text>
                <Text style={styles.status}>
                    {isReady ? "Ready for download" : "Pending approval"}
                </Text>
            </View>

            {isReady && (
                <TouchableOpacity style={styles.button} onPress={handleDownload}>
                    <Ionicons name="download-outline" size={24} color="#007AFF" />
                </TouchableOpacity>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    iconBox: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#007AFF',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    info: {
        flex: 1,
    },
    title: {
        fontSize: 15,
        fontWeight: '700',
        color: '#1a1a1a',
        marginBottom: 4,
    },
    status: {
        fontSize: 13,
        color: '#666',
    },
    button: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#f0f9ff',
        justifyContent: 'center',
        alignItems: 'center',
    },
});
