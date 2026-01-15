import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface FlightFormProps {
    onSubmit: (details: { number: string; date: string; time: string }) => void;
}

export default function FlightForm({ onSubmit }: FlightFormProps) {
    const [flightNo, setFlightNo] = useState('');
    const [date, setDate] = useState('');
    const [time, setTime] = useState('');

    const handleSubmit = () => {
        if (!flightNo || !date || !time) {
            Alert.alert("Missing Info", "Please fill in all flight details.");
            return;
        }
        onSubmit({ number: flightNo, date, time });
    };

    return (
        <View style={styles.card}>
            <Text style={styles.title}>Share Flight Details</Text>
            <Text style={styles.subtitle}>Help us arrange your airport pickup.</Text>

            <View style={styles.inputContainer}>
                <Text style={styles.label}>Flight Number</Text>
                <TextInput
                    style={styles.input}
                    placeholder="e.g. EK-500"
                    value={flightNo}
                    onChangeText={setFlightNo}
                    placeholderTextColor="#999"
                />
            </View>

            <View style={styles.row}>
                <View style={[styles.inputContainer, { flex: 1 }]}>
                    <Text style={styles.label}>Arrival Date</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="DD/MM/YYYY"
                        value={date}
                        onChangeText={setDate}
                        placeholderTextColor="#999"
                    />
                </View>
                <View style={[styles.inputContainer, { flex: 1 }]}>
                    <Text style={styles.label}>Arrival Time</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="HH:MM"
                        value={time}
                        onChangeText={setTime}
                        placeholderTextColor="#999"
                    />
                </View>
            </View>

            <TouchableOpacity style={styles.button} onPress={handleSubmit}>
                <Text style={styles.buttonText}>Submit Details</Text>
                <Ionicons name="paper-plane-outline" size={18} color="#fff" />
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        padding: 20,
        backgroundColor: '#fff',
        borderRadius: 16,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    title: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1a1a1a',
        marginBottom: 4,
    },
    subtitle: {
        fontSize: 14,
        color: '#666',
        marginBottom: 20,
    },
    inputContainer: {
        marginBottom: 16,
    },
    label: {
        fontSize: 13,
        color: '#374151',
        marginBottom: 6,
        fontWeight: '500',
    },
    input: {
        backgroundColor: '#f9fafb',
        borderWidth: 1,
        borderColor: '#e5e7eb',
        borderRadius: 10,
        padding: 12,
        fontSize: 15,
        color: '#1a1a1a',
    },
    row: {
        flexDirection: 'row',
        gap: 12,
    },
    button: {
        backgroundColor: '#007AFF',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 14,
        borderRadius: 12,
        gap: 8,
        marginTop: 8,
    },
    buttonText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 15,
    },
});
