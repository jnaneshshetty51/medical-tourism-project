/**
 * Patient App - Medical Profile Screen
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity } from 'react-native';
import { Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import MedicationList from '@components/profile/MedicationList';

export default function MedicalProfileScreen() {
    const [history, setHistory] = useState('Type 2 Diabetes diagnosed in 2020\nHypertension (controlled)');
    const [isEditingHistory, setIsEditingHistory] = useState(false);

    // Mock Data for Medications
    const [medications, setMedications] = useState([
        'Metformin 500mg',
        'Lisinopril 10mg'
    ]);

    // Mock Data for Allergies
    const [allergies, setAllergies] = useState([
        'Penicillin',
        'Shellfish'
    ]);

    return (
        <View style={styles.container}>
            <Stack.Screen options={{ title: 'Medical Profile' }} />

            <ScrollView contentContainerStyle={styles.content}>

                {/* Medical History Section */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Medical History</Text>
                        <TouchableOpacity onPress={() => setIsEditingHistory(!isEditingHistory)}>
                            <Text style={styles.editButton}>{isEditingHistory ? 'Done' : 'Edit'}</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.card}>
                        {isEditingHistory ? (
                            <TextInput
                                style={styles.historyInput}
                                multiline
                                value={history}
                                onChangeText={setHistory}
                                placeholder="Enter your medical history..."
                                textAlignVertical="top"
                            />
                        ) : (
                            <Text style={styles.historyText}>
                                {history || 'No medical history recorded.'}
                            </Text>
                        )}
                    </View>
                </View>

                {/* Medications Section */}
                <MedicationList
                    type="medication"
                    items={medications}
                    onUpdate={setMedications}
                />

                {/* Allergies Section */}
                <MedicationList
                    type="allergy"
                    items={allergies}
                    onUpdate={setAllergies}
                />

                <View style={styles.infoBox}>
                    <Ionicons name="information-circle" size={20} color="#666" />
                    <Text style={styles.infoText}>
                        This information is shared with your assigned doctors and hospital coordinators to ensure safe treatment planning.
                    </Text>
                </View>

            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    content: {
        padding: 20,
    },
    section: {
        marginBottom: 20,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
        paddingHorizontal: 4,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1a1a1a',
    },
    editButton: {
        color: '#007AFF',
        fontSize: 16,
        fontWeight: '600',
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
        minHeight: 120,
    },
    historyText: {
        fontSize: 16,
        lineHeight: 24,
        color: '#333',
    },
    historyInput: {
        fontSize: 16,
        lineHeight: 24,
        color: '#333',
        minHeight: 100,
    },
    infoBox: {
        flexDirection: 'row',
        backgroundColor: '#e5e5e5',
        padding: 16,
        borderRadius: 12,
        gap: 12,
        alignItems: 'center',
        marginTop: 20,
    },
    infoText: {
        flex: 1,
        fontSize: 14,
        color: '#666',
        lineHeight: 20,
    },
});
