import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function RecoveryGuide() {
    const tips = [
        { type: 'do', text: 'Walk for 15 mins daily.' },
        { type: 'do', text: 'Take medication after meals.' },
        { type: 'dont', text: 'Do not lift heavy objects (>5kg).' },
        { type: 'dont', text: 'Avoid spicy food for 2 weeks.' },
    ];

    return (
        <View style={styles.container}>
            <Text style={styles.header}>Recovery Guide</Text>

            <View style={styles.grid}>
                {tips.map((tip, index) => (
                    <View key={index} style={[styles.card, tip.type === 'do' ? styles.doCard : styles.dontCard]}>
                        <Ionicons
                            name={tip.type === 'do' ? 'checkmark-circle' : 'close-circle'}
                            size={20}
                            color={tip.type === 'do' ? '#059669' : '#dc2626'}
                        />
                        <Text style={styles.text}>{tip.text}</Text>
                    </View>
                ))}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginTop: 8,
    },
    header: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1a1a1a',
        marginBottom: 16,
    },
    grid: {
        gap: 12,
    },
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 12,
        borderWidth: 1,
        gap: 12,
    },
    doCard: {
        backgroundColor: '#ecfdf5',
        borderColor: '#d1fae5',
    },
    dontCard: {
        backgroundColor: '#fef2f2',
        borderColor: '#fee2e2',
    },
    text: {
        fontSize: 14,
        color: '#333',
        fontWeight: '500',
        flex: 1,
    },
});
