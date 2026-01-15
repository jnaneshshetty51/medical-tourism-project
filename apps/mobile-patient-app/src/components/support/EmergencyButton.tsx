import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function EmergencyButton() {

    const handlePress = () => {
        Alert.alert(
            "Emergency Support",
            "This will notify the Medical Emergency Team and your Case Manager immediately. Is this an emergency?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Yes, Call Help",
                    style: "destructive",
                    onPress: () => Alert.alert("Escalated", "Support team has been notified. They will contact you shortly.")
                }
            ]
        );
    };

    return (
        <TouchableOpacity style={styles.fab} onPress={handlePress}>
            <Ionicons name="alert-circle" size={24} color="#fff" />
            <Text style={styles.text}>SOS</Text>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    fab: {
        position: 'absolute',
        right: 16,
        bottom: 90, // Above the input bar
        backgroundColor: '#dc2626',
        width: 56,
        height: 56,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 6,
        zIndex: 100,
    },
    text: {
        color: '#fff',
        fontSize: 10,
        fontWeight: 'bold',
        marginTop: 2,
    },
});
