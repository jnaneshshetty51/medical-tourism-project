import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function ConsultationRequest() {

    const handleRequest = () => {
        Alert.alert(
            "Request Consultation",
            "Your Case Manager has been notified. They will contact you to schedule a slot.",
            [{ text: "OK" }]
        );
    };

    return (
        <View style={styles.card}>
            <View style={styles.content}>
                <View style={styles.iconCircle}>
                    <Ionicons name="calendar-outline" size={24} color="#007AFF" />
                </View>
                <View style={styles.textContainer}>
                    <Text style={styles.title}>Need to see the doctor?</Text>
                    <Text style={styles.subtitle}>Request a new video consultation appointment.</Text>
                </View>
            </View>
            <TouchableOpacity style={styles.button} onPress={handleRequest}>
                <Text style={styles.buttonText}>Request Slot</Text>
                <Ionicons name="arrow-forward" size={16} color="#fff" />
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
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
    content: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
        gap: 16,
    },
    iconCircle: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#eff6ff',
        justifyContent: 'center',
        alignItems: 'center',
    },
    textContainer: {
        flex: 1,
    },
    title: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1a1a1a',
        marginBottom: 4,
    },
    subtitle: {
        fontSize: 13,
        color: '#666',
        lineHeight: 18,
    },
    button: {
        backgroundColor: '#007AFF',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
        borderRadius: 10,
        gap: 8,
    },
    buttonText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#fff',
    },
});
