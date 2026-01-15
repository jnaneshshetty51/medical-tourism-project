import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';

interface WizardStep1Props {
    selectedTreatment: string;
    onSelect: (treatment: string) => void;
}

const TREATMENTS = [
    { category: 'Cardiology', options: ['Heart Valve Replacement', 'Coronary Artery Bypass', 'Angioplasty'] },
    { category: 'Orthopedics', options: ['Knee Replacement', 'Hip Replacement', 'Spine Surgery'] },
    { category: 'General Surgery', options: ['Hernia Repair', 'Gallbladder Removal'] },
    { category: 'Dentistry', options: ['Dental Implants', 'Full Mouth Rehabilitation'] },
    { category: 'Cosmetic', options: ['Rhinoplasty', 'Liposuction', 'Hair Transplant'] },
];

export default function WizardStep1({ selectedTreatment, onSelect }: WizardStep1Props) {
    return (
        <View style={styles.container}>
            <Text style={styles.title}>What do you need help with?</Text>
            <Text style={styles.subtitle}>Select the treatment or procedure you are looking for.</Text>

            <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
                {TREATMENTS.map((group) => (
                    <View key={group.category} style={styles.group}>
                        <Text style={styles.groupTitle}>{group.category}</Text>
                        <View style={styles.options}>
                            {group.options.map((option) => (
                                <TouchableOpacity
                                    key={option}
                                    style={[
                                        styles.chip,
                                        selectedTreatment === option && styles.selectedChip,
                                    ]}
                                    onPress={() => onSelect(option)}
                                >
                                    <Text
                                        style={[
                                            styles.chipText,
                                            selectedTreatment === option && styles.selectedChipText,
                                        ]}
                                    >
                                        {option}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>
                ))}
            </ScrollView>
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
    scroll: {
        flex: 1,
    },
    group: {
        marginBottom: 24,
    },
    groupTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#999',
        textTransform: 'uppercase',
        marginBottom: 12,
    },
    options: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    chip: {
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 24,
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#e5e5e5',
    },
    selectedChip: {
        backgroundColor: '#007AFF',
        borderColor: '#007AFF',
    },
    chipText: {
        fontSize: 14,
        color: '#666',
        fontWeight: '500',
    },
    selectedChipText: {
        color: '#fff',
    },
});
