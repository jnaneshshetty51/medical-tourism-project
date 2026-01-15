import React from 'react';
import { View, Text, StyleSheet, TextInput } from 'react-native';

interface WizardStep2Props {
    description: string;
    onChange: (text: string) => void;
}

export default function WizardStep2({ description, onChange }: WizardStep2Props) {
    return (
        <View style={styles.container}>
            <Text style={styles.title}>Describe your condition</Text>
            <Text style={styles.subtitle}>Please provide details about your symptoms and medical history related to this condition.</Text>

            <View style={styles.inputContainer}>
                <TextInput
                    style={styles.input}
                    multiline
                    placeholder="e.g., I have been experiencing severe knee pain for 6 months..."
                    value={description}
                    onChangeText={onChange}
                    textAlignVertical="top"
                />
            </View>

            <View style={styles.tipBox}>
                <Text style={styles.tipTitle}>💡 Tip</Text>
                <Text style={styles.tipText}>
                    Include when the symptoms started, any previous treatments, and your current medications.
                </Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    title: {
        fontSize: 24,
        fontWeight: '700',
        color: '#1a1a1a',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        color: '#666',
        marginBottom: 24,
    },
    inputContainer: {
        flex: 1,
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: '#e5e5e5',
        marginBottom: 24,
    },
    input: {
        flex: 1,
        fontSize: 16,
        lineHeight: 24,
        color: '#1a1a1a',
    },
    tipBox: {
        backgroundColor: '#eff6ff',
        padding: 16,
        borderRadius: 12,
    },
    tipTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#1e40af',
        marginBottom: 4,
    },
    tipText: {
        fontSize: 14,
        color: '#1e3a8a',
        lineHeight: 20,
    },
});
